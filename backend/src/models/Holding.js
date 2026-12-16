
import mongoose from "mongoose";

const holdingSchema = new mongoose.Schema(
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

        quantity: {
            type: mongoose.Schema.Types.Decimal128,
            required: true
        },

        averageBuyPrice: {
            type: mongoose.Schema.Types.Decimal128,
            required: true
        }
    },
    {
        timestamps: true
    }
);

// One holding per asset in a portfolio.
holdingSchema.index(
    { portfolioId: 1, assetId: 1 },
    { unique: true }
);

const Holding = mongoose.model("Holding", holdingSchema);

export default Holding;
