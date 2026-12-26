const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();
const connectToDatabase = require('../models/db');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../logger');

const JWT_SECRET = process.env.JWT_SECRET || 'giftlink-secret-key';

// Register a new user
router.post('/register', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const { firstName, lastName, email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const existingUser = await collection.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcryptjs.hash(password, 10);

        const result = await collection.insertOne({
            firstName,
            lastName,
            email,
            password: hashedPassword
        });

        const token = jwt.sign(
            { userId: result.insertedId.toString(), email },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(201).json({
            message: 'Registration successful',
            token
        });

    } catch (error) {
        next(error);
    }
});

// Login an existing user
router.post('/login', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const theUser = await collection.findOne({
            email: req.body.email
        });

        if (theUser) {
            const result = await bcryptjs.compare(
                req.body.password,
                theUser.password
            );

            if (!result) {
                logger.error('Passwords do not match');
                return res.status(404).json({
                    error: 'Wrong password'
                });
            }

            const userName = theUser.firstName;
            const userEmail = theUser.email;

            const payload = {
                user: {
                    id: theUser._id.toString()
                }
            };

            const authtoken = jwt.sign(
                payload,
                JWT_SECRET,
                { expiresIn: '1d' }
            );

            return res.json({
                authtoken,
                userName,
                userEmail
            });

        } else {
            logger.error('User not found');
            return res.status(404).json({
                error: 'User not found'
            });
        }

    } catch (e) {
        logger.error(e);
        return res.status(500).send('Internal server error');
    }
});


// Update user profile
router.put('/update', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Authorization token required' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const userId = decoded.user?.id || decoded.userId;

        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({ message: 'Invalid user token' });
        }

        const db = await connectToDatabase();
        const collection = db.collection('users');

        const updates = {};

        if (typeof req.body.name === 'string' && req.body.name.trim()) {
            updates.firstName = req.body.name.trim();
        }

        if (typeof req.body.email === 'string' && req.body.email.trim()) {
            updates.email = req.body.email.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: 'No profile details provided' });
        }

        await collection.updateOne(
            { _id: new ObjectId(userId) },
            { $set: updates }
        );

        const updatedUser = await collection.findOne(
            { _id: new ObjectId(userId) },
            { projection: { password: 0 } }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.json({
            message: 'Profile updated successfully',
            name: updatedUser.firstName || '',
            email: updatedUser.email || ''
        });

    } catch (error) {
        logger.error(error);
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
});

module.exports = router;
