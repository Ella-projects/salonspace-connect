
import React from "react";
import SignUpForm from "@/components/auth/SignUpForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <SignUpForm />
      </div>
    </div>
  );
}
