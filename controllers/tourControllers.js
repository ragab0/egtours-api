const { request: erq, response: ers } = require("express");
const { sendList, sendItem, sendEmpty } = require("./handlers/sendFactory");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const Tour = require("../models/tourModel");
const APIFeatures = require("../utils/apiFeatures");

module.exports.getTours = catchAsync(async function (req = erq, res = ers) {
  const query = Tour.find({ secretTour: { $ne: true } });
  const features = new APIFeatures(query, req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const tours = await features.query;
  sendList(res, 200, "tours", tours);
});

module.exports.addTour = catchAsync(async function (req = erq, res = ers) {
  const tour = await Tour.create(req.body);
  sendItem(res, 201, "tour", tour);
});

module.exports.getTour = catchAsync(async function (req = erq, res = ers) {
  const { id } = req.params;
  const tour = await Tour.findById(id);
  //.populate("reviews") - separate reviews for better UX;

  if (!tour) {
    return next(new AppError("No tour found with that ID", 404));
  }

  sendItem(res, 200, "tour", tour);
});

module.exports.updateTour = catchAsync(async function (req = erq, res = ers) {
  const { id } = req.params;
  const tour = await Tour.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!tour) {
    return next(new AppError("No tour found with that ID", 404));
  }

  sendItem(res, 200, "tour", tour);
});

module.exports.deleteTour = catchAsync(async function (req = erq, res = ers) {
  const { id } = req.params;
  const tour = await Tour.findByIdAndDelete(id);

  if (!tour) {
    return next(new AppError("No tour found with that ID", 404));
  }

  sendEmpty(res);
});

/**
 * aggregation && aliases handlers
 *
 */

module.exports.aliasTopTours = catchAsync(async function (req, _, next) {
  req.query = {
    sort: "-ratingsAverage,price",
    limit: 5,
  };
  next();
});

module.exports.getTourStats = catchAsync(async function (req = erq, res = ers) {
  const stats = await Tour.aggregate([
    // step_01 (filter);
    {
      $match: {
        ratingsAverage: {
          $gte: 4.5,
        },
      },
    },
    // step_02 (grouping);
    {
      $group: {
        _id: {
          $toUpper: "$difficulty",
        },
        numOfTours: {
          $sum: 1,
        },
        totalRatings: {
          $sum: "$ratingsQuantity",
        },
        avgPrice: {
          $avg: "$price",
        },
        minPrice: {
          $min: "$price",
        },
        maxPrice: {
          $max: "$price",
        },
      },
    },
    // step_03 (sorting the filtered grouped docs)
    {
      $sort: {
        avgPrice: 1, // desc
      },
    },
  ]);
  sendList(res, 200, "stats", stats);
});
