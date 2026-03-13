const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static("public"));

mongoose.connect("mongodb://127.0.0.1:27017/taskapp");

const User = mongoose.model("User", {
  name: String,
  email: String,
  password: String
});

const Task = mongoose.model("Task", {
  userEmail: String,
  task: String
});

// SIGNUP
app.post("/signup", async (req, res) => {

  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.send("Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    name,
    email,
    password: hashedPassword
  });

  await user.save();

  res.send("User Registered");
});


// LOGIN
app.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.send("User not found");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.send("Invalid password");
  }

  res.send("Login Successful");
});


// ADD TASK
app.post("/addTask", async (req, res) => {

  const { email, task } = req.body;

  const newTask = new Task({
    userEmail: email,
    task: task
  });

  await newTask.save();

  res.send("Task Added");
});


// GET TASKS
app.get("/tasks/:email", async (req, res) => {

  const tasks = await Task.find({ userEmail: req.params.email });

  res.json(tasks);
});


app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});