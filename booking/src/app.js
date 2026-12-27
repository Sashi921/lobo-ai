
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

// Trust Vercel / reverse-proxy headers so express-rate-limit works reliably
app.set("trust proxy", 1);

// Middleware
app.use(express.json());

const normalizeOrigin = (value = "") =>
    value.trim().replace(/^["']|["']$/g, "").replace(/\/$/, "");

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

const defaultOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://lobo-ai-lilac.vercel.app"
];

const allowedOrigins = new Set([...defaultOrigins, ...configuredOrigins]);

const isAllowedOrigin = (origin) => {
    if (!origin) return true;
    const normalized = normalizeOrigin(origin);
    if (allowedOrigins.has(normalized)) return true;
    // Allow any local dev port (e.g. localhost:5173, localhost:5174)
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)) return true;
    // Allow Vercel preview deployments for this app
    if (/^https:\/\/lobo-ai(-[a-z0-9-]+)?\.vercel\.app$/i.test(normalized)) return true;
    return false;
};

app.use(cors({
    origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
}));

app.use(cookieParser());

app.use(ratelimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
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

export { isAllowedOrigin };
export default app;
