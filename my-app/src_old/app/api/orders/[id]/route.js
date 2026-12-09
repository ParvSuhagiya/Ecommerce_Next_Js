
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import Order from "../../../../models/Order";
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
        const user = await User.findById(decoded.id);

        if (!user || user.role !== "buyer") {
            return NextResponse.json(
                { message: "Only buyers can access their orders", success: false },
                { status: 403 }
            );
        }

        const { id } = await params;

        const order = await Order.findOne({
            _id: id,
            user: user._id
        }).populate("products.product");

        if (!order) {
            return NextResponse.json(
                { message: "Order not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Order fetched successfully",
            success: true,
            order
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch order", success: false },
            { status: 401 }
        );
    }
}
