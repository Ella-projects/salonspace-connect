
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.43.1';

// Define the Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders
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
        ...corsHeaders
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
          ...corsHeaders
        }
      });
    }
    
    console.log(`Processing photo upload for salon: ${salonId}`);
    
    // Get authorization token from request headers
    const authHeader = req.headers.get('Authorization');
    const token = authHeader ? authHeader.replace('Bearer ', '') : null;
    
    // Create a supabase client with service role for file operations
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Check if we have a token to validate
    let userId = null;
    if (token) {
      try {
        // Create client with anon key to verify the token
        const authClient = createClient(supabaseUrl, supabaseAnonKey);
        const { data: { user }, error: authError } = await authClient.auth.getUser(token);
        
        if (authError || !user) {
          console.error('Invalid token provided:', authError);
          // Continue with the request even if token is invalid
          // This is just to get user ID if available, but we'll proceed anyway
        } else {
          userId = user.id;
          console.log('User authenticated:', userId);
        }
      } catch (authError) {
        console.error('Error validating token:', authError);
        // Continue without authentication
      }
    }
    
    // Extract the base64 data from the data URL
    const base64Data = file.split(',')[1];
    
    // Convert base64 to Uint8Array for upload
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    // Generate a file path
    const timestamp = new Date().getTime();
    const fileExt = fileName.split('.').pop() || 'jpg';
    const filePath = `${salonId}/${timestamp}.${fileExt}`;
    
    console.log(`Uploading file to ${filePath}`);
    
    // Ensure the salon-photos bucket exists
    try {
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.some(b => b.name === 'salon-photos');
      
      if (!bucketExists) {
        console.log('Creating salon-photos bucket');
        const { error: bucketError } = await supabase.storage.createBucket('salon-photos', {
          public: true
        });
        
        if (bucketError) {
          console.error('Error creating bucket:', bucketError);
          throw bucketError;
        }
      }
    } catch (bucketError) {
      console.error('Error checking/creating bucket:', bucketError);
    }
    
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
    
    // Add the photo URL to the salon_photos table
    const { data: photoData, error: photoError } = await supabase
      .from('salon_photos')
      .insert([{ salon_id: salonId, url: urlData.publicUrl }])
      .select('id')
      .single();
      
    if (photoError) {
      console.error('Error adding photo to database:', photoError);
      throw photoError;
    }
    
    console.log('Photo added to database, id:', photoData.id);
    
    return new Response(
      JSON.stringify({
        url: urlData.publicUrl,
        path: filePath,
        id: photoData.id,
        message: 'File uploaded successfully and added to database'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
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
          ...corsHeaders
        }
      }
    );
  }
});
