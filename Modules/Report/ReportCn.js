import { catchAsync } from "vanta-api";
import Order from "../Order/OrderMd.js";

export const mostBoughtPrice = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 100 } = req.query;
    const skip = (page - 1) * limit;
    const order = await Order.aggregation([
        {
            $match: { status: "success" },
        }, {
            $group: {
                _id: "$userId",
                totalPricePerUser: { $sum: "$totalPriceAfterDiscount" },
            },
        },
        { $sort: { totalPricePerUser: -1 } },
        { $skip: skip },
        { $lomit: limit },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: "$user" }
    ])
    return res.status(200).json({
        data: order
    })
})

export const mostBoughtCount = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 100 } = req.query;
    const skip = (page - 1) * limit;
    const order = await Order.aggregation([
        {
            $match: { status: "success" },
        }, {
            $group: {
                _id: "$userId",
                boughtCount: { $sum: 1 }
            },
        },
        { $sort: { boughtCount: -1 } },
        { $skip: skip },
        { $lomit: limit },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: "$user" }
    ])
    return res.status(200).json({
        data: order
    })
})