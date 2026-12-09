
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Cart from "../../../../models/Cart";
import Product from "../../../../models/Product";
import jwt from "jsonwebtoken";

export async function POST(req) {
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

        let cart = await Cart.findOne({ user: user._id });

        if (!cart) {
            cart = await Cart.create({
                user: user._id,
                products: [{ product: productId, quantity: 1 }]
            });
        } else {
            const existingProduct = cart.products.find(
                (item) => item.product.toString() === productId
            );

            if (existingProduct) {

                if (existingProduct.quantity >= product.stock) {
                    return NextResponse.json(
                        { message: "Maximum available stock reached", success: false },
                        { status: 400 }
                    );
                }

                existingProduct.quantity += 1;

            } else {
                cart.products.push({
                    product: productId,
                    quantity: 1
                });
            }

            await cart.save();
        }

        return NextResponse.json({
            message: "Product added to cart",
            success: true,
            cart
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to add product", success: false },
            { status: 500 }
        );
    }
}
