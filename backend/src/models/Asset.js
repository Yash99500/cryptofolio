
import mongoose from "mongoose";

const assetSchema = new mongoose.Schema(
    {
        symbol: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        providerId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        imageUrl: {
            type: String,
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Symbol is not necessarily unique.
assetSchema.index({ symbol: 1 });

const Asset = mongoose.model("Asset", assetSchema);

export default Asset;
