const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/auth.middleware");
const {
  sendConnectionRequestController,
  reviewConnectionRequestController,
} = require("../controllers/request.controller");

router.post("/send/:status/:userId", userAuth, sendConnectionRequestController);
router.post(
  "/review/:status/:requestId",
  userAuth,
  reviewConnectionRequestController,
);

module.exports = router;
