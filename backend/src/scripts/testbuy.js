
import dotenv from "dotenv";
import mongoose from "mongoose";
import { randomUUID } from "crypto";

import connectDB from "../config/db.js";
import User from "../models/User.js";
import Portfolio from "../models/Portfolio.js";
import Asset from "../models/Asset.js";

import createTransaction from "../services/transactionService.js";

dotenv.config();

const testBuy = async () => {
    try {
        // 1. Connect to MongoDB
        await connectDB();

        // 2. Find your registered user
        const user = await User.findOne({
            email: "your-email@example.com"
        });

        if (!user) {
            throw new Error("User not found");
        }

        // 3. Find the user's portfolio
        const portfolio = await Portfolio.findOne({
            userId: user._id
        });

        if (!portfolio) {
            throw new Error("Portfolio not found");
        }

        // 4. Find Bitcoin
        const asset = await Asset.findOne({
            providerId: "bitcoin"
        });

        if (!asset) {
            throw new Error("Bitcoin asset not found");
        }

        // 5. Execute BUY
        const transaction = await createTransaction({
            userId: user._id,
            portfolioId: portfolio._id,
            assetId: asset._id,

            type: "BUY",
            quantity: "0.01",
            pricePerUnit: "90000",
            fee: "0",

            idempotencyKey: randomUUID()
        });

        console.log("\nBUY SUCCESSFUL!");
        console.log("Transaction ID:", transaction._id);
        console.log("Type:", transaction.type);
        console.log("Quantity:", transaction.quantity.toString());
        console.log("Price:", transaction.pricePerUnit.toString());
        console.log("Total:", transaction.totalAmount.toString());

    } catch (error) {
        console.error("\nBUY FAILED:", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

testBuy();
