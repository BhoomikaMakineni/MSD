const express = require('express');
const bodyParser = require('body-parser');
const app = express();
app.use(bodyParser.json());
const PORT = process.env.PORT || 3000;
let books = [
  { id: 1, title: "MSD", author: "Yasir", copies: 2 },
  { id: 2, title: "Unexpected Encounter", author: "Bhoomika", copies: 1 },
  { id: 3, title: "Unwanted Love", author: "Nitya", copies: 3 }
];
let users = [
  { id: 1, name: "Alice", active: true, joinedAt: new Date().toISOString(), history: [] }
];
let nextBookId = books.length + 1;
let nextUserId = users.length + 1;
app.get('/books', (req, res) => {
  res.json(books);
});
app.get('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});
app.get('/users', (req, res) => {
  res.json(users.map(u => ({ id: u.id, name: u.name, active: u.active, joinedAt: u.joinedAt })));
});
app.post('/users', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  const user = { id: nextUserId++, name, active: true, joinedAt: new Date().toISOString(), history: [] };
  users.push(user);
  res.status(201).json(user);
});
app.put('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = users.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: "User not found" });
  const { name, active } = req.body;
  if (name !== undefined) user.name = name;
  if (active !== undefined) user.active = !!active;
  res.json(user);
});
app.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return res.status(404).json({ error: "User not found" });
  users[idx].active = false;
  res.json({ message: "Subscription cancelled", user: users[idx] });
});
app.post('/borrow', (req, res) => {
  const { userId, bookId } = req.body;
  const user = users.find(u => u.id === Number(userId));
  const book = books.find(b => b.id === Number(bookId));
  if (!user) return res.status(404).json({ error: "User not found" });
  if (!user.active) return res.status(403).json({ error: "User subscription inactive" });
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (!book.copies || book.copies < 1) return res.status(400).json({ error: "No copies available" });
  book.copies -= 1;
  const entry = { action: "borrow", bookId: book.id, title: book.title, at: new Date().toISOString() };
  user.history.push(entry);
  res.json({ message: "Borrowed successfully", book, userHistory: user.history });
});
app.post('/return', (req, res) => {
  const { userId, bookId } = req.body;
  const user = users.find(u => u.id === Number(userId));
  const book = books.find(b => b.id === Number(bookId));
  if (!user) return res.status(404).json({ error: "User not found" });
  if (!book) return res.status(404).json({ error: "Book not found" });
  book.copies += 1;
  const entry = { action: "return", bookId: book.id, title: book.title, at: new Date().toISOString() };
  user.history.push(entry);

  res.json({ message: "Returned successfully", book, userHistory: user.history });
});
app.get('/users/:id/history', (req, res) => {
  const id = Number(req.params.id);
  const user = users.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ id: user.id, name: user.name, history: user.history });
})
app.post('/books', (req, res) => {
  const { title, author, copies } = req.body;
  if (!title || !author) return res.status(400).json({ error: "title and author required" });
  const book = { id: nextBookId++, title, author, copies: Number(copies) || 1 };
  books.push(book);
  res.status(201).json(book);
});
app.listen(PORT, () => {
  console.log(`Library API running on http://localhost:${PORT}`);
});
