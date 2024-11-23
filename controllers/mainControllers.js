module.exports.rootHandler = function (_, res) {
  res.status(200).send("hello, world!");
  console.log("the / is hitted");
};
