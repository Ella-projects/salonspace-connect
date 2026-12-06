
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
import BookedDocuments from "@/components/BookedDocuments";
import { Calendar, Clock, User, MapPin, Banknote, Check } from "lucide-react";

interface BookingDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: {
    id: string;
    hairdresserId?: string;
    name: string;
    space: string;
    time: string;
    status: string;
    date: string;
    duration: string;
    price: string;
    email?: string;
    phone?: string;
  } | null;
  action?: React.ReactNode;
}

export default function BookingDetailsDialog({
  open,
  onOpenChange,
  booking,
  action,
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
              <p className="font-medium">Dates</p>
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
            <Check className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Status</p>
              <p className="text-sm capitalize text-muted-foreground">{booking.status}</p>
            </div>
          </div>
          {booking.hairdresserId && (
            <BookedDocuments
              source="hairdresser"
              ownerId={booking.hairdresserId}
              heading="Insurance and qualifications"
            />
          )}
        </div>
        <DialogFooter className="flex sm:justify-between">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
          {action}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
