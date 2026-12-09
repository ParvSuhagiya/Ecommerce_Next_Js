
import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import User from "../../../../../models/User";
import Product from "../../../../../models/Product";
import jwt from "jsonwebtoken";

export async function PUT(req, { params }) {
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
                { message: "Only admin can edit products", success: false },
                { status: 403 }
            );
        }

        const { id } = await params;
        const data = await req.json();

        const product = await Product.findByIdAndUpdate(
            id,
            {
                name: data.name,
                description: data.description,
                price: data.price,
                category: data.category,
                image: data.image,
                stock: data.stock,
                isAvailable: data.isAvailable
            },
            { new: true, runValidators: true }
        );

        if (!product) {
            return NextResponse.json(
                { message: "Product not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Product updated successfully",
            success: true,
            product
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to update product", success: false },
            { status: 500 }
        );
    }
}

export async function DELETE(req, { params }) {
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
                { message: "Only admin can delete products", success: false },
                { status: 403 }
            );
        }

        const { id } = await params;

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return NextResponse.json(
                { message: "Product not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Product deleted successfully",
            success: true
        });

    } catch (error) {
        return NextResponse.json(
            { message: "Failed to delete product", success: false },
            { status: 500 }
        );
    }
}
