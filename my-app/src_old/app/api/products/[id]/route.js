
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import Product from "../../../../models/Product";
import jwt from "jsonwebtoken";

export async function GET(req, { params }) {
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

        const { id } = await params;

        const product = await Product.findById(id);

        if (!product) {
            return NextResponse.json(
                { message: "Product not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Product fetched successfully",
            success: true,
            decoded,
            product
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch product", success: false },
            { status: 401 }
        );
    }
}
