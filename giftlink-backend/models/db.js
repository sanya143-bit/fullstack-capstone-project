require('dotenv').config();

const MongoClient = require('mongodb').MongoClient;

const url = process.env.MONGO_URL;
const dbName = "giftdb";

async function connectToDatabase() {
    const client = new MongoClient(url);

    await client.connect();

    const db = client.db(dbName);

    return db;
}

module.exports = connectToDatabase;
