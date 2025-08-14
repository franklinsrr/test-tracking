# Supabase Storage Setup for Avatars

To enable avatar uploads in the Edit Account page, you need to create an `avatars` bucket in your Supabase project.

## Setup Instructions:

1. Go to your Supabase project dashboard
2. Navigate to Storage > Buckets
3. Create a new bucket named `avatars`
4. Set the bucket to **public** (for easy access to avatar images)
5. Configure RLS policies if needed

## Storage Bucket Policies:

```sql
-- Allow authenticated users to upload their own avatars
CREATE POLICY "Users can upload their own avatar" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow anyone to view avatars (public bucket)
CREATE POLICY "Anyone can view avatars" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Allow users to update their own avatars
CREATE POLICY "Users can update their own avatar" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own avatars
CREATE POLICY "Users can delete their own avatar" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## Database Schema Update:

Make sure your `profiles` table has an `avatar_url` column:

```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
```

This setup ensures secure avatar uploads where users can only manage their own profile pictures.
