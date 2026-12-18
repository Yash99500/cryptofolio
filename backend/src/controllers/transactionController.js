
import createTransaction from "../services/transactionService.js";
import { getTransactionHistory } from "../services/transactionService.js";
export const getTransactions = async (req, res, next) => {
    try {
        const result = await getTransactionHistory({
            portfolioId: req.params.portfolioId,
            userId: req.user._id,
            page: req.query.page || 1,
            limit: req.query.limit || 20,
            sort: req.query.sort || "desc"
        });

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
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
