import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Calendar, Filter, Eye } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import BookingModal from "@/components/BookingModal";
import SalonDetailsDialog from "@/components/SalonDetailsDialog";
import { useToast } from "@/hooks/use-toast";

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSalon, setSelectedSalon] = useState<{id: number, name: string, price?: number} | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [detailsSalon, setDetailsSalon] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Placeholder salon data for demo
  const salonSpaces = [
    {
      id: 1,
      name: "Elegance Salon & Spa",
      location: "Downtown, New York",
      price: 3500, // $35/day in cents
      displayPrice: "$35/day",
      rating: 4.8,
      image: "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space",
      description: "A luxurious salon space perfect for stylists looking for an upscale environment."
    },
    {
      id: 2,
      name: "Modern Cuts Studio",
      location: "Brooklyn, New York",
      price: 4000, // $40/day in cents
      displayPrice: "$40/day",
      rating: 4.6,
      image: "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space",
      description: "Contemporary space with state-of-the-art equipment in a bustling neighborhood."
    },
    {
      id: 3,
      name: "The Hair Loft",
      location: "Queens, New York",
      price: 3000, // $30/day in cents
      displayPrice: "$30/day",
      rating: 4.7,
      image: "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space",
      description: "Cozy and welcoming salon space with affordable rates and loyal clientele."
    },
    {
      id: 4,
      name: "Style Avenue",
      location: "Manhattan, New York",
      price: 4500, // $45/day in cents
      displayPrice: "$45/day",
      rating: 4.9,
      image: "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space",
      description: "Prime location in the heart of Manhattan, ideal for experienced stylists."
    },
  ];

  const handleBookClick = (salon: any) => {
    setSelectedSalon({
      id: salon.id,
      name: salon.name,
      price: salon.price
    });
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setSelectedSalon(null);
  };

  const handleViewDetails = (salon) => {
    setDetailsSalon(salon);
    setIsDetailsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <main className="flex-1">
        <div className="bg-accent/10 py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-6">Find Your Perfect Salon Space</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search by city, zip code, or salon name"
                  className="pl-10 pr-4 py-6 h-12 rounded-lg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button size="lg" className="shrink-0">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl py-8 px-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Available Spaces</h2>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {salonSpaces.map((salon) => (
              <Card key={salon.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video overflow-hidden bg-muted">
                  <img src={salon.image} alt={salon.name} className="w-full h-full object-cover" />
                </div>
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{salon.name}</h3>
                    <div className="bg-primary/10 text-primary px-2 py-1 rounded text-sm font-medium">
                      {salon.displayPrice}
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground mb-3">
                    <MapPin className="h-3.5 w-3.5 mr-1" />
                    {salon.location}
                  </div>
                  <Separator className="my-3" />
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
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

                  {/* Action buttons - View Details and Book */}
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleViewDetails(salon)}
                    >
                      <Eye className="mr-2 h-3.5 w-3.5" />
                      View Details
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleBookClick(salon)}
                    >
                      <Calendar className="mr-2 h-3.5 w-3.5" />
                      Book
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      
      {/* Booking Modal */}
      {selectedSalon && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={closeBookingModal}
          salonName={selectedSalon.name}
          salonId={selectedSalon.id}
          price={selectedSalon.price}
        />
      )}
      
      {/* Salon Details Dialog */}
      <SalonDetailsDialog 
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        salon={detailsSalon}
        onBookClick={handleBookClick}
      />
    </div>
  );
}
