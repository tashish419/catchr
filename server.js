require("dotenv").config();
const express = require("express");
const connectDB = require("./src/config/database");
const User = require("./src/models/user.model");
const app = express();

const port = process.env.PORT || 3000;

app.use(express.json());

//Get user by email
app.get("/user", async (req, res) => {
  const { emailId } = req.body;

  try {
    const user = await User.find({ emailId });
    if (user.length === 0) {
      res.status(404).send("User not found");
    } else {
      console.log(user);
      res.status(200).send(user);
    }
  } catch (error) {
    console.log("error", error.message);
    res.status(400).send("Error occurs while fetching user" + error.message);
  }
});

//Get all user
app.get("/feed", async (req, res) => {
  try {
    const users = await User.find({});
    if (users.length === 0) {
      res.status(404).send("No user found");
    } else {
      console.log(users);
      res.status(200).send(users);
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("Error occurs while fetching users" + error.message);
  }
});

//delete user from the db
app.delete("/user", async (req, res) => {
  const userId = req.body?.userId;
  try {
    const user = await User.findByIdAndDelete({ _id: userId });
    if (user.length === 0) {
      res.status(404).send("No user found");
    } else {
      console.log(user);
      res.status(200).send(user);
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("Error occurs while deleting users" + error.message);
  }
});

//Update the user from the db
app.patch("/user", async (req, res) => {
  const userId = req.body.userId;
  const updateData = req.body;
  try {
    const user = await User.findByIdAndUpdate({ _id: userId }, updateData, {
      returnDocument: "after",
      runValidators: true,
    });
    res.status(200).send("user updated successfully");
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("Error occurs while updating users" + error.message);
  }
});

app.post("/signup", async (req, res) => {
  const payload = req.body;
  //creating a new instance of the User model
  const user = new User(payload);

  try {
    const savedUser = await user.save();
    console.log("user data", savedUser);
    res.status(201).send("Data has been added successfully");
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("Error occurs savings the data" + error.message);
  }
});

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on port ${port} `);
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed!!", err);
  });
