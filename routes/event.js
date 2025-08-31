const express = require("express");
const router = express.Router();
const Event = require("../models/event");
const Ticket = require("../models/ticket");
const { isLoggedIn } = require("../midleware.js");
const User = require("../models/user");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

router.route("/").get((req, res) => {
  res.render("getstarted");
});

router.route("/welcome_organizer").get(isLoggedIn, async (req, res) => {
  const name = req.cookies.name;
  const user = await User.findOne({ email: req.user.email }); // get logged-in organizer user
  const allevent = await Event.find({
    createrid: user._id,
  });
  res.render("event/index", { allevent, user });
});
router.route("/welcome_public").get(isLoggedIn, async (req, res) => {
  const name = req.cookies.name;
  const user = await User.findOne({ email: req.user.email }); // get logged-in public
  // Only show approved and visible events to the public
  const allevent = await Event.find({ 
    authorization: true,
  });
  res.render("event/index_p", { allevent, user });
});

router
  .route("/createEvent")
  .get(isLoggedIn, async (req, res) => {
    const user = await User.findOne({ email: req.user.email });
    res.render("event/create", { user });
  })
  .post(isLoggedIn, async (req, res) => {
    try {
      let {
        eventname,
        address,
        price,
        available,
        description,
        eventdate,
        category,
      } = req.body;
      const user = await User.findOne({ email: req.user.email });
      const createrid = user._id;
      // console.log("req.files:", req.files);
      const file = req.files.eventimage;

      // Wait for Cloudinary upload
      const result = await cloudinary.uploader.upload(file.tempFilePath);

      // console.log("Cloudinary URL:", result.secure_url);
      // let eventimage = result.secure_url;

      // Save event with Cloudinary URL
      let createevent = await Event.create({
        eventname,
        address,
        price,
        available,
        description,
        eventdate,
        category,
        createrid, // ✅ store Cloudinary URL
      });
      createevent.eventimage = result.secure_url;
      createevent.visible=true;
      await createevent.save();
      console.log("Event Created:", createevent);
      res.redirect("/welcome_organizer");
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).send("Something went wrong");
    }
  });

router.route("/history_organizer").get(isLoggedIn, async (req, res) => {
  const user = await User.findOne({ email: req.user.email }); // get logged-in organizer user
  const allevent = await Event.find({
    createrid: user._id,
  });
  res.render("historypage/organizer", { allevent, user });
});

router.route("/history_public").get(isLoggedIn, async (req, res) => {
  const user = await User.findOne({ email: req.user.email }); // get logged-in organizer user
   // find all tickets for this user
    const tickets = await Ticket.find({ userid: user._id });

    // extract eventids from tickets
    const eventIds = tickets.map(t => t.eventid);

    // fetch only those events
    const allevent = await Event.find({ _id: { $in: eventIds } });
  res.render("historypage/public", { tickets ,user,allevent});
});

router
  .route("/welcome/:id")
  .get(isLoggedIn, async (req, res) => {
    const eventId = req.params.id;
    const event = await Event.findById(eventId)
      .populate({
        path: "reviews",
        populate: {
          path: "author",
          select: "name email", // only fetch specific fields from user
        },
      })
      .populate("createrid", "name email"); // also populate event creator
    const user = await User.findOne({ email: req.user.email });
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
    
    res.render("event/cards", { event, user });
    // console.log(user);
  })
  .put(isLoggedIn, async (req, res) => {
    let { id } = req.params;
    let event = await Event.findById(id);
    const user = await User.findById(event.createrid);
    Object.assign(event, req.body);

    try {
      if (req.files && req.files.eventimage) {
        const file = req.files.eventimage;
        const result = await cloudinary.uploader.upload(file.tempFilePath);
        event.eventimage = result.secure_url;
      }
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).send("Something went wrong");
    }
    await event.save();

    res.redirect("/welcome_organizer");
  })
  .delete(isLoggedIn, async (req, res) => {
    const eventId = req.params.id;
    const event = await Event.findByIdAndUpdate(
      eventId,
      { visibility: false },
      { new: true }
    ).populate("createrid", "name email");

    if (!event) {
      return res.status(404).send("Event not found");
    }

    // const user = await User.findById(event.createrid);
    console.log("Event hidden:", event);

    res.redirect("/welcome_organizer");
  });

router.route("/:id/edit_event").get(isLoggedIn, async (req, res) => {
  let { id } = req.params;
  const event = await Event.findById(id).populate("createrid", "name email");
  const user = await User.findById(event.createrid);
  res.render("event/edit", { event, user });
});

// API endpoint to approve an event
router.route("/:id/approve").post(isLoggedIn, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findOne({ email: req.user.email });
    if (!user || user.category !== 'admin') {
      return res.status(403).json({ error: "Access denied. Admin privileges required." });
    }
    
    const { id } = req.params;
    const event = await Event.findByIdAndUpdate(
      id,
      { authorization: true },
      { new: true }
    );
    
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    
    res.json({ success: true, event });
  } catch (error) {
    console.error("Error approving event:", error);
    res.status(500).json({ error: "Failed to approve event" });
  }
});

// API endpoint to reject an event
router.route("/:id/reject").post(isLoggedIn, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findOne({ email: req.user.email });
    if (!user || user.category !== 'admin') {
      return res.status(403).json({ error: "Access denied. Admin privileges required." });
    }
    
    const { id } = req.params;
    const event = await Event.findByIdAndUpdate(
      id,
      { authorization: false },
      { new: true }
    );
    
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    
    res.json({ success: true, event });
  } catch (error) {
    console.error("Error rejecting event:", error);
    res.status(500).json({ error: "Failed to reject event" });
  }
});

// API endpoint to restore a hidden event
router.route("/:id/restore").post(isLoggedIn, async (req, res) => {
  try {
    // Check if user is admin or the event creator
    const user = await User.findOne({ email: req.user.email });
    if (!user) {
      return res.status(403).json({ error: "Access denied. User not found." });
    }
    
    const { id } = req.params;
    const event = await Event.findById(id);
    
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    
    // Only admin or event creator can restore
    const isAdmin = user.category === 'admin';
    const isEventCreator = event.createrid && event.createrid.toString() === user._id.toString();
    
    if (!isAdmin && !isEventCreator) {
      return res.status(403).json({ error: "Access denied. Only admin or event creator can restore events." });
    }
    
    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      { visibility: true },
      { new: true }
    );
    
    res.json({ success: true, event: updatedEvent });
  } catch (error) {
    console.error("Error restoring event:", error);
    res.status(500).json({ error: "Failed to restore event" });
  }
});

module.exports = router;
