import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import path from "path"; // <-- add this

import authRouter from "./routes/authRoutes.js";
import reportRouter from "./routes/reportRoutes.js";

const app = express();
const port = process.env.PORT || 4000;

// MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({ credentials: true, origin: "http://localhost:3000" }));

// Routes
app.get("/", (req, res) => res.send("API Working ✅"));
app.use("/api/auth", authRouter);
app.use("/api/reports", reportRouter);

// --- Serve React Frontend in Production ---
const __dirname = path.resolve();
app.use(express.static(path.join(__dirname, "frontend/dist"))); // Vite build folder
app.get("*", (req, res) =>
  res.sendFile(path.join(__dirname, "frontend/dist", "index.html"))
);

// Start server
app.listen(port, () => console.log(`✅ Server started on PORT: ${port}`));
