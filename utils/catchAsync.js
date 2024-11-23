module.exports = function catchAsync(handler) {
  return function mutatedHandler(req, res, next) {
    handler(req, res, next).catch(next);
  };
};
