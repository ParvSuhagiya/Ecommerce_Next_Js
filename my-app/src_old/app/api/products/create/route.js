
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Product from "../../../../models/Product";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        await dbConnect();

        const { token, name, description, price, category, image, stock } =
            await req.json();

        if (!token) {
            return NextResponse.json(
                { message: "Token required" },
                { status: 401 }
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

        if (user.role !== "seller") {
            return NextResponse.json(
                { message: "Only sellers can add products" },
                { status: 403 }
            );
        }

        const product = await Product.create({
            name,
            description,
            price,
            category,
            image,
            stock,
            seller: user._id
        });

        return NextResponse.json({
            message: "Product created successfully",
            product
        }, { status: 201 });

        } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return NextResponse.json(
                { message: "Invalid or expired token", success: false },
                { status: 401 }
            );
        }

        return NextResponse.json(
            {
                message: error.message || "Failed to place order",
                success: false
            },
            { status: error.message === "Database connection failed" ? 500 : 400 }
        );

    } finally {
        if (session) {
            await session.endSession();
        }
    }
}
