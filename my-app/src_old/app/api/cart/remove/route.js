
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Cart from "../../../../models/Cart";
import jwt from "jsonwebtoken";

export async function DELETE(req) {
    try {
        await dbConnect();

        const { token, productId } = await req.json();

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

        const cart = await Cart.findOne({ user: user._id });

        if (!cart) {
            return NextResponse.json(
                { message: "Cart not found", success: false },
                { status: 404 }
            );
        }

        cart.products = cart.products.filter(
            (item) => item.product.toString() !== productId
        );

        await cart.save();

        return NextResponse.json({
            message: "Product removed from cart",
            success: true,
            cart
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to remove product", success: false },
            { status: 401 }
        );
    }
}
