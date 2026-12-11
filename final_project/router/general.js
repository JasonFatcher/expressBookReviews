const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


// Task 6: Register a new user
public_users.post("/register", (req,res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!isValid(username)) {
    return res.status(409).json({message: `User ${username} already exists!`});
  }

  users.push({ username, password });
  return res.status(201).json({message: `User ${username} successfully registered. Now you can login`});
});

// Task 1: Get the book list available in the shop
public_users.get('/',function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({message: `No book found with ISBN ${isbn}`});
  }
  return res.status(200).send(JSON.stringify(book, null, 4));
 });
  
// Task 3: Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  const matchingBooks = {};

  // Go through all ISBN keys and keep the books whose author matches
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
      matchingBooks[isbn] = books[isbn];
    }
  });

  if (Object.keys(matchingBooks).length === 0) {
    return res.status(404).json({message: `No books found by author ${author}`});
  }
  return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
});

// Task 4: Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  const matchingBooks = {};

  // Go through all ISBN keys and keep the books whose title matches
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
      matchingBooks[isbn] = books[isbn];
    }
  });

  if (Object.keys(matchingBooks).length === 0) {
    return res.status(404).json({message: `No books found with title ${title}`});
  }
  return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
});

// Task 5: Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({message: `No book found with ISBN ${isbn}`});
  }
  return res.status(200).send(JSON.stringify(book.reviews, null, 4));
});

// ---------------------------------------------------------------------------
// Tasks 10-13: the same lookups as Tasks 1-4, done asynchronously with Axios.
// Each function calls the matching synchronous endpoint above over HTTP, so the
// server keeps handling other users' requests while it waits for the response.
// ---------------------------------------------------------------------------

const BASE_URL = "http://localhost:5000";

// Task 10: Get the list of all books using async/await with Axios
const getAllBooks = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

// Task 11: Get book details based on ISBN using Promise callbacks with Axios
const getBookByISBN = (isbn) => {
  return axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => response.data);
};

// Task 12: Get book details based on author using async/await with Axios
const getBooksByAuthor = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

// Task 13: Get book details based on title using Promise callbacks with Axios
const getBooksByTitle = (title) => {
  return axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
    .then((response) => response.data);
};

// Pass the status and message of a failed Axios request on to the client
const sendAxiosError = (res, error) => {
  if (error.response) {
    return res.status(error.response.status).json(error.response.data);
  }
  return res.status(500).json({message: "Error fetching book data", error: error.message});
};

// Routes that use the asynchronous functions above

// Task 10
public_users.get('/async/books', async (req, res) => {
  try {
    const allBooks = await getAllBooks();
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (error) {
    return sendAxiosError(res, error);
  }
});

// Task 11
public_users.get('/async/isbn/:isbn', (req, res) => {
  getBookByISBN(req.params.isbn)
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((error) => sendAxiosError(res, error));
});

// Task 12
public_users.get('/async/author/:author', async (req, res) => {
  try {
    const booksByAuthor = await getBooksByAuthor(req.params.author);
    return res.status(200).send(JSON.stringify(booksByAuthor, null, 4));
  } catch (error) {
    return sendAxiosError(res, error);
  }
});

// Task 13
public_users.get('/async/title/:title', (req, res) => {
  getBooksByTitle(req.params.title)
    .then((booksByTitle) => res.status(200).send(JSON.stringify(booksByTitle, null, 4)))
    .catch((error) => sendAxiosError(res, error));
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
