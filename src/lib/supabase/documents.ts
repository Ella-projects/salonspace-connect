import { supabase } from '@/integrations/supabase/client';

// Hairdressers upload insurance and qualifications; salon owners upload their own papers
const sources = {
  hairdresser: { bucket: 'hairdresser-documents', table: 'hairdresser_documents', ownerColumn: 'user_id' },
  salon: { bucket: 'salon-documents', table: 'salon_documents', ownerColumn: 'owner_id' },
} as const;

export type DocumentSource = keyof typeof sources;

export const kindLabels: Record<string, string> = {
  insurance: 'Insurance',
  qualification: 'Qualification',
  public_liability: 'Public liability insurance',
  permission_to_let: 'Permission to let the space',
};

export interface StoredDocument {
  id: string;
  kind: string;
  file_path: string;
  file_name: string;
  expires_on: string | null;
  created_at: string;
}

export const documentFileTypes: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};
export const maxDocumentBytes = 5 * 1024 * 1024;

// What the signed-in person is allowed to see: their own, or those of someone they have a booking with
export async function getDocuments(source: DocumentSource, ownerId: string): Promise<StoredDocument[]> {
  const { table, ownerColumn } = sources[source];
  const { data, error } = await (supabase as any)
    .from(table)
    .select('*')
    .eq(ownerColumn, ownerId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching documents:', error);
    return [];
  }
  return data;
}

export async function uploadDocument(
  source: DocumentSource,
  ownerId: string,
  kind: string,
  file: File,
  expiresOn: string | null
): Promise<void> {
  const { bucket, table, ownerColumn } = sources[source];
  const extension = documentFileTypes[file.type];
  if (!extension) throw new Error('Upload a PDF, JPG or PNG');
  if (file.size > maxDocumentBytes) throw new Error('The file must be under 5 MB');

  const filePath = `${ownerId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, { contentType: file.type });
  if (uploadError) throw new Error('The file could not be uploaded');

  const { error } = await (supabase as any).from(table).insert({
    [ownerColumn]: ownerId,
    kind,
    file_path: filePath,
    file_name: file.name.slice(0, 200),
    expires_on: expiresOn || null,
  });
  if (error) {
    // Don't leave a file nobody can see
    await supabase.storage.from(bucket).remove([filePath]);
    throw new Error('The document could not be saved');
  }
}

export async function deleteDocument(source: DocumentSource, document: StoredDocument): Promise<void> {
  const { bucket, table } = sources[source];
  const { error } = await (supabase as any).from(table).delete().eq('id', document.id);
  if (error) throw new Error('The document could not be removed');
  await supabase.storage.from(bucket).remove([document.file_path]);
}

// A link that stops working after ten minutes
export async function openDocument(source: DocumentSource, document: StoredDocument): Promise<void> {
  const { data, error } = await supabase.storage
    .from(sources[source].bucket)
    .createSignedUrl(document.file_path, 600);
  if (error || !data) throw new Error('The document could not be opened');
  window.open(data.signedUrl, '_blank', 'noopener');
}

// What a salon has uploaded (type and expiry only), visible before booking
export async function getSalonCredentials(salonId: string): Promise<{ kind: string; expires_on: string | null }[]> {
  const { data, error } = await (supabase as any).rpc('salon_credentials', { p_salon_id: salonId });
  if (error) {
    console.error('Error fetching salon credentials:', error);
    return [];
  }
  return data;
}
