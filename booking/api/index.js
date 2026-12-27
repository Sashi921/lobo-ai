import mongoose from "mongoose";
import app from "../src/app.js";

let isConnected = false;

const ensureDB = async () => {
    if (isConnected || mongoose.connection.readyState === 1) {
        isConnected = true;
        return;
    }

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is missing");
    }

    await mongoose.connect(process.env.MONGO_URI);
    isConnected = true;
};

export default async function handler(req, res) {
    try {
        await ensureDB();
        return app(req, res);
    } catch (error) {
        console.error("Serverless handler error:", error);
        return res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
}
