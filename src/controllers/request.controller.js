const mongoose = require("mongoose");
const ConnectionRequest = require("../models/connectionRequest.model");
const User = require("../models/user.model");

const sendConnectionRequestController = async (req, res) => {
  try {
    const fromUserId = req.user._id;
    const toUserId = req.params.userId;
    const status = req.params.status;

    //validate status
    const allowedStatus = ["interested", "ignored"];
    if (!allowedStatus.includes(status)) {
      throw new Error("Invalid status type");
    }

    //prevent duplicate connection request(check if user A has sent request to user B or vice versa)
    const existingRequest = await ConnectionRequest.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    }); //basically in any way if the request has been sent to B by A then there is no point of sending request to User A by B.

    if (existingRequest) {
      throw new Error("Request already sent");
    }

    //check if the request has been sent already

    //check if target user exist
    const toUser = await User.findById(toUserId);
    if (!toUser) {
      throw new Error("User not found");
    }

    // //prevent self request at APP Level
    // if (toUserId === fromUserId.toString()) {
    //   throw new Error("You can not send request to yourself");
    // }

    const connectionRequest = new ConnectionRequest({
      fromUserId,
      toUserId,
      status,
    });

    const data = await connectionRequest.save();

    res.status(200).json({
      statusCode: 200,
      message: "Connection request sent successfully!",
      data,
    });

    // res.send(user.firstName + " Connection request sent!");
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

const reviewConnectionRequestController = async (req, res) => {
  try {
    //authenticate user
    const loggedInUser = req.user;
    //extract status & requestId from params
    const { status, requestId } = req.params;

    //validate status
    const allowedStatus = ["accepted", "rejected"];
    if (!allowedStatus.includes(status)) {
      res.status(400).json({ message: "Invalid status type" });
    }

    //validate requestId
    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid request id" });
    }
    //validate request - show only user specific request and whose status is interested
    const connectionRequest = await ConnectionRequest.findOne({
      _id: requestId,
      toUserId: loggedInUser._id,
      status: "interested",
    });

    if (!connectionRequest) {
      res.status(404).json({ message: "Connection request not found" });
    }

    connectionRequest.status = status;

    const data = await connectionRequest.save();
    res.status(200).json({
      message: `Connection request has been ${status}`,
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  sendConnectionRequestController,
  reviewConnectionRequestController,
};
