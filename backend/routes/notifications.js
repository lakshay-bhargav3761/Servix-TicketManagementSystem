const express = require("express");

const router = express.Router();

const Notification = require("../models/Notification");

const auth = require("../middleware/authMiddleware");
router.get("/", auth, async (req, res) => {

  console.log("================================");
  console.log("Logged in User ID:", req.user.id);
  console.log("Role:", req.user.role);

const notifications = await Notification.find({
  user: req.user.id,
}).sort({ createdAt: -1 });

console.log("Count:", notifications.length);

notifications.forEach((n) => {
  console.log(n.title);
});





  res.json(notifications);
});
router.put("/read-all", auth, async (req, res) => {
  await Notification.updateMany(
    {
      user: req.user.id,
      read: false,
    },
    {
      read: true,
    }
  );

  res.json({
    success: true,
  });
});
router.put("/:id/read", auth, async (req, res) => {

    await Notification.findByIdAndUpdate(
        req.params.id,
        {
            read: true,
        }
    );

    res.json({
        success: true,
    });

});

module.exports = router;