import { NextResponse } from "next/server";
import { supabase } from "@/supabase";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const { email, username, password } = await req.json();

    if (!email || !username || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลให้ครบ" },
        { status: 400 }
      );
    }

    // 1) ตรวจสอบ email ซ้ำหรือไม่
    const { data: existingUser } = await supabase
      .from("Users")
      .select("*")
      .eq("email", email)
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: "Email นี้มีในระบบแล้ว" },
        { status: 400 }
      );
    }

    // 2) สร้าง Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3) บันทึกข้อมูลลง DB
    const { data, error } = await supabase
      .from("Users")
      .insert([
        {
          email,
          username,
          password: hashedPassword,
          role: "user",
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "สมัครสมาชิกไม่สำเร็จ" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "สมัครสมาชิกสำเร็จ", user: data },
      { status: 201 }
    );

  } catch (err) {
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดภายในระบบ" },
      { status: 500 }
    );
  }
}
