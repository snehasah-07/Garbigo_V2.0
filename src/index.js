import connectDB from "./db/index.js";
import { app } from "./app.js";
import { env, validateEnv } from "./config/env.js";

validateEnv();

connectDB()
    .then(() => {
        app.listen(env.port, () => {
            console.log(`Server is running at port: ${env.port}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed", error);
        process.exit(1);
    });
