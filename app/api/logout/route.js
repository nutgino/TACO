import { NextResponse } from "next/server";
import { serialize } from "cookie";

export async function POST() {
  const deleteCookie = serialize("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0), // ปลอดภัยสุด
  });

  const res = NextResponse.json({ message: "Logged out" });

  res.headers.set("Set-Cookie", deleteCookie);

  return res;
}
