const express = require("express");
const fs = require("fs");

const app = express();
app.use(express.json());

const FILE = "users.json";

// Read users
const getUsers = () => {
  const data = fs.readFileSync(FILE);
  return JSON.parse(data);
};

// Save users
const saveUsers = (users) => {
  fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
};

// GET all users (search + sort)
app.get("/users", (req, res) => {
  let users = getUsers();
  const { search, sort, order } = req.query;

  if (search) {
    users = users.filter(u =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (sort) {
    users.sort((a, b) => {
      if (order === "desc") return b[sort].localeCompare(a[sort]);
      return a[sort].localeCompare(b[sort]);
    });
  }

  res.json(users);
});

// GET user by id
app.get("/users/:id", (req, res) => {
  const users = getUsers();
  const user = users.find(u => u.id == req.params.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  res.json(user);
});

// POST create user
app.post("/users", (req, res) => {
  const users = getUsers();

  const newUser = {
    id: Date.now(),
    name: req.body.name,
    email: req.body.email
  };

  users.push(newUser);
  saveUsers(users);

  res.status(201).json(newUser);
});

// PUT update user
app.put("/users/:id", (req, res) => {
  let users = getUsers();
  const index = users.findIndex(u => u.id == req.params.id);

  if (index === -1)
    return res.status(404).json({ message: "User not found" });

  users[index] = { ...users[index], ...req.body };

  saveUsers(users);
  res.json(users[index]);
});

// DELETE user
app.delete("/users/:id", (req, res) => {
  let users = getUsers();

  const newUsers = users.filter(u => u.id != req.params.id);

  if (users.length === newUsers.length)
    return res.status(404).json({ message: "User not found" });

  saveUsers(newUsers);
  res.json({ message: "User deleted" });
});

// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});