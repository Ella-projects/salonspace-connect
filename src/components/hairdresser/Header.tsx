
import React from "react";
import { Bell, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Scissors } from "lucide-react";

interface HeaderProps {
  handleSignOut: () => Promise<void>;
  fullName?: string;
}

export default function Header({ handleSignOut, fullName }: HeaderProps) {
  return (
    <div className="sticky top-0 z-30 w-full border-b backdrop-blur-sm bg-background/90">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="h-5 w-5 text-accent" />
            <span className="font-semibold text-lg">HairSpace</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="rounded-full relative hidden md:flex">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-accent"></span>
              <span className="sr-only">Notifications</span>
            </Button>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0 md:hidden">
                  <Settings className="h-4 w-4" />
                  <span className="sr-only">Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                  <SheetDescription>
                    Welcome, {fullName || "Hairdresser"}
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-6 space-y-1">
                  <Button variant="ghost" className="w-full justify-start">
                    <Bell className="mr-2 h-4 w-4" />
                    Notifications
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            
            <div className="hidden md:flex gap-2">
              <Button onClick={handleSignOut} variant="outline" size="sm">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
