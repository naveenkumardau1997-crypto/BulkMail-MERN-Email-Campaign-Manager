require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const emailRoutes = require("./routes/emailRoutes");
const recipientRoutes = require("./routes/recipientRoutes");
const templateRoutes = require("./routes/templateRoutes");

const app = express();

// CORS CONFIGURATION
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"],
  })
);

// MIDDLEWARE
app.use(express.json());

// TEST API
app.get("/", (req, res) => {
  res.status(200).send("BulkMail API is running successfully!");
});

// EMAIL ROUTES
app.use("/api/emails", emailRoutes);

// RECIPIENT ROUTES
app.use("/api/recipients", recipientRoutes);

// TEMPLATE ROUTES
app.use("/api/templates", templateRoutes);


// PORT CONFIGURATION
const PORT = process.env.PORT || 5000;

// START SERVER
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("BulkMail Backend Started!");
      console.log(`Server running: http://localhost:${PORT}`);
      console.log("MongoDB Connected Successfully!");
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();