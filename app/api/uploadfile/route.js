import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import fetch from "node-fetch";
import FormData from "form-data";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { error: "ไม่พบไฟล์" },
        { status: 400 }
      );
    }

    // ดึงไฟล์ออกมาเป็น Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // ต้องใส่เหตุผลบันทึกไฟล์ (Optional)
    const uploadDir = path.join(process.cwd(), "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, file.name);
    await fs.writeFile(filePath, buffer);

    // สร้าง FormData ส่งไป n8n
    const fd = new FormData();
    fd.append("file", buffer, file.name);

    // เปลี่ยน URL ให้ตรงของคุณ
    const N8N_WEBHOOK_URL = "http://localhost:5678/webhook-test/dd7627b0-1928-4022-aaff-b8231f69fde2";

    const res = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      body: fd,
    });

    const result = await res.text(); // n8n ตอบอะไรมาจะมาที่นี่

    return NextResponse.json({
      message: "อัปโหลดสำเร็จ + ส่ง PDF ไปที่ n8n เรียบร้อย",
      n8nResponse: result,
    });

  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    return NextResponse.json(
      { error: "อัปโหลดล้มเหลว" },
      { status: 500 }
    );
  }
}
