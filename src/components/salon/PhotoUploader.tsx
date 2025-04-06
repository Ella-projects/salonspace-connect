
import React, { useState, useEffect } from "react";
import { Camera, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface PhotoUploaderProps {
  photos: File[];
  onPhotosChange: (photos: File[]) => void;
  previewUrls: string[];
  onPreviewUrlsChange: (urls: string[]) => void;
  isSubmitting: boolean;
  uploadProgress: number;
}

export function PhotoUploader({
  photos,
  onPhotosChange,
  previewUrls,
  onPreviewUrlsChange,
  isSubmitting,
  uploadProgress
}: PhotoUploaderProps) {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      
      // Validate file types and sizes
      const validFiles = newFiles.filter(file => {
        const isValidType = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type);
        const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB max
        
        if (!isValidType) {
          toast({
            title: "Invalid file type",
            description: `${file.name} is not a supported image type. Please use JPG, PNG or WebP.`,
            variant: "destructive",
          });
        }
        
        if (!isValidSize) {
          toast({
            title: "File too large",
            description: `${file.name} exceeds the 5MB size limit.`,
            variant: "destructive",
          });
        }
        
        return isValidType && isValidSize;
      });
      
      if (validFiles.length === 0) return;
      
      const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
      
      onPhotosChange([...photos, ...validFiles]);
      onPreviewUrlsChange([...previewUrls, ...newPreviewUrls]);
      
      e.target.value = '';
    }
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    
    onPhotosChange(photos.filter((_, i) => i !== index));
    onPreviewUrlsChange(previewUrls.filter((_, i) => i !== index));
  };

  // Function to trigger file input click when the button is clicked
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <div className="mt-2 border-2 border-dashed border-muted rounded-lg p-6">
      {previewUrls.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
          {previewUrls.map((url, index) => (
            <div key={index} className="relative group aspect-square">
              <img 
                src={url} 
                alt={`Salon photo ${index + 1}`}
                className="w-full h-full object-cover rounded-md"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button 
                  type="button"
                  variant="destructive" 
                  size="icon"
                  onClick={() => removePhoto(index)}
                  disabled={isSubmitting}
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center">
          <Camera className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
          <div className="text-sm text-muted-foreground mb-2">
            Drag and drop photos here, or click to select files
          </div>
        </div>
      )}
      <div className="flex justify-center">
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          className="cursor-pointer"
          onClick={triggerFileInput}
          disabled={isSubmitting}
        >
          <Upload className="mr-2 h-4 w-4" />
          Upload Photos
        </Button>
        <input
          ref={fileInputRef}
          id="photo-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handlePhotoUpload}
          className="hidden"
        />
      </div>
      {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
        <div className="mt-4">
          <div className="bg-muted rounded-full h-2 overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-300 ease-in-out"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p className="text-xs text-center mt-1 text-muted-foreground">
            Uploading photos: {uploadProgress}% complete
          </p>
        </div>
      )}
    </div>
  );
}
