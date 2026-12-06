import React from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { DocumentSource, StoredDocument, kindLabels, openDocument } from "@/lib/supabase";
import { format, parseISO } from "date-fns";

export function expiryText(expiresOn: string | null) {
  if (!expiresOn) return "No expiry date";
  const expired = expiresOn < format(new Date(), "yyyy-MM-dd");
  return `${expired ? "Expired" : "Expires"} ${format(parseISO(expiresOn), "d MMM yyyy")}`;
}

// One row per document, opened through a short-lived link
export default function DocumentList({
  source,
  documents,
  onRemove,
}: {
  source: DocumentSource;
  documents: StoredDocument[];
  onRemove?: (document: StoredDocument) => void;
}) {
  const { toast } = useToast();

  const open = async (document: StoredDocument) => {
    try {
      await openDocument(source, document);
    } catch (error) {
      toast({
        title: "Could not open",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <ul className="divide-y rounded-md border">
      {documents.map((document) => (
        <li key={document.id} className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{document.file_name}</p>
            <p className="text-sm text-muted-foreground">
              {kindLabels[document.kind] ?? document.kind} · {expiryText(document.expires_on)}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => open(document)}>
              View
            </Button>
            {onRemove && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(document)}>
                Remove
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
