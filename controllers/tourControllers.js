const ets = require("express");
const Tour = require("../models/tourModel");
const catchAsync = require("../utils/catchAsync");

module.exports.getTours = catchAsync(async function (
  req = ets,
  res = ets.response
) {
  /* A) BUILD the query: */
  // 01 the filter feature:
  let query;
  let queryObj = { ...req.query };
  const excludeFields = ["page", "limit", "fields"];
  excludeFields.forEach((e) => delete queryObj[e]);

  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace();
  queryObj = JSON.parse(queryStr);
  query = Tour.find(queryObj);

  // 02 the sort feature:
  const { sort } = req.query;

  if (sort) {
    console.log(sort.split(",").join(" "));

    query = query.sort(sort.split(",").join(" "));
  } else {
    query = query.sort("-createdAt");
  }

  // 03 the limit feature:

  /* B) EXECUTE our query: */
  const tours = await query;

  /* C) SEND our res: */
  res.status(200).json({
    status: "success",
    results: tours.length,
    data: {
      tours,
    },
  });
});

module.exports.getTour = catchAsync(async function (req, res) {
  const { our_id } = req.params;
  const our_tour = await Tour.findById(our_id).populate("reviews");
  res.status(200).json({
    status: "success",
    data: {
      tour: our_tour,
    },
  });
});

module.exports.addTour = async function (req, res) {
  try {
    const our_tour = await Tour.create(req.body);
    res.status(201).json({
      status: "success",
      data: {
        tour: our_tour,
      },
    });
  } catch (err) {
    res.status(404).json({
      status: "fail",
      message: err,
    });
  }
};

module.exports.updateTour = catchAsync(async function (
  req = ets.request,
  res = ets.response
) {
  const { our_id } = req.params;
  const our_data = req.body;

  const our_tour = await Tour.findByIdAndUpdate(our_id, our_data, {
    new: true, // returns the modified version;
    runValidators: true,
  });
  res.status(200).json({
    status: "success",
    data: {
      tour: our_tour,
    },
  });
});

module.exports.deleteTour = catchAsync(async function (req, res) {
  const { our_id } = req.params;
  const our_tour = await Tour.findByIdAndDelete(our_id);
  res.status(204).json({
    status: "success",
    data: {
      tour: our_tour,
    },
  });
});

/**
 * aggregation functions;
 *
 */

module.exports.getTourStats = catchAsync(async function (
  req = ets.request,
  res = ets.response
) {
  const stats = await Tour.aggregate([
    // step_01 (filter);
    {
      // fieldNameAsInSchema: value;
      $match: {
        ratingsAverage: {
          $gte: 4.5,
        },
      },
    },
    // step_02 (grouping);
    {
      // ourFieldNameThatWillAppearAsAFinalResult: value;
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
    // step_03 (sorting the grouped,filtered docs)
    {
      // fieldNameAsInTheCurrentDoc (after grouping): value;
      $sort: {
        avgPrice: 1, // desc
      },
    },
  ]);
  res.status(200).json({
    status: "success",
    count: stats.length,
    data: {
      stats,
    },
  });
});
