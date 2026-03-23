const ConnectionRequest = require("../models/connectionRequest.model");
const User = require("../models/user.model");

const USER_SAFE_DATA =
  "firstName lastName profilePhoto bio age gender skills github";

const userFeedController = async (req, res) => {
  try {
    const loggedInUser = req.user;
    const page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    limit = limit > 50 ? 50 : limit;
    const skip = (page - 1) * limit;

    //authenticate user - middleware
    //remove user himself
    //remove already swiped users by A- ignored & interested
    //remove already reviewed users - accepted & rejected
    //remove users who rejected A(optional)

    /*-----mental model------ */
    //STEP1 : find all users involving loggedInUser
    const connections = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    });

    // console.log("all connections", connections);

    const hideUsers = new Set();
    //STEP2 : extract IDs of other users from connections list
    connections.forEach((conn) => {
      // if (conn.fromUserId.equals(loggedInUser._id)) {
      //   //STEP3 : add extracted users IDs in new empty list
      //   hideUsers.add(conn.toUserId.toString());
      // } else {
      //   hideUsers.add(conn.fromUserId.toString());
      // }
      hideUsers.add(conn.toUserId.toString());
      hideUsers.add(conn.fromUserId.toString());
    });

    //STEP4 : send all users except users himself & users in the list
    const data = await User.find({
      $and: [
        { _id: { $ne: loggedInUser._id } },
        { _id: { $nin: Array.from(hideUsers) } },
      ],
    })
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit);

    if (data.length === 0) {
      return res.json({
        message: "No users available",
        data: [],
      });
    }

    res.status(200).json({
      message: "Users fetched successfully!",
      data,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

const requestsController = async (req, res) => {
  try {
    const loggedInUser = req.user;
    if (!loggedInUser) {
      return res.status(401).json({
        message: "Unauthorized request",
      });
    }

    const connectionRequests = await ConnectionRequest.find({
      toUserId: loggedInUser._id,
      status: "interested",
    }).populate("fromUserId", USER_SAFE_DATA);

    res.status(200).json({
      message: "Requests fetched successfully!",
      data: connectionRequests,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const connectionsController = async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connections = await ConnectionRequest.find({
      $or: [
        { toUserId: loggedInUser._id, status: "accepted" },
        { fromUserId: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("fromUserId", USER_SAFE_DATA)
      .populate("toUserId", USER_SAFE_DATA);

    const data = connections.map((row) => {
      if (row.fromUserId._id.equals(loggedInUser._id)) {
        return row.toUserId;
      } else {
        return row.fromUserId;
      }
    });

    res.status(200).json({
      message: "Connections fetched successfully!",
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  userFeedController,
  requestsController,
  connectionsController,
};