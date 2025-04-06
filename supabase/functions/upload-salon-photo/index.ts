
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.43.1';

// Define the Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    });
  }
  
  // Only allow POST requests
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({
      error: 'Method not allowed'
    }), {
      status: 405,
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
  
  try {
    // Get the request body
    const { file, salonId, fileName } = await req.json();
    
    if (!file || !salonId) {
      return new Response(JSON.stringify({
        error: 'Missing required parameters'
      }), {
        status: 400,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }
    
    console.log(`Processing photo upload for salon: ${salonId}`);
    
    // Create a supabase client with service role for file operations
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Extract the base64 data from the data URL
    const base64Data = file.split(',')[1];
    
    // Convert base64 to Uint8Array for upload
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    // Generate a file path
    const timestamp = new Date().getTime();
    const fileExt = fileName.split('.').pop() || 'jpg';
    const filePath = `${salonId}/${timestamp}.${fileExt}`;
    
    console.log(`Uploading file to ${filePath}`);
    
    // Upload to storage
    const { data, error } = await supabase
      .storage
      .from('salon-photos')
      .upload(filePath, binaryData, {
        contentType: `image/${fileExt}`, 
        upsert: true
      });
    
    if (error) {
      console.error('Upload error:', error);
      throw error;
    }
    
    // Get the public URL
    const { data: urlData } = supabase
      .storage
      .from('salon-photos')
      .getPublicUrl(filePath);
      
    console.log('Upload successful, URL:', urlData.publicUrl);
    
    return new Response(
      JSON.stringify({
        url: urlData.publicUrl,
        path: filePath,
        message: 'File uploaded successfully'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  } catch (error) {
    console.error('Server error:', error);
    
    return new Response(
      JSON.stringify({
        error: error.message || 'Unknown error occurred'
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  }
});
