
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(
            process.env.MONGO_URI
        );

        console.log(
            `✅ Database connected successfully. Host: ${connectionInstance.connection.host}`
        );

        console.log(
            "MongoDB connection state:",
            mongoose.connection.readyState
        );

    } catch (error) {
        console.error(
            "❌ MongoDB connection failed:",
            error.message
        );

        process.exit(1);
    }
};

export default connectDB;
