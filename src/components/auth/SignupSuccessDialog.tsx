
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

interface SignupSuccessDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SignupSuccessDialog({ isOpen, onClose }: SignupSuccessDialogProps) {
  const navigate = useNavigate();

  const handleLogin = () => {
    onClose();
    navigate("/auth/login");
  };

  const handleCheckEmail = () => {
    onClose();
    navigate("/auth/confirm-signup");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <DialogTitle className="text-xl">Account Created Successfully!</DialogTitle>
          <DialogDescription>
            Your account has been created. Please check your email to verify your account.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-center sm:space-x-2">
          <Button className="w-full sm:w-auto" onClick={handleCheckEmail}>
            Check Email Instructions
          </Button>
          <Button variant="outline" className="w-full sm:w-auto" onClick={handleLogin}>
            Go to Login
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
