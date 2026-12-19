
import mongoose from "mongoose";
import Decimal from "decimal.js";

import Portfolio from "../models/Portfolio.js";
import Asset from "../models/Asset.js";
import Holding from "../models/Holding.js";
import Transaction from "../models/Transaction.js";

const toDecimal128 = (value) => {
    return mongoose.Types.Decimal128.fromString(
        value.toString()
    );
};

export const getTransactionAnalytics = async ({
    portfolioId,
    userId
}) => {
    if (!mongoose.isValidObjectId(portfolioId)) {
        const error = new Error("Invalid portfolio ID");
        error.statusCode = 400;
        throw error;
    }

    const portfolio = await Portfolio.findOne({
        _id: portfolioId,
        userId
    }).select("_id").lean();

    if (!portfolio) {
        const error = new Error("Portfolio not found");
        error.statusCode = 404;
        throw error;
    }

    const result = await Transaction.aggregate([
        {
            $match: {
                portfolioId: new mongoose.Types.ObjectId(portfolioId)
            }
        },
        {
            $group: {
                _id: null,
                totalTransactions: { $sum: 1 },
                totalBuyValue: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "BUY"] },
                            "$totalAmount",
                            mongoose.Types.Decimal128.fromString("0")
                        ]
                    }
                },
                totalSellValue: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "SELL"] },
                            "$totalAmount",
                            mongoose.Types.Decimal128.fromString("0")
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id: 0,
                totalTransactions: 1,
                totalBuyValue: 1,
                totalSellValue: 1
            }
        }
    ]);

    const analytics = result[0] || {
        totalTransactions: 0,
        totalBuyValue: mongoose.Types.Decimal128.fromString("0"),
        totalSellValue: mongoose.Types.Decimal128.fromString("0")
    };

    return analytics;
};

export const getTransactionHistory = async ({
    portfolioId,
    userId,
    page = 1,
    limit = 20,
    sort = "desc"
}) => {
    // 1. Validate pagination
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
        !Number.isInteger(parsedPage) ||
        !Number.isInteger(parsedLimit) ||
        parsedPage < 1 ||
        parsedLimit < 1 ||
        parsedLimit > 100
    ) {
        throw new Error("Invalid pagination parameters");
    }

    if (!["asc", "desc"].includes(sort)) {
        throw new Error("Invalid sort order");
    }

    // 2. Verify portfolio ownership
    const portfolio = await Portfolio.findOne({
        _id: portfolioId,
        userId
    });

    if (!portfolio) {
        throw new Error("Portfolio not found");
    }

    // 3. Calculate pagination
    const skip = (parsedPage - 1) * parsedLimit;

    const sortOrder = sort === "asc" ? 1 : -1;

    // 4. Fetch transactions and total count
    const [transactions, total] = await Promise.all([
        Transaction.find({ portfolioId })
            .populate("assetId", "name symbol imageUrl")
            .sort({ occurredAt: sortOrder, _id: sortOrder })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),

        Transaction.countDocuments({ portfolioId })
    ]);

    // 5. Return paginated result
    return {
        transactions,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit)
        }
    };
};

export const createTransaction = async ({
    userId,
    portfolioId,
    assetId,
    type,
    quantity,
    pricePerUnit,
    fee = "0",
    idempotencyKey
}) => {

    // 1. Validate numeric inputs.
    const qty = new Decimal(quantity);
    const price = new Decimal(pricePerUnit);
    const transactionFee = new Decimal(fee);

    if (
        !qty.isFinite() ||
        !price.isFinite() ||
        !transactionFee.isFinite() ||
        !qty.gt(0) ||
        !price.gt(0) ||
        transactionFee.lt(0)
    ) {
        throw new Error("Invalid transaction values");
    }

    if (!["BUY", "SELL"].includes(type)) {
        throw new Error("Invalid transaction type");
    }

    if (!idempotencyKey) {
        throw new Error("Idempotency key is required");
    }

    // 2. Verify portfolio ownership.
    const portfolio = await Portfolio.findOne({
        _id: portfolioId,
        userId
    });

    if (!portfolio) {
       const error = new Error("Portfolio not found");
    error.statusCode = 404;
    throw error;
    }

    // 3. Verify asset.
    const asset = await Asset.findById(assetId);

    if (!asset || !asset.isActive) {
        throw new Error("Asset not found or inactive");
    }

    const session = await mongoose.startSession();

    try {
        let result;

        await session.withTransaction(async () => {

            // 4. Check whether this request was already processed.
            const existingTransaction = await Transaction.findOne({
                portfolioId,
                idempotencyKey
            }).session(session);

            if (existingTransaction) {
                result = existingTransaction;
                return;
            }

            // 5. Find the current holding.
            let holding = await Holding.findOne({
                portfolioId,
                assetId
            }).session(session);

            const oldQuantity = holding
                ? new Decimal(holding.quantity.toString())
                : new Decimal(0);

            const oldAveragePrice = holding
                ? new Decimal(holding.averageBuyPrice.toString())
                : new Decimal(0);

            let newQuantity;

            if (type === "BUY") {

                // Weighted average purchase price.
                newQuantity = oldQuantity.plus(qty);

                const newAveragePrice = oldQuantity
                    .mul(oldAveragePrice)
                    .plus(qty.mul(price))
                    .div(newQuantity);

                if (!holding) {
                    holding = new Holding({
                        portfolioId,
                        assetId,
                        quantity: toDecimal128(newQuantity),
                        averageBuyPrice: toDecimal128(newAveragePrice)
                    });
                } else {
                    holding.quantity = toDecimal128(newQuantity);
                    holding.averageBuyPrice =
                        toDecimal128(newAveragePrice);
                }

                await holding.save({ session });

            } else {

                // SELL: prevent selling more than owned.
                if (qty.gt(oldQuantity)) {
                    throw new Error("Insufficient asset quantity");
                }

                newQuantity = oldQuantity.minus(qty);

                if (newQuantity.isZero()) {
                    await Holding.deleteOne(
                        { _id: holding._id },
                        { session }
                    );
                } else {
                    holding.quantity = toDecimal128(newQuantity);

                    // Average cost stays unchanged after a sale
                    // under the weighted-average cost method.
                    await holding.save({ session });
                }
            }

            // 6. Insert transaction record.
            const totalAmount = qty.mul(price);

            const transaction = new Transaction({
                portfolioId,
                assetId,
                type,
                quantity: toDecimal128(qty),
                pricePerUnit: toDecimal128(price),
                totalAmount: toDecimal128(totalAmount),
                fee: toDecimal128(transactionFee),
                idempotencyKey
            });

            await transaction.save({ session });

            result = transaction;
        });

        return result;

    } catch (error) {

        // A concurrent duplicate request may hit the unique index.
        if (error.code === 11000) {
            const existing = await Transaction.findOne({
                portfolioId,
                idempotencyKey
            });

            if (existing) return existing;
        }

        throw error;

    } finally {
        await session.endSession();
    }
};

