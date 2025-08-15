const mng = require("mongoose");

const bookingSchema = new mng.Schema(
  {
    tour: {
      type: mng.Schema.Types.ObjectId,
      ref: "Tour",
      required: [true, "Booking must belong to a Tour!"],
    },
    user: {
      type: mng.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Booking must belong to a User!"],
    },
    price: {
      type: Number,
      require: [true, "Booking must have a price!"],
    },
  },
  { timestamps: true }
);

bookingSchema.pre(/^find/, function (next) {
  this.populate({
    path: "user",
    select: "name email",
  }).populate({
    path: "tour",
    select: "name",
  });
  next();
});

const Booking = mng.model("Booking", bookingSchema);

module.exports = Booking;
