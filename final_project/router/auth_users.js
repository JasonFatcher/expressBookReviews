const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
  // A username is valid for registration if it is a non-empty string that nobody has taken yet
  if (typeof username !== 'string' || username.trim() === '') {
    return false;
  }
  return !users.some((user) => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
  // True if a registered user has exactly this username and password
  return users.some((user) => user.username === username && user.password === password);
}

// Task 7: only registered users can login
regd_users.post("/login", (req,res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({message: "Invalid login. Check username and password"});
  }

  // Create a JWT and store it, together with the username, in the session
  const accessToken = jwt.sign({ data: username }, 'access', { expiresIn: 60 * 60 });
  req.session.authorization = { accessToken, username };

  return res.status(200).json({message: "User successfully logged in", accessToken});
});

// Task 8: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization.username;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({message: `No book found with ISBN ${isbn}`});
  }
  if (!review) {
    return res.status(400).json({message: "Please provide a review as a query parameter, e.g. ?review=Great book"});
  }

  // Reviews are keyed by username, so posting again replaces the user's own review
  const isUpdate = Object.prototype.hasOwnProperty.call(book.reviews, username);
  book.reviews[username] = review;

  return res.status(200).json({
    message: `The review for the book with ISBN ${isbn} has been ${isUpdate ? "modified" : "added"}`,
    reviews: book.reviews
  });
});

// Task 9: Delete a book review (only the logged-in user's own review)
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({message: `No book found with ISBN ${isbn}`});
  }
  if (!Object.prototype.hasOwnProperty.call(book.reviews, username)) {
    return res.status(404).json({message: `No review by ${username} found for the book with ISBN ${isbn}`});
  }

  delete book.reviews[username];

  return res.status(200).json({
    message: `Review for the book with ISBN ${isbn} posted by ${username} deleted`,
    reviews: book.reviews
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
