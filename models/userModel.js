const mng = require("mongoose");
const bcrypt = require("bcryptjs");
// const validator = require("validator");

const userSchema = new mng.Schema({
  name: {
    type: String,
    required: [true, "Please type a name"],
  },
  email: {
    type: String,
    required: [true, "Please type an email"],
    unique: true,
    lowercase: true,
    // validate: [validator.isEmail, "Please type a VALID email"],
  },
  password: {
    type: String,
    required: [true, "Please type a password"],
    minlength: 8,
    select: false,
  },
  passwordConfirm: {
    type: String,
    required: [true, "Please confirm your password"],
    minlength: 8,
    select: false,
  },
  passwordLastChange: {
    type: Date,
    default: new Date().getTime(),
  },
  role: {
    type: String,
    enum: ["user", "guide", "lead-guide", "admin"],
    default: "user",
  },
  photo: String,
  createdAt: {
    type: Date,
    default: Date.now(),
    select: false,
  },
});

userSchema.pre("save", async function (next) {
  /**
   * this file is the best place to encrypt the password NOT the controller file
   * >> philosophy of: fat models thin controllers xD;
   * >> so will encrypt it by using the save middlware which runs on:
   *    01 saving/persisting a new data;
   *    02 saving/persisting updated data;
   * && in our case we want only the first case && not the second as we need only to hash the password once not in each update !:
   *
   */
  // 01) deters only the first case;
  if (!this.isModified("password")) return next();
  // 02) enrypt;
  this.password = await bcrypt.hash(this.password, 12);
  // 03) clear the confirm;
  this.passwordConfirm = null;
  next();
});

/**
 * add a method into the prototype for the instances of the userSchema;
 *
 */
userSchema.methods.checkPassword = async function (candiatePass, userPass) {
  // our custom methods DOESN"T have access to un selected prop so we've to re-select it && pass it as an argue;
  // the "this.password" will not work as its select prop is false
  return await bcrypt.compare(candiatePass, userPass);
};

/** check if password changed after the JWT created */
userSchema.methods.isPasswordChangedAfter = function (JWTTimestamp) {
  return this.passwordLastChange && this.passwordLastChange < JWTTimestamp;
};

const User = mng.model("User", userSchema);
module.exports = User;
