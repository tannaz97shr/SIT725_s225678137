const booksService = require("../services/books.service");

async function getAllBooks(req, res) {
  try {
    const books = await booksService.getAllBooks();
    res.status(200).json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to retrieve books",
    });
  }
}

async function getBookById(req, res) {
  try {
    const book = await booksService.getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json(book);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to retrieve book",
    });
  }
}

module.exports = { getAllBooks, getBookById };
