
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Order from "../../../../models/Order";
import Product from "../../../../models/Product";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export async function POST(req) {
    let session;

    try {
        await dbConnect();

        const { token, orderId } = await req.json();

        if (!token || !orderId) {
            return NextResponse.json(
                { message: "Token and order ID required", success: false },
                { status: 400 }
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user || user.role !== "buyer") {
            return NextResponse.json(
                { message: "Only buyers can cancel orders", success: false },
                { status: 403 }
            );
        }

        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            const order = await Order.findOne({
                _id: orderId,
                user: user._id
            }).session(session);

            if (!order) {
                throw new Error("Order not found");
            }

            if (order.status !== "pending") {
                throw new Error("Only pending orders can be cancelled");
            }

            for (const item of order.products) {
                const product = await Product.findByIdAndUpdate(
                    item.product,
                    { $inc: { stock: item.quantity } },
                    { new: true, session }
                );

                if (!product) {
                    throw new Error("A product in this order was not found");
                }
            }

            order.status = "cancelled";
            await order.save({ session });
        });

        return NextResponse.json({
            message: "Order cancelled successfully",
            success: true
        });

    } catch (error) {
        return NextResponse.json(
            { message: error.message || "Failed to cancel order", success: false },
            {
                status:
                    error.name === "JsonWebTokenError" ||
                    error.name === "TokenExpiredError" ? 401 : 400
            }
        );
    } finally {
        if (session) {
            await session.endSession();
        }
    }
}
