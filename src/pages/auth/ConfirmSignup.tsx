
import React from "react";
import ConfirmSignup from "@/components/auth/ConfirmSignup";

export default function ConfirmSignupPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <ConfirmSignup />
      </div>
    </div>
  );
}
