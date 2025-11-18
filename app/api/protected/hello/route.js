import { NextResponse } from "next/server";

export async function GET(req) {
  // ถ้า middleware แนบ header x-user-id ก็จะมี
  const userId = req.headers.get("x-user-id");
  const userEmail = req.headers.get("x-user-email");

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ message: `Hello ${userEmail}`, userId });
}
