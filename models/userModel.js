const mng = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const validator = require("validator");

const userSchema = new mng.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required!"],
      unique: true,
    },
    email: {
      type: String,
      required: [true, "Email is required!"],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, "Email isn't valid!"],
    },
    password: {
      type: String,
      required: [true, "Password is required!"],
      minlength: [8, "Password length is less than 8!"],
      select: false,
    },
    passwordConfirm: {
      type: String,
      required: [true, "Confirmation is missing!"],
      validate: {
        validator: function (val) {
          return val === this.password;
        },
        message: "Passwords are not the same!",
      },
      select: false,
    },
    passwordLastChange: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    role: {
      type: String,
      enum: ["user", "guide", "lead-guide", "admin"],
      default: "user",
    },
    photo: String,
    active: {
      type: Boolean,
      default: true,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

/* Query Middles - fat models thin controllers */

userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
    this.passwordConfirm = null;
    this.passwordChangedAt = Date.now() - 1000;
  }
  next();
});

userSchema.pre(/^find/, function (next) {
  this.find({ active: { $ne: false } });
  next();
});

/* Model Middles */

// "this.password" will not work as its select prop is false
userSchema.methods.checkPassword = async function (candiatePass, userPass) {
  return candiatePass && (await bcrypt.compare(candiatePass, userPass));
};

// check if password changed after the creation of JWT
userSchema.methods.isPasswordChangedAfter = function (JWTTimestamp) {
  return this.passwordLastChange && this.passwordLastChange < JWTTimestamp;
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  // save it on the db BUT hashed;
  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const User = mng.model("User", userSchema);
module.exports = User;
