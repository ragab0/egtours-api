const mng = require("mongoose");
const Tour = require("./tourModel");

const reviewSchema = new mng.Schema(
  {
    // ref parent 01;
    tour: {
      type: mng.Schema.Types.ObjectId,
      ref: "Tour",
      required: [true, "A review must belong to a tour!"],
    },
    // ref parent 02;
    user: {
      type: mng.Schema.Types.ObjectId,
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
      required: [true, "A rating can not be empty!"],
    },
  },
  {
    timestamps: true,
  }
);

// one review for user per tour;
reviewSchema.index({ tour: 1, user: 1 }, { unique: true });

reviewSchema.pre(/^find/, function (next) {
  this.populate({ path: "user", select: "name photo" });
  next();
});

/** Model hooks */

reviewSchema.statics.calcAverageRatings = async function (tourId) {
  const stats = await this.aggregate([
    {
      $match: { tour: tourId },
    },
    {
      $group: {
        _id: "$tour",
        numOfRatings: { $sum: 1 },
        avgOfRatings: { $avg: "$rating" },
      },
    },
  ]);

  console.log("tourId", tourId);

  console.log("stats", stats);

  const t = await Tour.findByIdAndUpdate(
    tourId,
    {
      ratingsQuantity: stats[0]?.numOfRatings || 0,
      ratingsAverage: stats[0]?.avgOfRatings || 0,
    },
    {
      new: true,
    }
  );
  console.log("T", t);
};

/** Doc hooks */

reviewSchema.post("save", function () {
  this.constructor.calcAverageRatings(this.tour);
});

/** Query hooks */

reviewSchema.post(/^findOneAnd/, async function (doc) {
  if (doc) {
    await doc.constructor.calcAverageRatings(doc.tour);
  }
});

const Review = mng.model("Review", reviewSchema);
module.exports = Review;
