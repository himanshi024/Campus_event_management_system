require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./src/config/db");

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);

// Enable CORS
app.use(cors());

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route imports
const authRoutes = require("./src/routes/authRoutes");
const clubRoutes = require("./src/routes/clubRoutes");
const eventRoutes = require("./src/routes/eventRoutes");

// Setup Socket.IO for real-time chat
const io = new Server(server, {
  cors: {
    origin: "*", // We will restrict this to the frontend URL later
    methods: ["GET", "POST"]
  }
});

// Middleware for routes
app.use("/api/auth", authRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/events", eventRoutes);

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // We will add room joining logic for events later
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Basic Route to check server
app.get("/", (req, res) => {
  res.send("GatherX Server is running!");
});

const PORT = process.env.PORT || 5000;

// Since we don't have MongoDB connected yet, we just start the server here.
// Later we will wrap this inside a Mongoose connection block.
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
