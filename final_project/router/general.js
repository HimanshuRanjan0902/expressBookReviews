
const express = require('express');
const axios = require('axios');

let books = require('./booksdb.js');
let isValid = require('./auth_users.js').isValid;
let users = require('./auth_users.js').users;

const public_users = express.Router();

const BASE_URL = 'http://localhost:5000';

// Retrieve all books using Promise callbacks
const getAllBooks = () => {
  return axios.get(BASE_URL + '/')
    .then(response => response.data)
    .catch(error => {
      console.log(error.message);
    });
};

// Retrieve book by ISBN using async/await
const getBookByISBN = async (isbn) => {
  try {
    const response = await axios.get(BASE_URL + '/isbn/' + isbn);
    return response.data;
  } catch (error) {
    console.log(error.message);
  }
};

// Retrieve books by author using async/await
const getBooksByAuthor = async (author) => {
  try {
    const response = await axios.get(
      BASE_URL + '/author/' + encodeURIComponent(author)
    );
    return response.data;
  } catch (error) {
    console.log(error.message);
  }
};

// Retrieve books by title using Promise callbacks
const getBooksByTitle = (title) => {
  return axios.get(
    BASE_URL + '/title/' + encodeURIComponent(title)
  )
    .then(response => response.data)
    .catch(error => {
      console.log(error.message);
    });
};

// Register a new user
public_users.post('/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  if (isValid(username)) {
    return res.status(409).json({ message: 'Username already exists' });
  }

  users.push({ username, password });

  return res.status(200).json({ message: 'User successfully registered' });
});

// Get all books
public_users.get('/', (req, res) => {
  return res.status(200).json(books);
});

// Get book by ISBN
public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn]);
  }

  return res.status(404).json({ message: 'Book not found' });
});

// Get books by author
public_users.get('/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();

  const result = Object.values(books).filter(
    book => book.author.toLowerCase() === author
  );

  return res.status(200).json(result);
});

// Get books by title
public_users.get('/title/:title', (req, res) => {
  const title = req.params.title.toLowerCase();

  const result = Object.values(books).filter(
    book => book.title.toLowerCase() === title
  );

  return res.status(200).json(result);
});

// Get book reviews
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }

  return res.status(404).json({ message: 'Book not found' });
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
