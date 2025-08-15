class SendFactory {
  static sendList(res, statusCode = 200, listName = "list", list = []) {
    res.status(statusCode).json({
      status: "success",
      results: list.length,
      data: {
        [listName]: list,
      },
    });
  }

  static sendItem(res, statusCode = 200 || 201, itemName = "item", item = {}) {
    res.status(statusCode).json({
      status: "success",
      data: {
        [itemName]: item,
      },
    });
  }

  static sendEmpty(res) {
    res.status(204).json({
      status: "success",
      data: null,
    });
  }
}

module.exports = SendFactory;
