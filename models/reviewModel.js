const mongoose = require("mongoose");

// two parent references here - parents will not know anything about them!;

const reviewSchema = mongoose.Schema({
  // ref parent 01;
  tour: {
    type: mongoose.Schema.ObjectId,
    ref: "Tour",
    required: [true, "A review must belong to a tour!"],
  },
  // ref parent 02;
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "A review must belong to a user!"],
  },
  review: {
    type: String,
    required: [true, "A review can not be empty!"],
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
  },
  createdAt: {
    type: Date,
    default: Date.now(),
  },
});

reviewSchema.pre(/^find/, function (next) {
  this.populate({ path: "user" });
  // this.populate({ path: "tour", select: "name price" }).populate({
  //   path: "user",
  //   select: "name",
  // });
  // this.populate({ path: "user tour" }); // bad in selection!;

  next();
});

const Review = mongoose.model("Review", reviewSchema);
module.exports = Review;
