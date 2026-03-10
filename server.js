require("dotenv").config();
const express = require("express");
const connectDB = require("./src/config/database");
const User = require("./src/models/user.model");
const { validateSignUpData } = require("./src/utils/validation");
const bcrypt = require("bcrypt");
const authRouter = require("./src/routes/auth.routes");
const cookieParser = require("cookie-parser");
const app = express();
const jwt = require("jsonwebtoken");
const { userAuth } = require("./src/middlewares/auth.middleware");
const port = process.env.PORT || 3000;

app.use(express.json());
app.use("/", authRouter);
app.use(cookieParser());

//Get single user by email
app.get("/user", async (req, res) => {
  // const { emailId } = req.body; //IMPROVEMENT : DO NOT USE req.body in GET request, either query or params
  const { emailId } = req.query;

  try {
    const user = await User.findOne({ emailId }); //use findOne instead of find for single user, findOne return null or object
    if (!user) {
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

//fetch profile data
app.get("/profile", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
});

app.post("/sendConnectionRequest",userAuth,  async (req, res) => {
  try {
    const user = req.user;
    res.send(user.firstName + " Connection request sent!")
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
});

//delete user from the db
app.delete("/user/:id", async (req, res) => {
  // const userId = req.body?.userId; //IMPROVEMENT: DELETE Route Should Use Params
  const userId = req.params?.id;
  try {
    const user = await User.findByIdAndDelete({ userId }); // findByIdAndDelete() returns null if not found
    //  if (user.length === 0) { //IMPROVEMENT : returns null if not found
    if (!user) {
      res.status(404).send("User not found");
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
app.patch("/user/:userId", async (req, res) => {
  // const userId = req.body.userId;
  const userId = req.params?.userId;
  console.log("params", req.params);
  const allowedUpdates = [
    "firstName",
    "lastName",
    "experienceInYears",
    "gender",
    "skills",
    "github",
  ];
  const data = req.body;

  try {
    const isAllowedUpdates = Object.keys(data).every((k) =>
      allowedUpdates.includes(k),
    );

    if (!isAllowedUpdates) {
      throw new Error("Update not allowed");
    }
    const user = await User.findByIdAndUpdate({ userId }, data, {
      // returnDocument: "after",
      new: true,
      runValidators: true,
    });
    //IMPROVEMENT: check user exist or not
    if (!user) {
      throw new Error("User not found");
    } else {
      res.status(200).send("user updated successfully");
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("Error occurs while updating users" + error.message);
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
