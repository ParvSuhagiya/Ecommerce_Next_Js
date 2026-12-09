
import mongoose from "mongoose";

const dbConnect = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return;
        }

        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected");

    } catch (error) {
        console.log("MongoDB Connection Error:", error.message);
        throw new Error("Database connection failed");
    }
};

export default dbConnect;
