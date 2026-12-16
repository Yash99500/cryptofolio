
import createTransaction from "../services/transactionService.js";

export const buyAsset = async (req, res, next) => {
    try {
        const {
            portfolioId,
            assetId,
            quantity,
            pricePerUnit,
            fee
        } = req.body;

        const transaction = await createTransaction({
            userId: req.user._id,
            portfolioId,
            assetId,
            type: "BUY",
            quantity,
            pricePerUnit,
            fee: fee ?? "0",
            idempotencyKey: req.headers["idempotency-key"]
        });

        return res.status(201).json({
            success: true,
            message: "Asset purchased successfully",
            data: transaction
        });

    } catch (error) {
        next(error);
    }
};

export const sellAsset = async (req, res, next) => {
    try {
        const {
            portfolioId,
            assetId,
            quantity,
            pricePerUnit,
            fee
        } = req.body;

        const transaction = await createTransaction({
            userId: req.user._id,
            portfolioId,
            assetId,
            type: "SELL",
            quantity,
            pricePerUnit,
            fee: fee ?? "0",
            idempotencyKey: req.headers["idempotency-key"]
        });

        return res.status(201).json({
            success: true,
            message: "Asset sold successfully",
            data: transaction
        });

    } catch (error) {
        next(error);
    }
};
