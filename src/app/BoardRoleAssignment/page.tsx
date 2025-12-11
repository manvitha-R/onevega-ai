"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RoleBoardAssignmentPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the actual page
    router.push("/RoleBoardAssignmentPage");
  }, [router]);

  return <div>Redirecting...</div>;
}