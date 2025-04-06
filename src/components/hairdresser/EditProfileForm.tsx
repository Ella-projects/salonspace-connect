
import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Upload, Trash2 } from "lucide-react";
import { UserProfile, updateUserProfile, uploadProfileImage, uploadHairstyleImage } from "@/lib/supabase";

// Define the form schema with zod
const formSchema = z.object({
  full_name: z.string().min(2, { message: "Name must be at least 2 characters long" }),
  phone: z.string().optional(),
  bio: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EditProfileFormProps {
  profile: UserProfile;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function EditProfileForm({ profile, onSuccess, onCancel }: EditProfileFormProps) {
  const { toast } = useToast();
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(profile.avatar_url || null);
  const [hairstyleImages, setHairstyleImages] = useState<File[]>([]);
  const [hairstylePreviews, setHairstylePreviews] = useState<string[]>(profile.hairstyle_photos || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize the form with current profile data
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: profile.full_name || "",
      phone: profile.phone || "",
      bio: profile.bio || "",
    },
  });

  // Handle profile image change
  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileImage(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  // Handle hairstyle image change
  const handleHairstyleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setHairstyleImages([...hairstyleImages, file]);
      setHairstylePreviews([...hairstylePreviews, URL.createObjectURL(file)]);
    }
  };

  // Remove hairstyle image
  const removeHairstyleImage = (index: number) => {
    const updatedImages = [...hairstyleImages];
    updatedImages.splice(index, 1);
    setHairstyleImages(updatedImages);
    
    const updatedPreviews = [...hairstylePreviews];
    updatedPreviews.splice(index, 1);
    setHairstylePreviews(updatedPreviews);
  };

  // Get user initials for avatar fallback
  const getInitials = () => {
    if (profile.full_name) {
      return profile.full_name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    return 'HD';
  };

  async function onSubmit(data: FormValues) {
    setIsSubmitting(true);
    try {
      // Create a copy of the profile for updates
      const profileUpdates: Partial<UserProfile> = {
        full_name: data.full_name,
        phone: data.phone,
        bio: data.bio,
      };

      // Upload profile image if selected
      if (profileImage) {
        const profileImageUrl = await uploadProfileImage(profile.id, profileImage);
        if (profileImageUrl) {
          profileUpdates.avatar_url = profileImageUrl;
        }
      }

      // Upload hairstyle images if any
      if (hairstyleImages.length > 0) {
        const existingPhotos = profile.hairstyle_photos || [];
        const newPhotoUrls: string[] = [];
        
        // Upload each new hairstyle image
        for (const file of hairstyleImages) {
          const photoUrl = await uploadHairstyleImage(profile.id, file);
          if (photoUrl) {
            newPhotoUrls.push(photoUrl);
          }
        }
        
        // Combine existing and new photo URLs
        profileUpdates.hairstyle_photos = [
          ...existingPhotos.filter(url => hairstylePreviews.includes(url)), 
          ...newPhotoUrls
        ];
      } else if (hairstylePreviews.length !== (profile.hairstyle_photos || []).length) {
        // If there are no new images but some were removed
        profileUpdates.hairstyle_photos = hairstylePreviews;
      }

      console.log("Updating profile with:", profileUpdates);

      // Update profile in Supabase
      const { error } = await updateUserProfile(profile.id, profileUpdates);

      if (error) {
        throw error;
      }

      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      });
      
      onSuccess();
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message || "Failed to update your profile. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  // Clean up URL.createObjectURL
  useEffect(() => {
    return () => {
      if (profileImagePreview && !profile.avatar_url) {
        URL.revokeObjectURL(profileImagePreview);
      }
      
      hairstylePreviews.forEach(preview => {
        if (!profile.hairstyle_photos?.includes(preview)) {
          URL.revokeObjectURL(preview);
        }
      });
    };
  }, [profileImagePreview, hairstylePreviews, profile]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Profile Image Upload */}
        <div className="flex flex-col items-center space-y-4">
          <Avatar className="h-24 w-24">
            {profileImagePreview ? (
              <AvatarImage src={profileImagePreview} alt="Profile" />
            ) : (
              <AvatarFallback className="text-lg bg-accent text-white">
                {getInitials()}
              </AvatarFallback>
            )}
          </Avatar>
          <div>
            <label htmlFor="profile-image" className="cursor-pointer">
              <div className="flex items-center bg-accent text-white px-4 py-2 rounded-md">
                <Upload className="mr-2 h-4 w-4" />
                <span>{profileImagePreview ? "Change Photo" : "Upload Photo"}</span>
              </div>
              <input
                id="profile-image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleProfileImageChange}
              />
            </label>
          </div>
        </div>

        <FormField
          control={form.control}
          name="full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter your full name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="Enter your phone number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Tell clients about yourself, your experience, and your style"
                  className="min-h-[120px]"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Hairstyle Photos */}
        <div className="space-y-4">
          <h3 className="font-medium text-base">Hairstyle Photos</h3>
          <p className="text-sm text-muted-foreground">
            Upload photos of your work to showcase your style to potential clients
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
            {/* Existing hairstyle previews */}
            {hairstylePreviews.map((preview, index) => (
              <div key={index} className="relative group aspect-square">
                <img 
                  src={preview} 
                  alt={`Hairstyle ${index + 1}`}
                  className="w-full h-full object-cover rounded-md"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button 
                    type="button"
                    variant="destructive" 
                    size="icon"
                    onClick={() => removeHairstyleImage(index)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            ))}
            
            {/* Upload new hairstyle photo button */}
            <label htmlFor="hairstyle-image" className="cursor-pointer border-2 border-dashed border-muted-foreground/25 rounded-md aspect-square flex flex-col items-center justify-center text-muted-foreground hover:border-muted-foreground/50 transition-colors">
              <Upload className="h-8 w-8 mb-2" />
              <span className="text-sm">Add Photo</span>
              <input
                id="hairstyle-image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleHairstyleImageChange}
              />
            </label>
          </div>
        </div>
        
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Updating..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
