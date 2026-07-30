const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const User = require("../models/User");
const Message = require("../models/Message");
const Request = require("../models/Request");
const Notification = require("../models/Notification");
router.get("/:requestId", auth, async (req, res) => {
  try {

    const messages = await Message.find({
      request: req.params.requestId,
    }).sort({
      createdAt: 1,
    });
const request = await Request.findById(req.params.requestId);

if (req.user.role === "User") {

    request.userUnread = false;

}

if (req.user.role === "Staff") {

    request.staffUnread = false;

}

await request.save();
    res.json(messages);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });

  }
});
router.post("/", auth, async (req, res) => {

  try {

    const { requestId, message } = req.body;

    if (!message.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty.",
      });
    }

    const request = await Request.findById(requestId);
const sender = await User.findById(req.user.id);

if (!sender) {
  return res.status(404).json({
    message: "User not found",
  });
}
    if (!request) {
      return res.status(404).json({
        message: "Request not found.",
      });
    }

    const newMessage = await Message.create({
        

      request: requestId,

   sender: sender._id,

senderName: sender.name,

senderRole: sender.role,

      message,

    });
if (sender.role === "User") {

    request.staffUnread = true;
    request.userUnread = false;

}

if (sender.role === "Staff") {

    request.userUnread = true;
    request.staffUnread = false;

}

await request.save();

await request.save();

    // Notification

let receiver = null;

if (sender.role === "User") {

    receiver = request.assignedTo;

}

if (sender.role === "Staff") {

    receiver = request.user;

}

    if (receiver) {

      await Notification.create({

        user: receiver,

        title: "New Message",

        message: `New message on ${request.reqId}`,

        request: request._id,

        type: "message",

      });

    }

    res.json(newMessage);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });

  }

});
module.exports = router;