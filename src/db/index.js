import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";
import { env } from "../config/env.js";

const buildMongoUri = () => {
    const baseUri = env.mongodbUri?.trim();

    if (!baseUri) {
        throw new Error("MONGODB_URI is missing in .env");
    }

    try {
        const parsedUri = new URL(baseUri);
        if (!parsedUri.pathname || parsedUri.pathname === "/") {
            parsedUri.pathname = `/${DB_NAME}`;
        }
        return parsedUri.toString();
    } catch {
        if (baseUri.includes("?")) {
            const queryIndex = baseUri.indexOf("?");
            const uri = baseUri.slice(0, queryIndex);
            const query = baseUri.slice(queryIndex + 1);
            return `${uri.replace(/\/$/, "")}/${DB_NAME}?${query}`;
        }
    }

    return `${baseUri.replace(/\/$/, "")}/${DB_NAME}`;
};

const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(buildMongoUri())
        console.log(`MongoDB Connected !! DB HOST ${connectionInstance.connection.host}`)
    } catch (error) {
        console.error("MONGODB Connection error", error);
        process.exit(1)
    }
} 

export default connectDB
