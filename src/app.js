const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, "config", ".env") });
const rateLimit = require("express-rate-limit");

const requestLogger = require("./middleware/requestLogger");
const errorHandler = require("./middleware/errorHandler");
const authRoutes = require("./modules/auth/routes/authRoute");
const webhookRoutes = require("./modules/auth/routes/otpWebhook");

// GLOBAL MIDDLEWARES
const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  legacyHeaders: false,
});
app.use(limiter);
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get("/health", (req, res) => {
  res.status(200).json({ message: "Server connected" });
});

// module routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/auth", webhookRoutes);

// app.use("/api/v1/users", require("./modules/users/user.routes"));

app.use(errorHandler); // always last

module.exports = app;
