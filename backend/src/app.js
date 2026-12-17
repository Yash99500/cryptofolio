
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import transactionRoutes from "./routes/transactionRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import portfolioRoutes from "./routes/portfolioRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";

const app = express();

// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Cryptofolio API"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running"
    });
});

// Transaction APIs
app.use("/api/v1/transactions", transactionRoutes);
//Authorization apis
app.use("/api/v1/auth", authRoutes);
// Central error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});
app.use("/api/v1/portfolios", portfolioRoutes);
app.use("/api/v1/assets", assetRoutes);

export default app;
