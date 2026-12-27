import mongoose from "mongoose";
import app, { isAllowedOrigin } from "../src/app.js";

let cachedPromise = null;

const getMongoUri = () =>
    (process.env.MONGO_URI || "").trim().replace(/^["']|["']$/g, "");

const ensureDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    const mongoUri = getMongoUri();
    if (!mongoUri) {
        throw new Error("MONGO_URI environment variable is missing");
    }

    if (!cachedPromise) {
        cachedPromise = mongoose
            .connect(mongoUri, {
                serverSelectionTimeoutMS: 8000,
                bufferCommands: false
            })
            .catch((error) => {
                cachedPromise = null;
                throw error;
            });
    }

    await cachedPromise;
};

export default async function handler(req, res) {
    const origin = req.headers?.origin;
    const isAllowed = Boolean(origin && isAllowedOrigin(origin));

    // Handle CORS preflight immediately without waiting for DB
    if (req.method === "OPTIONS") {
        if (isAllowed) {
            res.setHeader("Access-Control-Allow-Origin", origin);
            res.setHeader("Access-Control-Allow-Credentials", "true");
            res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
            res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
        }
        return res.status(204).end();
    }

    const isHealthCheck = req.url?.startsWith("/api/health");

    try {
        await ensureDB();
        return app(req, res);
    } catch (error) {
        console.error("Serverless handler DB error:", error);

        if (isAllowed) {
            res.setHeader("Access-Control-Allow-Origin", origin);
            res.setHeader("Access-Control-Allow-Credentials", "true");
        }

        if (isHealthCheck) {
            return res.status(503).json({
                success: false,
                status: "unhealthy",
                message: "Database connection failed",
                error: error?.message || "Unknown DB error"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: getMongoUri()
                ? "Could not connect to MongoDB"
                : "MONGO_URI is missing in Vercel environment variables"
        });
    }
}
