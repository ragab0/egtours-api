const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("./app");

/**
 * configuring && import our env vars;
 */
dotenv.config({ path: "./.env" });
const {
  NODE_ENV,
  DATABASE_LOCAL,
  DATABASE_REMOTE,
  DATABASE_REMOTE_PASSWORD,
  PORT,
} = process.env;

/**
 * Connect to our db;
 */
let db, options;
if (NODE_ENV === "development") {
  db = DATABASE_LOCAL;
  options = {};
} else {
  db = DATABASE_REMOTE.replace("<PASSWORD>", DATABASE_REMOTE_PASSWORD);
  options = {
    serverApi: { version: "1", strict: true, deprecationErrors: true },
  };
}

mongoose
  .connect(db)
  .then(() => {
    console.log("DB connection is successfuly conected;");
  })
  .catch((err) => {
    console.log("DB connection is failled...\n", err);
  });

/**
 * configuring && running our app:
 *
 */

app.listen(PORT, NODE_PLATFORM === "localhost" ? "localhost" : "", function () {
  console.log("Server is running on", PORT);
});
