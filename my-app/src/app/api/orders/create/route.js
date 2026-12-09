
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order from "@/models/Order";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export async function POST(req) {
    let session;

    try {
        await dbConnect();

        session = await mongoose.startSession();

        const { token, shippingAddress, paymentMethod } = await req.json();

        if (!token) {
            return NextResponse.json(
                { message: "Token required", success: false },
                { status: 401 }
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user || user.role !== "buyer" || decoded.role !== "buyer") {
            return NextResponse.json(
                { message: "Only buyers can place orders", success: false },
                { status: 403 }
            );
        }

        if (!shippingAddress) {
            return NextResponse.json(
                { message: "Shipping address required", success: false },
                { status: 400 }
            );
        }

        let createdOrder;

        await session.withTransaction(async () => {
            //Transaction numbers are only allowed on a replica set member or mongos

            const cart = await Cart.findOne({ user: user._id })
                .session(session);

            if (!cart || cart.products.length === 0) {
                throw new Error("Cart is empty");
            }

            let totalAmount = 0;
            const orderProducts = [];

            for (const item of cart.products) {

                const product = await Product.findById(item.product)
                    .session(session);

                if (!product) {
                    throw new Error("Product not found");
                }

                if (!product.isAvailable) {
                    throw new Error(`${product.name} is not available`);
                }

                if (product.stock < item.quantity || item.quantity <= 0) {
                    throw new Error(
                        `Insufficient stock for ${product.name}`
                    );
                }

                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product._id,
                        isAvailable: true,
                        stock: { $gte: item.quantity }
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedProduct) {
                    throw new Error(
                        `Product ${product.name} is no longer available`
                    );
                }

                totalAmount += product.price * item.quantity;

                orderProducts.push({
                    product: product._id,
                    quantity: item.quantity,
                    price: product.price
                });
            }

            const order = await Order.create(
                [{
                    user: user._id,
                    products: orderProducts,
                    totalAmount,
                    shippingAddress,
                    paymentMethod: paymentMethod || "COD",
                    status: "pending",
                    paymentStatus: "pending"
                }],
                { session }
            );

            createdOrder = order[0];

            cart.products = [];
            await cart.save({ session });
        });

        return NextResponse.json({
            message: "Order placed successfully",
            success: true,
            order: createdOrder
        }, { status: 201 });

    } catch (error) {
        return NextResponse.json(
            {
                message: error.message || "Failed to place order",
                success: false
            },
            { status: 400 }
        );

    } finally {
        if (session) {
            await session.endSession();
        }
    }
}
