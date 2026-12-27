
import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.js";

// Load backend .env explicitly
const envResult = dotenv.config({
    path: "./.env",
    override: true,
});

if (envResult.error) {
    console.error("❌ .env file loading failed:", envResult.error.message);
} else {
    console.log("✅ Environment file loaded");
}

// Check environment variables without printing their values
console.log("PORT loaded:", Boolean(process.env.PORT));
console.log("MONGO_URI loaded:", Boolean(process.env.MONGO_URI));
console.log(
    "ACCESS_TOKEN_SECRET loaded:",
    Boolean(process.env.ACCESS_TOKEN_SECRET)
);
console.log(
    "REFRESH_TOKEN_SECRET loaded:",
    Boolean(process.env.REFRESH_TOKEN_SECRET)
);

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 8000;

        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("❌ Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
