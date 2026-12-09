
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Cart from "../../../../models/Cart";
import Product from "../../../../models/Product";
import jwt from "jsonwebtoken";

export async function PUT(req) {
    try {
        await dbConnect();

        const { token, productId, quantity } = await req.json();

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

        if (!Number.isInteger(quantity) || quantity < 1) {
            return NextResponse.json(
                { message: "Invalid quantity", success: false },
                { status: 400 }
            );
        }

        const product = await Product.findById(productId);

        if (!product) {
            return NextResponse.json(
                { message: "Product not found", success: false },
                { status: 404 }
            );
        }

        if (!product.isAvailable || product.stock <= 0) {
            return NextResponse.json(
                { message: "Product is not available", success: false },
                { status: 400 }
            );
        }

        if (quantity > product.stock) {
            return NextResponse.json(
                { message: "Requested quantity exceeds available stock", success: false },
                { status: 400 }
            );
        }

        const cart = await Cart.findOne({ user: user._id });

        if (!cart) {
            return NextResponse.json(
                { message: "Cart not found", success: false },
                { status: 404 }
            );
        }

        const existingProduct = cart.products.find(
            (item) => item.product.toString() === productId
        );

        if (!existingProduct) {
            return NextResponse.json(
                { message: "Product not found in cart", success: false },
                { status: 404 }
            );
        }

        existingProduct.quantity = quantity;

        await cart.save();

        return NextResponse.json({
            message: "Cart quantity updated successfully",
            success: true,
            cart
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to update cart", success: false },
            { status: 500 }
        );
    }
}
