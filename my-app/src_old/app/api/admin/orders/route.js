
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Order from "../../../../models/Order";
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

        if (!user || user.role !== "admin") {
            return NextResponse.json(
                { message: "Only admin can access all orders", success: false },
                { status: 403 }
            );
        }

        const orders = await Order.find()
            .populate("user", "username email")
            .populate("products.product")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            message: "All orders fetched successfully",
            success: true,
            orders
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch orders", success: false },
            { status: 401 }
        );
    }
}
