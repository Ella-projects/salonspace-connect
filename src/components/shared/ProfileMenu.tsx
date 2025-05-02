
import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Settings, UserRound, LayoutDashboard } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileMenuProps {
  fullName?: string;
  handleSignOut: () => Promise<void>;
  showEditProfile?: boolean;
  variant?: "default" | "outline";
  size?: "default" | "sm";
}

export default function ProfileMenu({
  fullName,
  handleSignOut,
  showEditProfile = false,
  variant = "outline",
  size = "sm"
}: ProfileMenuProps) {
  const navigate = useNavigate();
  const { profile } = useAuth();
  
  // Function to get user initials for avatar
  const getInitials = () => {
    if (fullName) {
      return fullName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    
    // Default based on role
    if (profile?.role === "salon_owner") return "SO";
    if (profile?.role === "hairdresser") return "HD";
    return "U"; 
  };

  const handleEditProfile = () => {
    if (profile?.role === "hairdresser") {
      navigate("/hairdresser/edit-profile");
    }
    // Add other role-based profile edit routes as needed
  };

  const handleDashboardClick = () => {
    if (profile?.role === "salon_owner") {
      navigate("/salon-owner-dashboard");
    } else if (profile?.role === "hairdresser") {
      navigate("/hairdresser-dashboard");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-xs bg-accent text-white">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          <span>{fullName || (profile?.role === "salon_owner" ? "Salon Owner" : "Hairdresser")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={handleDashboardClick}>
          <LayoutDashboard className="mr-2 h-4 w-4" />
          Dashboard
        </DropdownMenuItem>
        {showEditProfile && (
          <>
            <DropdownMenuItem onClick={handleEditProfile}>
              <UserRound className="mr-2 h-4 w-4" />
              Edit Profile
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleSignOut()}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
