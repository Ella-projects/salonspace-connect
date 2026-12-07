
import React from "react";
import { Button } from "@/components/ui/button";
import { Menu, LogOut, Building, LayoutDashboard, Home } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import ProfileMenu from "@/components/shared/ProfileMenu";
import { Link, useNavigate } from "react-router-dom";

interface HeaderProps {
  handleSignOut: () => Promise<void>;
  fullName?: string;
}

export default function Header({ handleSignOut, fullName }: HeaderProps) {
  const navigate = useNavigate();
  
  return (
    <div className="sticky top-0 z-30 w-full border-b backdrop-blur-sm bg-background/90">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Building className="h-5 w-5 text-accent" />
            <span className="font-medium text-lg">Beauty Connect</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0 md:hidden">
                  <Menu className="h-4 w-4" />
                  <span className="sr-only">Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                  <SheetDescription>
                    {fullName || "Salon owner"}
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-6 space-y-1">
                  <Button variant="ghost" className="w-full justify-start" onClick={() => navigate("/")}>
                    <Home className="mr-2 h-4 w-4" />
                    Home
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" onClick={() => navigate("/salon-owner-dashboard")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start" 
                    onClick={handleSignOut}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            
            <Link to="/" className="hidden md:inline text-sm font-medium hover:text-accent transition-colors">
              Home
            </Link>

            <div className="hidden md:flex">
              <ProfileMenu 
                fullName={fullName} 
                handleSignOut={handleSignOut}
                showEditProfile={false} 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
