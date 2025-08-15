require("dotenv").config({ path: "./.env" });

const mongoose = require("mongoose");
const app = require("./app");

const {
  NODE_ENV,
  DATABASE_LOCAL,
  DATABASE_REMOTE,
  DATABASE_REMOTE_PASSWORD,
  PORT,
} = process.env;

let db;
let options;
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
    console.log("DATABASE is successfuly conected");
  })
  .catch((err) => {
    console.log("DATABASE connection is failled", err);
  });

app.listen(PORT, function () {
  console.log(`Server is successfuly running on: ${PORT}`);
});
