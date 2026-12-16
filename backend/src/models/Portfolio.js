
import mongoose from "mongoose";

const portfolioSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        baseCurrency: {
            type: String,
            default: "USD",
            enum: ["USD", "INR", "EUR"]
        }
    },
    {
        timestamps: true
    }
);

// Index for finding portfolios belonging to a user
portfolioSchema.index({ userId: 1 });

const Portfolio = mongoose.model(
    "Portfolio",
    portfolioSchema
);

export default Portfolio;
