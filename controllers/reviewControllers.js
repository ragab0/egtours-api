const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const Review = require("../models/reviewModel");

const getAllReviews = catchAsync(async function (req, res, next) {
  // get && send directly;
  const reviews = await Review.find();
  return res.status(200).json({
    status: "success",
    results: reviews.length,
    data: {
      reviews,
    },
  });
});

const createReview = catchAsync(async function (req, res, next) {
  // create directly since the schema will filter the req.body && send ;
  const review = await Review.create(req.body);
  return res.status(201).json({
    status: "success",
    data: {
      review,
    },
  });
});

const getReview = catchAsync(async function (req, res, next) {
  // get && check && send;
  const review = await Review.findById(req.params.id);
  if (!review) {
    next(new AppError("the tour is not found!", 404));
  }
  return res.status(200).json({
    status: "success",
    data: {
      review,
    },
  });
});

const deleteReview = catchAsync(async function (req, res, next) {
  // get && check && send;
  const review = await Review.find(req.params.id);
  if (!review) {
    next(new AppError("the tour is not found!", 404));
  }
  return res.status(200).json({
    status: "success",
    data: {
      review,
    },
  });
});

module.exports = {
  getAllReviews,
  createReview,
  getReview,
  deleteReview,
};
