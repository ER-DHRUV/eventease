const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const path = require("path");
const cookieParser = require("cookie-parser");
const app = express();
const Review=require('./models/review.js')
const userschema = require(".//models/user");


module.exports.isLoggedIn=(req, res, next) =>{
  let token = req.cookies.token;

  if (!token) {
    return res.redirect("/login"); // redirect to login if no token
  }

  try {
    let data = jwt.verify(token, "dip"); // verify token
    req.user = data; // attach user info to req

    next();
  } catch (err) {
    return res.redirect("/login"); // if invalid/expired token
  }
};

module.exports.isReviewAthor = async(req, res, next) => {
    let { id,reviewId } = req.params;
    let review=await Review.findById(reviewId);
    user=await userschema.findOne({email:req.user.email});
     if (!review.author.equals(req.user._id)) {
        return res.redirect(`/welcome/${id}`);
    }
   next();
}