
import React from "react";
import { format } from "date-fns";
import { X, MapPin, Calendar, PoundSterling, Users } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

interface SalonDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salon: {
    id: string;
    name: string;
    location: string;
    displayPrice: string;
    price: number;
    description: string;
    spaces: number;
    image?: string;
    photos?: { url: string }[];
    availabilityFrom?: string | null;
    availabilityTo?: string | null;
  } | null;
  onBookClick: (salon: any) => void;
}

export default function SalonDetailsDialog({
  open,
  onOpenChange,
  salon,
  onBookClick,
}: SalonDetailsDialogProps) {
  if (!salon) return null;

  const handleBookClick = () => {
    onOpenChange(false);
    onBookClick(salon);
  };

  // Format availability dates for display if they exist
  const availabilityFrom = salon.availabilityFrom ? new Date(salon.availabilityFrom) : null;
  const availabilityTo = salon.availabilityTo ? new Date(salon.availabilityTo) : null;
  
  const hasAvailability = availabilityFrom || availabilityTo;
  const formattedAvailability = hasAvailability
    ? `${availabilityFrom ? format(availabilityFrom, "MMM dd, yyyy") : "Open start"} ${availabilityTo ? `to ${format(availabilityTo, "MMM dd, yyyy")}` : "onwards"}`
    : "Not specified";

  // Determine if we have multiple photos to show
  const hasMultiplePhotos = salon.photos && salon.photos.length > 1;
  const photoUrls = salon.photos && salon.photos.length > 0 
    ? salon.photos.map(photo => photo.url) 
    : salon.image ? [salon.image] : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-0">
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-4 z-10"
          onClick={() => onOpenChange(false)}
        >
          <X className="h-4 w-4" />
        </Button>

        <div className="relative">
          {photoUrls.length > 0 ? (
            hasMultiplePhotos ? (
              <Carousel className="w-full">
                <CarouselContent>
                  {photoUrls.map((url, index) => (
                    <CarouselItem key={index} className="aspect-video">
                      <img
                        src={url}
                        alt={`${salon.name} - Image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-2" />
                <CarouselNext className="right-2" />
              </Carousel>
            ) : (
              <div className="aspect-video">
                <img
                  src={photoUrls[0]}
                  alt={salon.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )
          ) : (
            <div className="w-full aspect-video flex items-center justify-center bg-accent/5">
              <span className="text-muted-foreground">No image available</span>
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-semibold">{salon.name}</h2>
            <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
              {salon.displayPrice}
            </div>
          </div>

          <div className="flex items-center mt-2 text-muted-foreground">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{salon.location}</span>
          </div>

          <div className="flex items-center mt-2 gap-4">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1 text-muted-foreground" />
              <span className="text-sm">
                {salon.spaces} {salon.spaces === 1 ? "chair" : "chairs"}{" "}
                available
              </span>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
              <span className="text-sm">Availability: {formattedAvailability}</span>
            </div>
          </div>

          <Separator className="my-4" />

          <div>
            <h3 className="font-medium mb-2">Description</h3>
            <p className="text-muted-foreground text-sm whitespace-pre-line">
              {salon.description}
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Button onClick={handleBookClick}>
              <Calendar className="mr-2 h-4 w-4" />
              Book This Salon
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
