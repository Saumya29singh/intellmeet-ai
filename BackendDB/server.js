import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../server/.env") });

import app from "./server app.js";
import connectDB from "./server configdb.js";
import { createServer } from "http";
import { Server } from "socket.io";

connectDB();

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const activePolls = new Map(); // meetingId -> array of polls

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join_meeting", ({ meetingId, userId, userName }) => {
    socket.join(meetingId);
    console.log(`User ${userName} (${userId}) joined room: ${meetingId}`);
    
    socket.userId = userId;
    socket.userName = userName;
    socket.meetingId = meetingId;

    // Broadcast to other users in the room
    socket.to(meetingId).emit("user_joined_broadcast", {
      socketId: socket.id,
      userId,
      userName
    });

    // Retrieve active sockets in the room
    const clients = io.sockets.adapter.rooms.get(meetingId);
    const roster = [];
    if (clients) {
      for (const clientId of clients) {
        if (clientId !== socket.id) {
          const clientSocket = io.sockets.sockets.get(clientId);
          if (clientSocket) {
            roster.push({
              socketId: clientId,
              userId: clientSocket.userId || "remote_user",
              userName: clientSocket.userName || "Remote Guest"
            });
          }
        }
      }
    }

    socket.emit("all_users_roster", roster);
  });

  socket.on("send_rtc_signal", ({ to, signal }) => {
    io.to(to).emit("receive_rtc_signal", {
      senderSocketId: socket.id,
      signal
    });
  });

  socket.on("send_message", ({ meetingId, senderId, senderName, text }) => {
    const chatMsg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      senderId,
      senderName,
      text,
      timestamp: new Date().toISOString()
    };
    io.to(meetingId).emit("new_message", chatMsg);
  });

  socket.on("draw_canvas", ({ meetingId, element }) => {
    socket.to(meetingId).emit("canvas_draw_received", element);
  });

  socket.on("clear_canvas", ({ meetingId }) => {
    socket.to(meetingId).emit("canvas_clear_received");
  });

  socket.on("create_poll", ({ meetingId, poll }) => {
    if (!activePolls.has(meetingId)) {
      activePolls.set(meetingId, []);
    }
    activePolls.get(meetingId).push(poll);
    io.to(meetingId).emit("poll_created_received", poll);
  });

  socket.on("vote_poll", ({ meetingId, pollId, optionIndex, userId }) => {
    const polls = activePolls.get(meetingId);
    if (polls) {
      const poll = polls.find(p => p.id === pollId);
      if (poll) {
        if (!poll.votedUsers) poll.votedUsers = {};
        if (!poll.votedUsers[userId]) {
          poll.votedUsers[userId] = true;
          if (!poll.votes) poll.votes = {};
          poll.votes[optionIndex] = (poll.votes[optionIndex] || 0) + 1;
          io.to(meetingId).emit("poll_votes_updated", poll);
        }
      }
    }
  });

  socket.on("close_poll", ({ meetingId, pollId }) => {
    const polls = activePolls.get(meetingId);
    if (polls) {
      const poll = polls.find(p => p.id === pollId);
      if (poll) {
        poll.isActive = false;
        io.to(meetingId).emit("poll_closed_received", pollId);
      }
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    if (socket.meetingId) {
      socket.to(socket.meetingId).emit("user_left_broadcast", {
        socketId: socket.id,
        userId: socket.userId,
        userName: socket.userName
      });
    }
  });
});

httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
