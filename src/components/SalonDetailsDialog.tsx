
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Star, Users, X } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import StartConversationButton from './StartConversationButton';

interface Salon {
  id: number | string;  // Updated to accept both number and string
  name: string;
  location: string;
  price: number;
  displayPrice: string;
  rating: number;
  image: string;
  description: string;
  spaces: number;
  owner_id?: string;
}

interface SalonDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salon: Salon | null;
  onBookClick: (salon: Salon) => void;
}

export default function SalonDetailsDialog({
  open,
  onOpenChange,
  salon,
  onBookClick
}: SalonDetailsDialogProps) {
  if (!salon) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <DialogHeader className="p-0">
          <div className="relative h-48 w-full">
            <img
              src={salon.image}
              alt={salon.name}
              className="w-full h-full object-cover"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2 bg-black/20 hover:bg-black/40 text-white"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <DialogTitle className="text-xl font-semibold mb-1">{salon.name}</DialogTitle>
              <div className="flex items-center text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 mr-1" />
                <span className="text-sm">{salon.location}</span>
              </div>
            </div>
            <Badge variant="secondary" className="text-lg font-semibold">
              {salon.displayPrice}
            </Badge>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center">
              <Star className="h-4 w-4 text-yellow-500 mr-1" />
              <span className="font-medium">{salon.rating}</span>
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 text-muted-foreground mr-1" />
              <span>{salon.spaces} spaces available</span>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="mb-6">
            <h3 className="font-medium mb-2">About this salon</h3>
            <p className="text-muted-foreground">{salon.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              className="flex-1" 
              onClick={() => onBookClick(salon)}
            >
              <Calendar className="mr-2 h-4 w-4" />
              Book Now
            </Button>
            
            {salon.owner_id && (
              <StartConversationButton
                salonId={salon.id.toString()}
                salonOwnerId={salon.owner_id}
                salonName={salon.name}
                variant="outline"
                className="flex-1"
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
