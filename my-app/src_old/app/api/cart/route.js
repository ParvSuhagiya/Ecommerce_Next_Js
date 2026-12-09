
import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import User from "../../../models/User";
import Cart from "../../../models/Cart";
import jwt from "jsonwebtoken";

export async function GET(req) {
    try {
        await dbConnect();

        const token = req.headers.get("authorization")?.split(" ")[1];

        if (!token) {
            return NextResponse.json(
                { message: "Token required", success: false },
                { status: 401 }
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user || user.role !== "buyer") {
            return NextResponse.json(
                { message: "Only buyers can access cart", success: false },
                { status: 403 }
            );
        }

        const cart = await Cart.findOne({ user: user._id })
            .populate("products.product");

        if (!cart) {
            return NextResponse.json({
                message: "Cart is empty",
                success: true,
                cart: { products: [] }
            });
        }

        return NextResponse.json({
            message: "Cart fetched successfully",
            success: true,
            cart
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch cart", success: false },
            { status: 500 }
        );
    }
}
