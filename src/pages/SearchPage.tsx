import React, { useState, useEffect } from "react";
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
import { getAllSalons, Salon } from "@/lib/supabase";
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
    availabilityFrom?: string | null,
    availabilityTo?: string | null
  } | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [detailsSalon, setDetailsSalon] = useState<any>(null);
  const [salonSpaces, setSalonSpaces] = useState<Salon[]>([]);
  const [filteredSalons, setFilteredSalons] = useState<Salon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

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
      displayPrice: `£${(salon.daily_rate / 100).toFixed(2)}/day`,
      rating: 4.7,
      image: salon.photos?.length ? salon.photos[0].url : "https://placehold.co/600x400/e9ecef/495057?text=Salon+Space",
      photos: salon.photos || [],
      description: salon.description || "No description available.",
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
        <div className="bg-accent/10 py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-6">Find Your Perfect Salon Space</h1>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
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
              <Button size="lg" className="shrink-0" type="submit">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </form>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl py-8 px-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">
              {isLoading ? "Loading spaces..." : 
               `${filteredSalons.length} ${filteredSalons.length === 1 ? 'Space' : 'Spaces'} Available`}
            </h2>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>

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
                <Card key={salon.id} className="overflow-hidden hover:shadow-lg transition-shadow">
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
                          {/* Debug info - remove in production */}
                          <div className="absolute bottom-0 right-0 bg-black/50 text-white text-xs p-1">
                            Photo URL: {salon.photos[0].url.substring(0, 20)}...
                          </div>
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
                                  {/* Debug info - remove in production */}
                                  <div className="absolute bottom-0 right-0 bg-black/50 text-white text-xs p-1">
                                    Photo {index+1} URL: {photo.url.substring(0, 20)}...
                                  </div>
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
                      <h3 className="font-semibold text-lg">{salon.name}</h3>
                      <div className="bg-primary/10 text-primary px-2 py-1 rounded text-sm font-medium">
                        ${(salon.daily_rate / 100).toFixed(2)}/day
                      </div>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground mb-3">
                      <MapPin className="h-3.5 w-3.5 mr-1" />
                      {salon.address}, {salon.city}
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="flex">
                          {Array(5).fill(0).map((_, i) => (
                            <svg
                              key={i}
                              className={`h-4 w-4 ${i < 4 ? "text-yellow-500" : "text-gray-300"}`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <span className="ml-1 text-sm font-medium">4.0</span>
                      </div>
                    </div>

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
