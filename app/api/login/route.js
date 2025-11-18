import { NextResponse } from "next/server";
import { supabase } from "@/supabase";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";

export async function POST(req) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "กรุณากรอกอีเมลและรหัสผ่าน" },
                { status: 400 }
            );
        }

        // ดึง user จาก Supabase
        const { data: user, error: queryError } = await supabase
            .from("Users")
            .select("*")
            .eq("email", email)
            .single();

        if (queryError || !user) {
            return NextResponse.json(
                { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" },
                { status: 401 }
            );
        }

        // ตรวจสอบรหัสผ่าน
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return NextResponse.json(
                { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" },
                { status: 401 }
            );
        }

        // --- สร้าง JWT ด้วย jose (รองรับ Edge Runtime / Middleware) ---
        const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

        const token = await new SignJWT({
            id: user.id,
            email: user.email,
            username: user.username
        })
            .setProtectedHeader({ alg: "HS256" })
            .setExpirationTime(process.env.JWT_EXPIRES_IN || "7d")
            .sign(secretKey);

        // --- ส่ง Response + ตั้ง Cookie ---
        const response = NextResponse.json(
            {
                message: "เข้าสู่ระบบสำเร็จ",
                user: { id: user.id, email: user.email, username: user.username }
            },
            { status: 200 }
        );

        response.cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 // 7 วัน
        });

        return response;

    } catch (err) {
        console.error("Login error:", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        );
    }
}
