
import mongoose from "mongoose";
import User from "../models/User.js";

const devAuth = async (req, res, next) => {
    try {
        // Never use this middleware in production.
        if (process.env.NODE_ENV !== "development") {
            return res.status(403).json({
                success: false,
                message: "Development authentication disabled"
            });
        }

        const userId = req.headers["x-user-id"];

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(401).json({
                success: false,
                message: "Valid user ID required"
            });
        }

        const user = await User.findById(userId).select("_id");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        next(error);
    }
};

export default devAuth;
