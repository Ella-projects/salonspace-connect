import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import DocumentList from "@/components/DocumentList";
import {
  DocumentSource,
  StoredDocument,
  deleteDocument,
  documentFileTypes,
  getDocuments,
  uploadDocument,
} from "@/lib/supabase";

export default function DocumentsCard({
  source,
  ownerId,
  kinds,
  title,
  description,
}: {
  source: DocumentSource;
  ownerId: string;
  kinds: { id: string; label: string }[];
  title: string;
  description: string;
}) {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [kind, setKind] = useState(kinds[0].id);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const load = () => getDocuments(source, ownerId).then(setDocuments);
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, ownerId]);

  const fail = (error: unknown) =>
    toast({
      title: "Something went wrong",
      description: error instanceof Error ? error.message : "Please try again",
      variant: "destructive",
    });

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file") as File;
    setBusy(true);
    try {
      await uploadDocument(source, ownerId, kind, file, (data.get("expires") as string) || null);
      form.reset();
      await load();
      toast({ title: "Document added" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (document: StoredDocument) => {
    try {
      await deleteDocument(source, document);
      await load();
    } catch (error) {
      fail(error);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="font-medium">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {documents.length > 0 && <DocumentList source={source} documents={documents} onRemove={remove} />}

        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`${source}-document-kind`}>Type</Label>
            <select
              id={`${source}-document-kind`}
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {kinds.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${source}-document-expires`}>Expiry date (optional)</Label>
            <Input id={`${source}-document-expires`} name="expires" type="date" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor={`${source}-document-file`}>File (PDF, JPG or PNG, up to 5 MB)</Label>
            <Input
              id={`${source}-document-file`}
              name="file"
              type="file"
              required
              accept={Object.keys(documentFileTypes).join(",")}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Uploading..." : "Add document"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
