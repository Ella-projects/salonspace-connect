
import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { X, MapPin, Calendar, PoundSterling, Users } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { amenityLabel } from "@/lib/amenities";
import { getSalonCredentials, getSalonReviews, kindLabels, SalonReview } from "@/lib/supabase";
import RatingStars from "@/components/RatingStars";
import { expiryText } from "@/components/DocumentList";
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
    amenities?: string[];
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
  const [credentials, setCredentials] = useState<{ kind: string; expires_on: string | null }[]>([]);
  const [reviews, setReviews] = useState<SalonReview[]>([]);
  const salonId = salon?.id;
  useEffect(() => {
    if (!open || !salonId) return;
    let stale = false;
    getSalonCredentials(salonId).then((found) => {
      if (!stale) setCredentials(found);
    });
    getSalonReviews(salonId).then((found) => {
      if (!stale) setReviews(found);
    });
    return () => {
      stale = true;
    };
  }, [open, salonId]);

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
            <h2 className="text-2xl font-medium">{salon.name}</h2>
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
                {salon.spaces} {salon.spaces === 1 ? "chair" : "chairs"}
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

          {salon.amenities && salon.amenities.length > 0 && (
            <div className="mt-4">
              <h3 className="font-medium mb-2">What's included</h3>
              <ul className="grid grid-cols-1 gap-1 text-sm text-muted-foreground sm:grid-cols-2">
                {salon.amenities.map((id) => (
                  <li key={id}>{amenityLabel(id)}</li>
                ))}
              </ul>
            </div>
          )}

          {credentials.length > 0 && (
            <div className="mt-4">
              <h3 className="font-medium mb-2">Documents from the salon</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {credentials.map(({ kind, expires_on }, index) => (
                  <li key={`${kind}-${index}`}>
                    {kindLabels[kind] ?? kind} · {expiryText(expires_on)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                Uploaded by the salon and not checked by Beauty Connect. You can open the files once you have booked.
              </p>
            </div>
          )}

          {reviews.length > 0 && (
            <div className="mt-4">
              <h3 className="font-medium mb-2">Reviews</h3>
              <ul className="space-y-3">
                {reviews.map((review, index) => (
                  <li key={index} className="text-sm">
                    <div className="flex items-center gap-2">
                      <RatingStars value={review.rating} />
                      <span className="text-muted-foreground">
                        {review.reviewer}, {format(new Date(review.created_at), "MMM yyyy")}
                      </span>
                    </div>
                    {review.comment && <p className="mt-1 whitespace-pre-line text-muted-foreground">{review.comment}</p>}
                    {review.owner_reply && (
                      <div className="mt-2 border-l-2 pl-3">
                        <p className="text-xs font-medium">Reply from the salon</p>
                        <p className="whitespace-pre-line text-muted-foreground">{review.owner_reply}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button onClick={handleBookClick}>
              <Calendar className="mr-2 h-4 w-4" />
              Book this salon
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
