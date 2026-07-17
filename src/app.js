const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config({ path: "./config/.env" });
const rateLimit = require("express-rate-limit");

const requestLogger = require("./shared/shared/middlewares/requestLogger");
const errorHandler = require("./shared/shared/middlewares/errorHandler");

// GLOBAL MIDDLEWARES
const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
});
app.use(limiter);
app.use(cors());

app.use(express.json());
app.use(requestLogger);

// module routes get mounted here later, e.g.:
// app.use("/api/v1/auth", require("./auth/routes"));
// app.use("/api/v1/users", require("./user/routes"));

app.use(errorHandler); // always last

app.get("/health", (req, res) => {
  res.status(200).json({
    message: "Server connected",
  });
});

const PORT = process.env.PORT || 5005;

app.listen(PORT, HOST, (error) => {
  if (error) {
    console.log("App error: ", error);
  }
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
