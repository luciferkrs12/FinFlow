require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

const app = express();

// ==============================
// MIDDLEWARE
// ==============================
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));

//  ROUTES
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/invoices", invoiceRoutes);

// ROOT ROUTE
app.get("/", (req, res) => {
  res.send("AI Invoice Extraction API is running...");
});

// SERVER START
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Await database connection before starting the server
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();