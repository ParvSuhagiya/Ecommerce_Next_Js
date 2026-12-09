
import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import Product from "../../../models/Product";
import jwt from "jsonwebtoken";

export async function GET(req) {
    try {
        await dbConnect();

        const token = req.headers.get("authorization")?.split(" ")[1];

        if (!token) {
            return NextResponse.json(
                { message: "Token required" },
                { status: 401 }
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const products = await Product.find();

        return NextResponse.json({
            message: "Products fetched successfully",
            decoded,
            products
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Invalid token or failed to fetch products" },
            { status: 401 }
        );
    }
}
