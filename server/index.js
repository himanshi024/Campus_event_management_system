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
const messageRoutes = require("./src/routes/messageRoutes");
const Message = require("./src/models/Message"); // Import Message model for saving chat
const Event = require("./src/models/Event"); // Import Event model for attendance
const crypto = require("crypto"); // Node.js built-in for generating secure tokens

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
app.use("/api/messages", messageRoutes);

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // When a user opens a specific club page, they join that club's "room"
  socket.on("join_room", (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);
  });

  // Listen for a message from a user
  socket.on("send_message", async (data) => {
    // data should contain { room, senderName, content }
    try {
      // 1. Permanently save message to MongoDB
      const newMessage = await Message.create({
        room: data.room,
        senderName: data.senderName,
        content: data.content
      });

      // 2. Instantly broadcast it to everyone else in the room
      socket.to(data.room).emit("receive_message", newMessage);
    } catch (error) {
      console.error("Error saving message:", error);
    }
  });

  // Admin triggers attendance for an event
  socket.on("admin_start_attendance", async (data) => {
    // data = { eventId, room }
    try {
      // Generate a cryptographically secure random token
      const token = crypto.randomBytes(16).toString("hex");

      // Save the token to the Event document in MongoDB
      await Event.findByIdAndUpdate(data.eventId, { attendanceToken: token });

      console.log(`Attendance started for event ${data.eventId} in room ${data.room}`);

      // Broadcast the attendance prompt to ALL students in this room
      io.to(data.room).emit("receive_attendance_prompt", {
        eventId: data.eventId,
        attendanceToken: token
      });
    } catch (error) {
      console.error("Error starting attendance:", error);
    }
  });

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
