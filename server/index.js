require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const path = require("path");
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

// Serve uploaded banner images as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// Route imports
const authRoutes = require("./src/routes/authRoutes");
const clubRoutes = require("./src/routes/clubRoutes");
const eventRoutes = require("./src/routes/eventRoutes");
const messageRoutes = require("./src/routes/messageRoutes");
const chatbotRoutes = require("./src/routes/chatbotRoutes");
const Message = require("./src/models/Message"); // Import Message model for saving chat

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
app.use("/api/chatbot", chatbotRoutes);

const usersInRooms = {}; // { roomName: [ {socketId, userName} ] }

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // 🔍 DEBUG: Log EVERY event that hits the server
  socket.onAny((eventName, args) => {
    console.log(`📡 EVENT RECEIVED: [${eventName}]`, args);
  });

  // When a user joins a club room
  socket.on("join_room", (data) => {
    // data should now be { room, userName }
    const { room, userName } = data;
    socket.join(room);
    
    // Add user to the room's active list
    if (!usersInRooms[room]) usersInRooms[room] = [];
    
    // Avoid duplicates by checking userId
    const alreadyInRoom = usersInRooms[room].find(u => u.userId === data.userId);
    if (!alreadyInRoom) {
      usersInRooms[room].push({ 
        socketId: socket.id, 
        userName: data.userName, 
        userId: data.userId 
      });
    } else {
      // If user is already there, update their socketId to the latest one
      alreadyInRoom.socketId = socket.id;
    }

    console.log(`${userName} joined room: ${room}`);

    // Broadcast updated user list to everyone in the room
    io.in(room).emit("update_user_list", usersInRooms[room]);
  });

  // Listen for a message from a user
  socket.on("send_message", async (data) => {
    console.log(`📩 Message received for room ${data.room}: "${data.content}"`);
    try {
      const newMessage = await Message.create({
        room: data.room,
        senderName: data.senderName,
        content: data.content
      });
      // Broadcast to everyone in the room (Safe & Persistent)
      io.in(data.room).emit("receive_message", newMessage);
    } catch (error) {
      console.error("❌ Error saving message:", error);
    }
  });

  // --- ATTENDANCE FEATURE LOGIC ---
  socket.on("admin_start_attendance", (data) => {
    const attendanceToken = Math.random().toString(36).substring(2, 8).toUpperCase();
    io.in(data.room).emit("receive_attendance_prompt", {
      eventId: data.eventId,
      attendanceToken: attendanceToken
    });
  });

  socket.on("disconnecting", () => {
    // Clean up user from all rooms they were in
    socket.rooms.forEach(room => {
      if (usersInRooms[room]) {
        usersInRooms[room] = usersInRooms[room].filter(u => u.socketId !== socket.id);
        // Notify others in the room
        io.in(room).emit("update_user_list", usersInRooms[room]);
      }
    });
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
