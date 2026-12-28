import { useRef, useState } from "react";
import { Camera, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { addSalonPhoto, deleteSalonPhoto, uploadSalonPhoto } from "@/lib/supabase/photos";
import { supabase } from "@/integrations/supabase/client";

export interface Photo {
  id: string;
  url: string;
}

interface EditPhotosProps {
  salonId: string;
  photos: Photo[];
  onAdded: (salonId: string, photo: Photo) => void;
  onRemoved: (salonId: string, photoId: string) => void;
}

const types = ["image/jpeg", "image/png", "image/webp"];

// Photos of a salon that is already listed. Each change is saved straight away.
export default function EditPhotos({ salonId, photos, onAdded, onRemoved }: EditPhotosProps) {
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const fail = (title: string, description: string) => toast({ title, description, variant: "destructive" });

  const addFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    setBusy(true);
    let added = 0;
    const failed: string[] = [];
    for (const file of files) {
      if (!types.includes(file.type) || file.size > 5 * 1024 * 1024) {
        failed.push(`${file.name} must be a JPG, PNG or WebP of 5MB or less`);
        continue;
      }
      const url = await uploadSalonPhoto(salonId, file);
      const { data } = url ? await addSalonPhoto(salonId, url) : { data: null };
      if (!data) {
        failed.push(`${file.name} could not be uploaded. Try again`);
        continue;
      }
      onAdded(salonId, data);
      added++;
    }
    setBusy(false);
    // One message for the whole batch, because a second one would replace the first
    const done = added === 1 ? "Photo added" : `${added} photos added`;
    if (failed.length) fail(added ? `${done}, ${failed.length} not added` : "Photo not added", failed.join(". "));
    else if (added) toast({ title: done });
  };

  const remove = async (photo: Photo) => {
    if (!window.confirm("Delete this photo? This cannot be undone")) return;
    setBusy(true);
    const { error } = await deleteSalonPhoto(photo.id);
    if (error) {
      fail("Photo not deleted", "Try again");
    } else {
      // Tidy away the file too. The photo is already off the listing if this fails.
      const path = photo.url.split("/salon-photos/")[1];
      if (path) await supabase.storage.from("salon-photos").remove([decodeURIComponent(path)]);
      onRemoved(salonId, photo.id);
    }
    setBusy(false);
  };

  return (
    <div className="mt-2 rounded-lg border-2 border-dashed border-muted p-4">
      {photos.length > 0 ? (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <li key={photo.id} className="relative aspect-square">
              <img src={photo.url} alt={`Salon photo ${index + 1}`} className="h-full w-full rounded-md object-cover" />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute right-1 top-1 h-8 w-8"
                onClick={() => remove(photo)}
                disabled={busy}
                aria-label={`Delete photo ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mb-3 text-center text-sm text-muted-foreground">
          <Camera className="mx-auto mb-2 h-8 w-8" />
          No photos yet
        </div>
      )}
      <div className="text-center">
        <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={busy}>
          <Upload className="mr-2 h-4 w-4" />
          {busy ? "Working..." : "Upload photos"}
        </Button>
        <input ref={input} type="file" accept={types.join(",")} multiple onChange={addFiles} className="hidden" />
        <p className="mt-2 text-xs text-muted-foreground">Photo changes are saved straight away</p>
      </div>
    </div>
  );
}
