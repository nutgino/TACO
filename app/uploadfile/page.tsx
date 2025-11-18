"use client";

import { useState, DragEvent } from "react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile);
    } else {
      alert("กรุณาอัปโหลดเฉพาะไฟล์ PDF เท่านั้น");
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const uploadFile = async () => {
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/uploadfile", {
      method: "POST",
      body: formData,
    });

    setUploading(false);

    if (res.ok) {
      alert("อัปโหลดสำเร็จ!");
    } else {
      alert("อัปโหลดล้มเหลว");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-12">

      <div className="bg-white shadow-lg rounded-2xl p-10 w-full max-w-xl text-center">

        <h1 className="text-3xl font-bold mb-5">อัปโหลดไฟล์ PDF</h1>

        <div
          onDrop={handleDrop}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          className={`border-2 border-dashed rounded-xl p-10 transition cursor-pointer
            ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"}
          `}
        >
          {!file ? (
            <p className="text-gray-500">ลากไฟล์ PDF มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์</p>
          ) : (
            <div className="text-center">
              <p className="font-semibold">{file.name}</p>
              <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          )}

          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            id="pdfInput"
            onChange={(e) => e.target.files && setFile(e.target.files[0])}
          />

        </div>

        <button
          onClick={uploadFile}
          disabled={!file || uploading}
          className="mt-8 bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {uploading ? "กำลังอัปโหลด..." : "อัปโหลดไฟล์"}
        </button>
      </div>
    </div>
  );
}
