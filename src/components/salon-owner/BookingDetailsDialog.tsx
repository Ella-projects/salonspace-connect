
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, User, MapPin, Banknote, Check, X } from "lucide-react";

interface BookingDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: {
    id: string;
    name: string;
    space: string;
    time: string;
    status: "Confirmed" | "Pending" | "Cancelled";
    date: string;
    duration: string;
    price: string;
    email?: string;
    phone?: string;
  } | null;
}

export default function BookingDetailsDialog({
  open,
  onOpenChange,
  booking,
}: BookingDetailsDialogProps) {
  if (!booking) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Booking Details</DialogTitle>
          <DialogDescription>
            Details for the booking with {booking.name}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-start space-x-3">
            <User className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">{booking.name}</p>
              {booking.email && <p className="text-sm text-muted-foreground">{booking.email}</p>}
              {booking.phone && <p className="text-sm text-muted-foreground">{booking.phone}</p>}
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Space</p>
              <p className="text-sm text-muted-foreground">{booking.space}</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Date & Time</p>
              <p className="text-sm text-muted-foreground">{booking.date || booking.time}</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Duration</p>
              <p className="text-sm text-muted-foreground">{booking.duration}</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Banknote className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Price</p>
              <p className="text-sm text-muted-foreground">{booking.price}</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            {booking.status === "Confirmed" ? (
              <Check className="h-5 w-5 text-green-500 mt-0.5" />
            ) : booking.status === "Cancelled" ? (
              <X className="h-5 w-5 text-red-500 mt-0.5" />
            ) : (
              <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
            )}
            <div>
              <p className="font-medium">Status</p>
              <p className={`text-sm ${
                booking.status === "Confirmed" ? "text-green-600 dark:text-green-400" : 
                booking.status === "Cancelled" ? "text-red-600 dark:text-red-400" :
                "text-amber-600 dark:text-amber-400"
              }`}>
                {booking.status}
              </p>
            </div>
          </div>
        </div>
        <DialogFooter className="flex sm:justify-between">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
          <div className="flex gap-2">
            {booking.status === "Pending" && (
              <>
                <Button variant="outline" className="border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-900/20">
                  <Check className="mr-2 h-4 w-4" />
                  Approve
                </Button>
                <Button variant="outline" className="border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20">
                  <X className="mr-2 h-4 w-4" />
                  Decline
                </Button>
              </>
            )}
            {booking.status === "Confirmed" && (
              <Button variant="outline" className="border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20">
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
