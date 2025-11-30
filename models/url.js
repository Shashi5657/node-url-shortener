import { Schema, model } from "mongoose";

const urlSchema = new Schema(
    {
        shortId: {
            type: String,
            required: true,
            unique: true,
        },
        originalUrl: {
            type: String,
            required: true,
        },
        clicks: {
            type: Number,
            default: 0,
        },
        lastClicked: {
            type: Date,
        },
        visitHistory: [
            {
                timestamp: { type: Date, default: Date.now },
            },
        ],
    },
    { timestamps: true }
);

const Url = model("Url", urlSchema);

export default Url;