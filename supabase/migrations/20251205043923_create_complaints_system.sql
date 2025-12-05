/*
  # ComplaintGov Database Schema

  ## Overview
  Creates the core database structure for ComplaintGov - a civic complaint management system.

  ## New Tables
    - `complaints`
      - `id` (uuid, primary key) - Unique complaint identifier
      - `name` (text) - Complainant name
      - `email` (text) - Contact email
      - `description` (text) - Detailed complaint description
      - `category` (text) - Auto-classified category (pothole, streetlight, garbage, drainage, other)
      - `status` (text) - Current status (open, in_progress, resolved)
      - `latitude` (numeric) - Location latitude
      - `longitude` (numeric) - Location longitude
      - `address` (text, optional) - Human-readable address
      - `image_url` (text, optional) - URL to uploaded complaint image
      - `admin_notes` (text, optional) - Internal admin notes
      - `assigned_to` (text, optional) - Assigned team/person
      - `resolved_at` (timestamptz, optional) - Resolution timestamp
      - `created_at` (timestamptz) - Submission timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  ## Security
    - Enable RLS on complaints table
    - Public can create (submit) complaints
    - Public can read all complaints
    - Only authenticated admins can update/delete complaints

  ## Indexes
    - Index on status for filtering
    - Index on category for filtering
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  description text NOT NULL,
  category text DEFAULT 'other',
  status text DEFAULT 'open',
  latitude numeric,
  longitude numeric,
  address text,
  image_url text,
  admin_notes text,
  assigned_to text,
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints(category);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at DESC);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit complaints"
  ON complaints FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view complaints"
  ON complaints FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can update complaints"
  ON complaints FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admins can delete complaints"
  ON complaints FOR DELETE
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin');