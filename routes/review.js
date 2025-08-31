const express = require('express');
const router = express.Router({ mergeParams: true });
// const wrapAsync = require('../utils/wrapAsync.js');
const Review = require('../models/review.js');
const Event = require('../models/event.js');
const User = require('../models/user.js');
const { isLoggedIn, isReviewAthor } = require('../midleware.js');

// post review route
router.post('/', isLoggedIn, async (req, res) => {
    let event = await Event.findById(req.params.id);
    let newreview = new Review(req.body.review);


    const user = await User.findOne({ email: req.user.email });
    newreview.author = user._id;
    await newreview.save();
    console.log("req.user:", newreview);

    event.reviews.push(newreview);
    await event.save();
    // req.flash('success', 'Successfully created a new review!');
    res.redirect(`/welcome/${event._id}`);
});

//delete review route
router.delete('/:reviewId', isLoggedIn, async (req, res) => {
  const { id, reviewId } = req.params;

  // Remove review document
  await Review.findByIdAndDelete(reviewId);

  // Remove review ObjectId from event's reviews array
  await Event.findByIdAndUpdate(
    id,
    { $pull: { reviews: reviewId } }
  );

  res.redirect(`/welcome/${id}`);
});

module.exports = router;