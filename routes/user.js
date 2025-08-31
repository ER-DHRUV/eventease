const express=require("express");
const router=express.Router();
const User = require("../models/user");
const Event = require("../models/event");
const Ticket = require("../models/ticket");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { isLoggedIn } = require("../midleware.js");
const ticket = require("../models/ticket");

router.route('/signup')
.get((req, res) => {
  res.render("signup");
})
.post(async (req, res) => {
  let { name, email, password,role} = req.body;
  const existuser = await User.findOne({ email: email });
  if (existuser) {
    return res.send("Email id is already exist");
  }
 
  let haspassword = await bcrypt.hash(password, 10);
  let createuser = await User.create({
    name,
    email,
    password: haspassword,
    category: role
  });
  let token = jwt.sign({ email }, "dip", { expiresIn: "1d" });
  res.cookie("token", token);
  res.cookie("name", name);
  if(role==='organizer'){
    res.redirect("/welcome_organizer");
  }
  else{
    res.redirect("/welcome_public");
  }
  
  console.log(createuser);
});

router.route('/login')
.get( (req, res) => {
  res.render("login", { error: undefined });
})
.post(async (req, res) => {

  let { email, password ,role} = req.body;
  let existuser = await User.findOne({ email: email });
  if (!existuser) {
    return res.render("login", { error1: "User doesn't Exist. Signup First." });
    // return res.send("User not found");
  }
  if (role!=existuser.category) {
    return res.render("login", { error1: "User not found" });
    // return res.send("User not found");
  }
  bcrypt.compare(password, existuser.password, (err, result) => {
    if (result) {
      let token = jwt.sign({ email }, "dip", { expiresIn: "1d" });
      res.cookie("token", token);
      return role==='organizer'?res.redirect("/welcome_organizer"):res.redirect("/welcome_public");
    } else {
      return res.render("login", { error2: "Email or Password is wrong." });
    }
  });
});


router.route('/logout')
.get((req,res)=>{
   res.cookie("token", "");
  res.redirect("/login");
});

router.route('/ticket/:id')
.get(isLoggedIn,async(req,res)=>{ 
  const eventId = req.params.id;
  const event = await Event.findById(eventId)
      .populate({
        path: "reviews",
        populate: { path: "author", select: "name" } // populate author name
      })
      .populate("createrid");
    const user = await User.findOne({ email: req.user.email});
    
    if (!event) {
      return res.status(404).send("Event not found");
    }
    
    // Check if user is admin or organizer (they can view all events)
    const isAdmin = user.category === 'admin';
    const isOrganizer = user.category === 'organizer';
    const isEventCreator = event.createrid && event.createrid._id.toString() === user._id.toString();
    
    // Public users can only view approved and visible events
    if (user.category === 'public' && (!event.authorization || !event.visibility) && !isEventCreator) {
      return res.status(403).send("This event is not available for viewing.");
    }
    
    // console.log(user);
   res.render("ticket",{event,user});
})

router.post("/ticket/:id", isLoggedIn,async(req, res) => {
   const eventId = req.params.id;
  const event = await Event.findById(eventId)
      .populate({
        path: "reviews",
        populate: { path: "author", select: "name" } // populate author name
      })
      .populate("createrid");
    const user = await User.findOne({ email: req.user.email});
    
    if (!event) {
      return res.status(404).send("Event not found");
    }
    
    // Check if user is admin or organizer (they can purchase tickets for all events)
    const isAdmin = user.category === 'admin';
    const isOrganizer = user.category === 'organizer';
    const isEventCreator = event.createrid && event.createrid._id.toString() === user._id.toString();
    
    // Public users can only purchase tickets for approved and visible events
    if (user.category === 'public' && (!event.authorization || !event.visibility) && !isEventCreator) {
      return res.status(403).send("Cannot purchase tickets for this event.");
    }
    
    // Check if event has enough available tickets
    if (event.available < quantity) {
      return res.status(400).send("Not enough tickets available.");
    }
    
  const { fullName, email, quantity } = req.body;
  const total = event.price * quantity;
  event.available-=quantity;
  await event.save();
   try {
      
      let ticket= await Ticket.create({
        eventid: event._id,
       totalprice: total,
           p_date: new Date(),
           userid: user._id,
      });
    res.render("summary", { ticket,event,user,quantity});
    } catch (error) {
      console.error("Error creating ticket:", error);
      res.status(500).send("Something went wrong");
    }
  
});

router.route('/123/admin')
.get(async(req,res)=>{
   res.render('adminlogin');
  })
  .post(async(req,res)=>{
    try {
      let { email, password } = req.body;
      
      // Find the user trying to login
      let curuser = await User.findOne({email: email});
      if (!curuser) {
        return res.render("adminlogin", { error2: "User not found." });
      }
      
      // Find admin user
      let admin = await User.findOne({category:'admin'});
      if (!admin) {
        return res.render("adminlogin", { error2: "Admin account not configured." });
      }
      
      // Check if the user is actually an admin
      if (curuser.category !== 'admin') {
        return res.render("adminlogin", { error2: "Access denied. Admin privileges required." });
      }
      
      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, curuser.password);
      if (!isPasswordValid) {
        return res.render("adminlogin", { error2: "Invalid password." });
      }
      
      // Create token and redirect
      let token = jwt.sign({ email, category: 'admin' }, "dip", { expiresIn: "1d" });
      res.cookie("token", token);
      return res.redirect("/123/adminpanel");
    } catch (error) {
      console.error("Admin login error:", error);
      return res.render("adminlogin", { error2: "An error occurred. Please try again." });
    }
  });

router.route('/123/adminpanel')
.get(isLoggedIn, async(req,res)=>{
   try {
     // Check if user is admin
     const user = await User.findOne({ email: req.user.email });
     if (!user || user.category !== 'admin') {
       return res.status(403).send("Access denied. Admin privileges required.");
     }
     
     const allevent = await Event.find({}).populate('createrid', 'name email');
     const alluser = await User.find({});
     const allticket = await Ticket.find({});
     res.render('event/admin',{allevent,alluser,allticket});
   } catch (error) {
     console.error("Admin panel error:", error);
     res.status(500).send("Error loading admin panel");
   }
  });

module.exports=router;