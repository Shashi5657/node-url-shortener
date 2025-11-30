import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import express from "express";
import connectToDB from "./connect.js";
import urlRouter from "./routes/url.js";
import { handleRedirect } from "./controllers/url.js";
import cors from 'cors'

const app = express();
app.use(cors())
app.use(express.json());

app.use("/api/links", urlRouter);
app.get("/", (req, res) => {
    return res.json({ statusCode: 200, message: "Server is running" });
});

app.get("/healthz", (req, res) => {
    return res.json({ ok: true, version: "1.0" });
});

// Redirect route: /:code
app.get("/:code", handleRedirect);

const start = async () => {
    try {
        await connectToDB();
        app.listen(3000, () => {
            console.log("Server is running on port 3000");
        });
    } catch (err) {
        console.error("Failed to start server:", err);
        process.exit(1);
    }
};

start();