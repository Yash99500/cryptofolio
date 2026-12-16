
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        portfolioId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Portfolio",
            required: true
        },

        assetId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Asset",
            required: true
        },

        type: {
            type: String,
            enum: ["BUY", "SELL"],
            required: true
        },

        quantity: {
            type: mongoose.Schema.Types.Decimal128,
            required: true
        },

        pricePerUnit: {
            type: mongoose.Schema.Types.Decimal128,
            required: true
        },

        totalAmount: {
            type: mongoose.Schema.Types.Decimal128,
            required: true
        },

        fee: {
            type: mongoose.Schema.Types.Decimal128,
            default: "0"
        },

        idempotencyKey: {
            type: String,
            required: true
        },

        occurredAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Retrieve a portfolio's transaction history.
transactionSchema.index({
    portfolioId: 1,
    createdAt: -1
});

// Prevent duplicate transaction submissions.
transactionSchema.index(
    { portfolioId: 1, idempotencyKey: 1 },
    { unique: true }
);

const Transaction = mongoose.model(
    "Transaction",
    transactionSchema
);

export default Transaction;
