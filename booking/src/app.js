
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import ratelimit from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoute.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import scheduleRoutes from "./routes/schedule.route.js";
import aiRoutes from "./routes/ai.route.js";
import shopRoutes from "./routes/shop.route.js";

const app = express();

// Middleware
app.use(express.json());

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173,https://lobo-ai-lilac.vercel.app")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
            return callback(null, true);
        }
        return callback(new Error("CORS policy blocked this origin"));
    },
    credentials: true
}));

app.use(cookieParser());

app.use(ratelimit({
    windowMs: 15 * 60 * 1000,
    max: 200
}));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/schedule", scheduleRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/shops", shopRoutes);

// Health Check Route
app.get("/api/health", (req, res) => {
    res.json({
        message: "AI Booking Server is running!",
        timestamp: new Date(),
        status: "healthy"
    });
});

// Error Handling Middleware
app.use((error, req, res, next) => {
    console.error("API Error:", error);

    const statusCode = Number.isInteger(error.statusCode)
        ? error.statusCode
        : 500;

    const message = error.message || "Something went wrong";

    return res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === "development" && {
            stack: error.stack
        })
    });
});

export default app;
