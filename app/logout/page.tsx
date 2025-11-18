"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    async function logout() {
      try {
        await fetch("/api/logout", {
          method: "POST",
          credentials: "include",
        });

        router.replace("/login"); // ใช้ replace กันกด Back กลับไม่ได้
      } catch (err) {
        console.error("Logout failed:", err);
        router.replace("/login");
      }
    }

    logout();
  }, [router]);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh"
    }}>
      <h2>กำลังออกจากระบบ...</h2>
    </div>
  );
}
