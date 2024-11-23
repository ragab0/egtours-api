/**
 * A separatted file of our app || MVC arch;
 * -- importing our dummy data && set it into the db USING mongoose FROM the shell commands
 */

const dotenv = require("dotenv");
const mongoose = require("mongoose");
const fs = require("fs");
const Tour = require("../models/tourModel");
const User = require("../models/userModel");
const Review = require("../models/reviewModel");

dotenv.config({ path: "./../.env" });
const DB = process.env.DATABASE_LOCAL;

mongoose
  .connect(DB, {})
  .then((con) => {
    console.log("DB is connected successfuly..");
  })
  .catch((err) => {
    console.log("DB connection is failled!!");
  });

// Read the dummy data;

const tours = JSON.parse(fs.readFileSync(`${__dirname}/tours.json`, "utf-8"));
const users = JSON.parse(fs.readFileSync(`${__dirname}/users.json`, "utf-8"));
const reviews = JSON.parse(
  fs.readFileSync(`${__dirname}/reviews.json`, "utf-8")
);

/**
 * Full/Delete it;
 */

async function importData() {
  try {
    // await Tour.create(tours);
    // await User.create(users);
    await Review.create(reviews);
    console.log("import done..");
  } catch (error) {
    console.log("import failed!!", error);
  }
}

async function deleteData() {
  try {
    await Tour.deleteMany();
    console.log("delete done..");
  } catch (error) {
    console.log("delete failed!!", error);
  }
}

/**
 * Interacting with the command shell instead of direct callilng [importData(), deleteData()]
 */

if (process.argv.includes("--import-dummy-data")) {
  importData().finally(function () {
    process.exit();
  });
} else if (process.argv.includes("--delete-dummy-data")) {
  deleteData().finally(function () {
    process.exit();
  });
} else {
  console.log("process failed!!");
  process.exit();
}
