import express from "express";
import dotenv from 'dotenv';
import { connectDB } from "./config/db";
import cors from 'cors';
import { corsConfig } from "./config/cors";
import projectRoutes from "./routes/projectRoutes";
import authRoutes from "./routes/authRoutes";
import morgan from "morgan";
import { requestKey } from "./middleware/auth";

dotenv.config();

connectDB();

const app = express();

// Allow cors
app.use(cors(corsConfig))

// Morgan
app.use(morgan('dev'))

// Habilitar JSON
app.use(express.json())

// Routes 
app.use(requestKey)
app.use("/api/projects", projectRoutes)
app.use("/api/auth", authRoutes)

export default app;