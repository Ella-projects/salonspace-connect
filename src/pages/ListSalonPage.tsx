
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building, Camera, DollarSign, MapPin, Info, Calendar, Users } from "lucide-react";
import { DateRange } from "react-day-picker";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { DateRangePicker } from "@/components/DateRangePicker";

export default function ListSalonPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Listing submitted",
      description: "Your salon listing has been submitted and is pending review.",
    });
    
    // Redirect to salon owner dashboard after submission
    setTimeout(() => {
      navigate("/salon-owner");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <main className="flex-1">
        <div className="bg-accent/10 py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">List Your Salon Space</h1>
              <p className="text-muted-foreground mb-6">
                Connect with independent hairdressers looking for their next salon space. Create a listing to showcase what makes your salon special.
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-3xl py-8 px-4">
          <Card>
            <CardHeader>
              <CardTitle>Salon Details</CardTitle>
              <CardDescription>
                Provide information about your salon space to attract the right professionals.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="salon-name">Salon Name</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input 
                        id="salon-name" 
                        placeholder="Enter your salon name" 
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input 
                          id="address" 
                          placeholder="Street address" 
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input 
                        id="city" 
                        placeholder="City" 
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Daily Rate ($)</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input 
                          id="price" 
                          type="number" 
                          placeholder="0.00" 
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="availability">Availability Dates</Label>
                      <DateRangePicker 
                        dateRange={dateRange}
                        onDateRangeChange={setDateRange}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="chairs">Chair Spaces Available</Label>
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input 
                          id="chairs" 
                          type="number" 
                          min="1"
                          placeholder="Number of chairs/spaces" 
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <div className="relative">
                      <Info className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
                      <Textarea 
                        id="description" 
                        placeholder="Describe your salon space, amenities, and what makes it special..." 
                        className="pl-10 min-h-[120px]"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label>Photos</Label>
                    <div className="mt-2 border-2 border-dashed border-muted rounded-lg p-6 text-center">
                      <Camera className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <div className="text-sm text-muted-foreground mb-2">
                        Drag and drop photos here, or click to select files
                      </div>
                      <Button type="button" variant="outline" size="sm">
                        Upload Photos
                      </Button>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex flex-col sm:flex-row gap-3 justify-end">
                  <Button type="button" variant="outline" onClick={() => navigate("/")}>
                    Cancel
                  </Button>
                  <Button type="submit" className="sm:min-w-[120px]">
                    Submit Listing
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
