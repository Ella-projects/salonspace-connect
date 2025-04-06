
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
import { Calendar, MapPin, Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface SalonDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salon: {
    id: number;
    name: string;
    location: string;
    price: string;
    rating: number;
    image: string;
    description: string;
    photos?: Array<{ id: string, url: string }>;
  } | null;
  onBookClick?: (salon: {id: number, name: string}) => void;
}

export default function SalonDetailsDialog({
  open,
  onOpenChange,
  salon,
  onBookClick,
}: SalonDetailsDialogProps) {
  if (!salon) return null;

  const handleBookNow = () => {
    if (onBookClick && salon) {
      onOpenChange(false); // Close the details dialog
      onBookClick({id: salon.id, name: salon.name}); // Open the booking modal
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{salon.name}</DialogTitle>
          <DialogDescription>
            Salon space details and booking information
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {/* Salon Images Carousel */}
          {salon.photos && salon.photos.length > 0 ? (
            <Carousel className="w-full">
              <CarouselContent>
                {salon.photos.map((photo, index) => (
                  <CarouselItem key={photo.id || index}>
                    <div className="aspect-video overflow-hidden bg-muted rounded-md">
                      <img 
                        src={photo.url} 
                        alt={`${salon.name} - Photo ${index + 1}`} 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="flex items-center justify-center py-2">
                <CarouselPrevious className="static translate-y-0 transform-none mx-2" />
                <CarouselNext className="static translate-y-0 transform-none mx-2" />
              </div>
            </Carousel>
          ) : (
            <div className="aspect-video overflow-hidden bg-muted rounded-md">
              <img src={salon.image} alt={salon.name} className="w-full h-full object-cover" />
            </div>
          )}
          
          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Location</p>
              <p className="text-sm text-muted-foreground">{salon.location}</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Star className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div>
              <p className="font-medium">Rating</p>
              <div className="flex items-center gap-1">
                <div className="flex">
                  {Array(5).fill(0).map((_, i) => (
                    <svg
                      key={i}
                      className={`h-4 w-4 ${i < Math.floor(salon.rating) ? "text-yellow-500" : "text-gray-300"}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-1 text-sm font-medium">{salon.rating}</span>
              </div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Price</p>
              <p className="text-sm text-muted-foreground">{salon.price}</p>
            </div>
          </div>
          
          <div>
            <p className="font-medium mb-1">Description</p>
            <p className="text-sm text-muted-foreground">{salon.description}</p>
          </div>
        </div>
        <DialogFooter className="flex sm:justify-between">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleBookNow}>
            Book Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
