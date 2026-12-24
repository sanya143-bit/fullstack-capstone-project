const express = require('express');
const { ObjectId } = require('mongodb');
const connectToDatabase = require('../models/db');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Get all gifts
router.get('/', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('gifts');
        const gifts = await collection.find({}).toArray();

        res.json(gifts);
    } catch (e) {
        console.error('Error fetching gifts:', e);
        res.status(500).send('Error fetching gifts');
    }
});

// Get a gift by ID
router.get('/:id', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('gifts');
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
            return res.status(400).send('Invalid gift ID');
        }

        const gift = await collection.findOne({
            _id: new ObjectId(id)
        });

        if (!gift) {
            return res.status(404).send('Gift not found');
        }

        res.json(gift);
    } catch (e) {
        console.error('Error fetching gift:', e);
        res.status(500).send('Error fetching gift');
    }
});

// Add a new gift
router.post('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('gifts');
        const result = await collection.insertOne(req.body);

        res.status(201).json({
            ...req.body,
            _id: result.insertedId
        });
    } catch (e) {
        next(e);
    }
});


// Add a comment to a gift
router.post("/:id/comments", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Login required" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET || "giftlink-secret-key");
        const { comment } = req.body;
        if (!comment || !comment.trim()) return res.status(400).json({ message: "Comment is required" });
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid gift ID" });

        const db = await connectToDatabase();
        const collection = db.collection("gifts");
        const result = await collection.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $push: { comments: { author: decoded.email, comment: comment.trim(), createdAt: new Date() } } }
        );

        if (result.matchedCount === 0) return res.status(404).json({ message: "Gift not found" });
        res.status(201).json({ message: "Comment added successfully" });
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") return res.status(401).json({ message: "Invalid token" });
        console.error(error);
        res.status(500).json({ message: "Could not add comment" });
    }
});

module.exports = router;
