const express = require('express');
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

module.exports = router;
