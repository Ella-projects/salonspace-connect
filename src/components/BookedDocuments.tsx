import React, { useEffect, useState } from "react";
import DocumentList from "@/components/DocumentList";
import { DocumentSource, StoredDocument, getDocuments } from "@/lib/supabase";

// What the other person in a booking has uploaded. Shown as uploaded: nothing here is checked.
export default function BookedDocuments({
  source,
  ownerId,
  heading,
}: {
  source: DocumentSource;
  ownerId: string;
  heading: string;
}) {
  const [documents, setDocuments] = useState<StoredDocument[] | null>(null);

  useEffect(() => {
    let stale = false;
    getDocuments(source, ownerId).then((found) => {
      if (!stale) setDocuments(found);
    });
    return () => {
      stale = true;
    };
  }, [source, ownerId]);

  if (documents === null) return null;

  return (
    <div>
      <p className="font-medium">{heading}</p>
      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing uploaded</p>
      ) : (
        <>
          <p className="mb-2 text-sm text-muted-foreground">Uploaded by them, not checked by Beauty Connect</p>
          <DocumentList source={source} documents={documents} />
        </>
      )}
    </div>
  );
}
