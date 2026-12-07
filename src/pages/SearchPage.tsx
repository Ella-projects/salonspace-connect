import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import BookingModal from "@/components/BookingModal";
import SalonDetailsDialog from "@/components/SalonDetailsDialog";
import { useToast } from "@/hooks/use-toast";
import { getAllSalons, getSalonRatings, Salon, SalonRating } from "@/lib/supabase";
import RatingStars from "@/components/RatingStars";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSalon, setSelectedSalon] = useState<{
    id: string, 
    name: string, 
    ownerId: string, 
    price?: number,
    weeklyRate?: number | null,
    hourlyRate?: number | null,
    openHour?: number | null,
    closeHour?: number | null,
    availabilityFrom?: string | null,
    availabilityTo?: string | null
  } | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [detailsSalon, setDetailsSalon] = useState<any>(null);
  const [salonSpaces, setSalonSpaces] = useState<Salon[]>([]);
  const [filteredSalons, setFilteredSalons] = useState<Salon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ratings, setRatings] = useState<Record<string, SalonRating>>({});
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    getSalonRatings().then(setRatings);
  }, []);

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        console.log("Fetching salons data...");
        const { data: salons, error } = await getAllSalons();
        
        if (error) {
          console.error("Error fetching salons:", error);
          toast({
            title: "Error loading salons",
            description: error.message || "Failed to load salon listings",
            variant: "destructive"
          });
          return;
        }
        
        if (salons) {
          console.log(`Successfully fetched ${salons.length} salons`);
          console.log("Salon data structure sample:", salons[0] ? JSON.stringify(salons[0], null, 2) : "No salons found");
          
          // Log photo data specifically for debugging
          console.log("Salon photos breakdown:", 
            salons.map(salon => ({
              id: salon.id,
              name: salon.name,
              photoCount: salon.photos?.length || 0,
              photoDetails: salon.photos ? salon.photos.map(p => ({
                id: p.id,
                url: p.url,
                valid: !!p.url && typeof p.url === 'string' && p.url.startsWith('http')
              })) : 'No photos'
            }))
          );
          
          setSalonSpaces(salons);
          setFilteredSalons(salons);
        }
      } catch (err) {
        console.error("Unexpected error fetching salons:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSalons();
  }, [toast]);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredSalons(salonSpaces);
    } else {
      const filtered = salonSpaces.filter(salon => 
        salon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        salon.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        salon.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredSalons(filtered);
    }
  }, [searchTerm, salonSpaces]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      // If search term is empty, show all salons
      setFilteredSalons(salonSpaces);
      return;
    }
    
    // Convert search term to lowercase for case-insensitive comparison
    const term = searchTerm.toLowerCase().trim();
    
    // Filter salons based on search term
    const filtered = salonSpaces.filter(salon => 
      salon.name.toLowerCase().includes(term) ||
      salon.city.toLowerCase().includes(term) ||
      salon.address.toLowerCase().includes(term)
    );
    
    setFilteredSalons(filtered);
    
    // Provide feedback if no results found
    if (filtered.length === 0) {
      toast({
        title: "No results found",
        description: `No salons match "${searchTerm}"`,
        variant: "default"
      });
    }
  };

  const handleBookClick = (salon: Salon) => {
    setSelectedSalon({
      id: salon.id,
      name: salon.name,
      ownerId: salon.owner_id,
      price: salon.daily_rate,
      weeklyRate: salon.weekly_rate,
      hourlyRate: salon.hourly_rate,
      openHour: salon.open_hour,
      closeHour: salon.close_hour,
      availabilityFrom: salon.availability_date_from,
      availabilityTo: salon.availability_date_to
    });
    setIsBookingModalOpen(true);
    
    console.log("Salon availability dates:", {
      from: salon.availability_date_from,
      to: salon.availability_date_to
    });
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setSelectedSalon(null);
  };

  const handleViewDetails = (salon: Salon) => {
    // Log salon photo data for debugging
    console.log("Viewing salon details:", {
      id: salon.id,
      name: salon.name,
      photosLength: salon.photos?.length || 0,
      photos: salon.photos || []
    });
    
    const formattedSalon = {
      id: salon.id,
      name: salon.name,
      location: `${salon.address}, ${salon.city}`,
      price: salon.daily_rate,
      displayPrice: `£${(salon.daily_rate / 100).toFixed(2)}/day${salon.weekly_rate ? `, £${(salon.weekly_rate / 100).toFixed(2)}/week` : ""}${salon.hourly_rate ? `, £${(salon.hourly_rate / 100).toFixed(2)}/hour` : ""}`,
      image: salon.photos?.length ? salon.photos[0].url : "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space",
      photos: salon.photos || [],
      description: salon.description || "No description available.",
      amenities: salon.amenities || [],
      spaces: salon.spaces,
      owner_id: salon.owner_id,
      availabilityFrom: salon.availability_date_from,
      availabilityTo: salon.availability_date_to
    };
    
    setDetailsSalon(formattedSalon);
    setIsDetailsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <main className="flex-1">
        <div className="border-b px-4 pt-24 pb-8">
          <div className="container mx-auto max-w-6xl">
            <h1 className="text-3xl font-display font-medium mb-6">Find a space</h1>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="City, address or salon name"
                  aria-label="Search by city, address or salon name"
                  className="pl-10 pr-4 py-6 h-12 rounded-lg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button size="lg" className="shrink-0 h-12 bg-accent hover:bg-accent/90" type="submit">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </form>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl py-8 px-4">
          <h2 className="text-lg font-medium mb-6">
            {isLoading ? "Loading spaces" :
             `${filteredSalons.length} ${filteredSalons.length === 1 ? 'space' : 'spaces'}`}
          </h2>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            </div>
          ) : filteredSalons.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No salon spaces match your search criteria.</p>
              {searchTerm && (
                <Button 
                  variant="link" 
                  onClick={() => setSearchTerm("")}
                  className="mt-2"
                >
                  Clear search
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSalons.map((salon) => (
                <Card key={salon.id} className="overflow-hidden shadow-none">
                  <div className="aspect-video overflow-hidden bg-muted relative">
                    {salon.photos && salon.photos.length > 0 ? (
                      salon.photos.length === 1 ? (
                        <>
                          <img 
                            src={salon.photos[0].url} 
                            alt={`${salon.name}`} 
                            className="w-full h-full object-cover"
                            onLoad={() => console.log(`Image loaded successfully for salon: ${salon.name}`, salon.photos?.[0])}
                            onError={(e) => {
                              console.error(`Image failed to load for salon: ${salon.name}`, {
                                error: e,
                                photoUrl: salon.photos?.[0]?.url
                              });
                              // Fall back to placeholder
                              (e.target as HTMLImageElement).src = "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space";
                            }}
                          />
                        </>
                      ) : (
                        <Carousel className="w-full">
                          <CarouselContent>
                            {salon.photos.map((photo, index) => (
                              <CarouselItem key={index}>
                                <div className="aspect-video w-full">
                                  <img 
                                    src={photo.url} 
                                    alt={`${salon.name} - Photo ${index + 1}`}
                                    className="w-full h-full object-cover"
                                    onLoad={() => console.log(`Carousel image ${index} loaded for salon: ${salon.name}`)}
                                    onError={(e) => {
                                      console.error(`Carousel image ${index} failed to load for salon: ${salon.name}`, {
                                        photoUrl: photo.url
                                      });
                                      // Fall back to placeholder
                                      (e.target as HTMLImageElement).src = "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space";
                                    }}
                                  />
                                </div>
                              </CarouselItem>
                            ))}
                          </CarouselContent>
                          <div className="absolute inset-0 flex items-center justify-between px-1 z-10">
                            <CarouselPrevious className="relative -left-0" />
                            <CarouselNext className="relative -right-0" />
                          </div>
                        </Carousel>
                      )
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-accent/5">
                        <span className="text-muted-foreground">No image available</span>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-lg">{salon.name}</h3>
                      <div className="shrink-0 pl-3 text-sm tabular-nums">
                        £{(salon.daily_rate / 100).toFixed(2)} a day
                        {salon.weekly_rate ? (
                          <p className="text-xs text-muted-foreground">£{(salon.weekly_rate / 100).toFixed(2)} a week</p>
                        ) : null}
                        {salon.hourly_rate ? (
                          <p className="text-xs text-muted-foreground">£{(salon.hourly_rate / 100).toFixed(2)} an hour</p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground mb-3">
                      <MapPin className="h-3.5 w-3.5 mr-1" />
                      {salon.address}, {salon.city}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {salon.spaces} {salon.spaces === 1 ? "chair" : "chairs"}
                    </p>
                    {ratings[salon.id] && (
                      <div className="mt-2 flex items-center gap-2 text-sm">
                        <RatingStars value={ratings[salon.id].average} />
                        <span className="tabular-nums text-muted-foreground">
                          {ratings[salon.id].average.toFixed(1)} ({ratings[salon.id].count}{" "}
                          {ratings[salon.id].count === 1 ? "review" : "reviews"})
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => handleViewDetails(salon)}
                      >
                        View details
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm" 
                        className="w-full bg-accent hover:bg-accent/90"
                        onClick={() => handleBookClick(salon)}
                      >
                        Book
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      
      {selectedSalon && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={closeBookingModal}
          salonName={selectedSalon.name}
          salonId={selectedSalon.id}
          salonOwnerId={selectedSalon.ownerId}
          price={selectedSalon.price}
          weeklyRate={selectedSalon.weeklyRate}
          hourlyRate={selectedSalon.hourlyRate}
          openHour={selectedSalon.openHour}
          closeHour={selectedSalon.closeHour}
          availabilityFrom={selectedSalon.availabilityFrom}
          availabilityTo={selectedSalon.availabilityTo}
        />
      )}
      
      <SalonDetailsDialog 
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        salon={detailsSalon}
        onBookClick={(details: any) => {
          const salon = salonSpaces.find(s => s.id === details.id);
          if (salon) handleBookClick(salon);
        }}
      />
    </div>
  );
}
