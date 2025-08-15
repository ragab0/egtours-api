const catchAsync = require("../utils/catchAsync");
const { sendList, sendItem, sendEmpty } = require("./handlers/sendFactory");
const AppError = require("../utils/appError");
const Review = require("../models/reviewModel");
const Tour = require("../models/tourModel");
const APIFeatures = require("../utils/apiFeatures");

/** Special */

module.exports.filterAllMine = catchAsync(async function (req, _, next) {
  req.query.user = req.user.id;
  next();
});

/** CRUD */

module.exports.getAllReviews = catchAsync(async function (req, res) {
  const query = Review.find();
  const features = new APIFeatures(query, req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const reviews = await features.query;
  sendList(res, 200, "reviews", reviews);
});

// only users no admins - we are honest AWY;
module.exports.addReview = catchAsync(async function (req, res) {
  // subscription is NOT required!
  const data = {
    ...req.body,
    user: req.user._id, // force filter
  };

  const review = await Review.create(data);
  sendItem(res, 201, "review", review);
});

module.exports.getReview = catchAsync(async function (req, res, next) {
  const { id } = req.params;
  const review = await Review.findById(id);

  if (!review) {
    return next(new AppError("No review found with that ID", 404));
  }

  sendItem(res, 200, "review", review);
});

module.exports.updateReview = catchAsync(async function (req, res, next) {
  const { id } = req.params;
  const review = await Review.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!review) {
    return next(new AppError("No review found with that ID", 404));
  }

  sendItem(res, 200, "review", review);
});

module.exports.deleteReview = catchAsync(async function (req, res, next) {
  const { id } = req.params;
  const review = await Review.findByIdAndDelete(id);

  if (!review) {
    return next(new AppError("No review found with that ID", 404));
  }

  sendEmpty(res);
});
