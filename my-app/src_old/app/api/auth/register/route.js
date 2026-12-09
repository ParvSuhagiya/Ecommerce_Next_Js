
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import User from "../../../../models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        await dbConnect();

        const { username, email, password, role } = await req.json();

        // Check required fields
        if (!username || !email || !password) {
            return NextResponse.json({
                message: "All fields are required",
                success: false
            }, { status: 400 });
        }

        if (role && !["buyer", "seller"].includes(role)) {
            return NextResponse.json({
                message: "Invalid role",
                success: false
            }, { status: 400 });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return NextResponse.json({
                message: "User already exists",
                success: false
            }, { status: 409 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            role: role || "buyer"
        });

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return NextResponse.json({
            message: "Account created successfully",
            success: true,
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        }, { status: 201 });

    } catch (error) {
        return NextResponse.json({
            message: "Registration failed",
            success: false
        }, { status: 500 });
    }
}
