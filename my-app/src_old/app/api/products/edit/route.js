
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Product from "../../../../models/Product";
import jwt from "jsonwebtoken";

export async function PUT(req) {
    try {
        await dbConnect();

        const {
            token,
            productId,
            name,
            description,
            price,
            category,
            image,
            stock,
            isAvailable
        } = await req.json();

        if (!token) {
            return NextResponse.json(
                { message: "Token required" },
                { status: 401 }
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user || user.role !== "seller") {
            return NextResponse.json(
                { message: "Only sellers can edit products" },
                { status: 403 }
            );
        }

        const product = await Product.findOneAndUpdate(
            { _id: productId, seller: user._id },
            {
                name,
                description,
                price,
                category,
                image,
                stock,
                isAvailable
            },
            { new: true, runValidators: true }
        );

        if (!product) {
            return NextResponse.json(
                { message: "Product not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to update product" },
            { status: 500 }
        );
    }
}
