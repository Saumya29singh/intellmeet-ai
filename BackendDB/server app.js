import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "../server/routes authRoutes.js";
import meetingRoutes from "../controllers/routes meetingRoutes.js";
import chatRoutes from "../controllers/routes chatRoutes.js";
import taskRoutes from "../controllers/taskRoutes.js";
import summaryRoutes from "../controllers/summaryRoutes.js";

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to IntellMeet Backend API"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/summary", summaryRoutes);

export default app;
