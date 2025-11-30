import { nanoid } from "nanoid";
import Url from "../models/url.js";

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

const createLink = async (req, res) => {
    try {
        const { originalUrl, customCode } = req.body;
        if (!originalUrl) {
            return res.status(400).json({ error: "originalUrl is required" });
        }

        try {
            new URL(originalUrl);
        } catch (err) {
            return res.status(400).json({ error: "originalUrl is not a valid URL" });
        }

        let shortId;
        if (customCode) {
            if (!CODE_REGEX.test(customCode)) {
                return res.status(400).json({ error: "customCode must match [A-Za-z0-9]{6,8}" });
            }
            const existing = await Url.findOne({ shortId: customCode });
            if (existing) {
                return res.status(409).json({ error: "Code already exists" });
            }
            shortId = customCode;
        } else {
            shortId = nanoid(6);
            while (await Url.findOne({ shortId })) {
                shortId = nanoid(6);
            }
        }

        const entry = await Url.create({
            shortId,
            originalUrl,
            visitHistory: [],
        });

        return res.status(201).json({ shortId, originalUrl });
    } catch (error) {
        console.error("createLink error:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const listLinks = async (req, res) => {
    try {
        const docs = await Url.find().sort({ createdAt: -1 });
        const result = docs.map((d) => ({
            shortId: d.shortId,
            originalUrl: d.originalUrl,
            clicks: d.clicks || 0,
            lastClicked: d.lastClicked || null,
            createdAt: d.createdAt,
        }));
        return res.json(result);
    } catch (err) {
        console.error("listLinks error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const getLink = async (req, res) => {
    try {
        const { code } = req.params;
        const doc = await Url.findOneAndUpdate({ shortId: code }, { $inc: { clicks: 0 } }, { new: true });
        if (!doc) return res.status(404).json({ error: "Not found" });
        return res.json({
            shortId: doc.shortId,
            originalUrl: doc.originalUrl,
            clicks: doc.clicks || 0,
            lastClicked: doc.lastClicked || null,
            visitHistory: doc.visitHistory,
            createdAt: doc.createdAt,
        });
    } catch (err) {
        console.error("getLink error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const deleteLink = async (req, res) => {
    try {
        const { code } = req.params;
        const doc = await Url.findOneAndDelete({ shortId: code });
        if (!doc) return res.status(404).json({ error: "Not found" });
        return res.json({ ok: true });
    } catch (err) {
        console.error("deleteLink error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const handleRedirect = async (req, res) => {
    try {
        const { code } = req.params;
        const doc = await Url.findOne({ shortId: code });
        if (!doc) return res.status(404).json({ error: "Not found" });

        doc.clicks = (doc.clicks || 0) + 1;
        doc.lastClicked = new Date();
        doc.visitHistory.push({ timestamp: doc.lastClicked });
        await doc.save();

        return res.redirect(302, doc.originalUrl);
    } catch (err) {
        console.error("handleRedirect error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
};

export { createLink, listLinks, getLink, deleteLink, handleRedirect };