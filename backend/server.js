const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const messageRoutes = require("./routes/message");
const authRoutes = require("./routes/auth");
const requestRoutes = require("./routes/requests");
const activityRoutes = require("./routes/activity");
const escalationRoutes = require("./routes/escalation");
const categoryRoutes = require("./routes/categoryRoutes"); // <-- Added
require("./jobs/slaChecker");

connectDB();

const app = express();

/* ================= MIDDLEWARE ================= */

app.use(cors());
app.use(express.json());

/* ================= STATIC FILES ================= */

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.use(
  express.static(path.join(__dirname, ".."))
);

/* ================= ROUTES ================= */

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.use("/api/requests", requestRoutes);

app.use("/api/categories", categoryRoutes); // <-- Added

app.use(
  "/api/notifications",
  require("./routes/notifications")
);

app.use(
  "/api/sla",
  require("./routes/slaRoutes")
);

app.use(
  "/api/escalations",
  escalationRoutes
);

app.use(
  "/api/activity",
  activityRoutes
);

/* ================= HOME ================= */

app.get("/", (req, res) => {
  res.sendFile(
    path.join(__dirname, "../index.html")
  );
});

/* ================= START SERVER ================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);