
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Product from "../../../../models/Product";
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

        const admin = await User.findById(decoded.id);

        if (!admin || admin.role !== "admin") {
            return NextResponse.json(
                { message: "Only admin can access all products", success: false },
                { status: 403 }
            );
        }

        const products = await Product.find()
            .populate("seller", "username email")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            message: "All products fetched successfully",
            success: true,
            products
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch products", success: false },
            { status: 401 }
        );
    }
}
