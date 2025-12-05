# ComplaintGov

A production-ready civic complaint management system for municipalities to collect, track, and resolve citizen complaints.

## Features

- **Public Complaint Submission** - Citizens can submit complaints with photos, descriptions, and location data
- **AI-Powered Auto-Classification** - Complaints are automatically categorized (pothole, streetlight, garbage, drainage, other)
- **Location Capture** - Browser geolocation integration for precise complaint location
- **Image Upload** - Photo documentation stored securely in Supabase Storage
- **Admin Dashboard** - Secure admin interface to view, filter, and manage complaints
- **Status Management** - Track complaints through their lifecycle (open → in progress → resolved)
- **Real-time Updates** - Live complaint data with Supabase real-time subscriptions
- **Secure Authentication** - Supabase Auth for admin access with Row Level Security

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Auth**: Supabase Auth

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- Supabase project created

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Supabase

The database schema is already created. Now you need to set up storage:

#### Create Storage Bucket

1. Go to your Supabase Dashboard → Storage
2. Create a new bucket named `complaint-images`
3. Set the bucket to **public** (so images can be viewed)
4. Configure the following storage policies:

**Insert Policy:**
```sql
CREATE POLICY "Anyone can upload complaint images"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'complaint-images');
```

**Select Policy:**
```sql
CREATE POLICY "Anyone can view complaint images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'complaint-images');
```

### 4. Create Admin User

To access the admin dashboard, you need to create a user:

1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add user" → "Create new user"
3. Enter an email and password
4. Click "Create user"

This user can now log in to the admin dashboard.

### 5. Run the Application

```bash
npm run dev
```

Visit `http://localhost:5173`

## Usage Guide

### For Citizens (Public Users)

1. Visit the homepage
2. Fill out the complaint form:
   - Enter your name and email
   - Describe the issue in detail
   - Optionally upload a photo
   - Click "Capture location" to add GPS coordinates
3. Click "Submit Complaint"
4. You'll receive a confirmation message

### For Administrators

1. Click "Admin Login" in the top-right corner
2. Sign in with your admin credentials
3. View all complaints in the dashboard
4. Filter by status (All, Open, In Progress, Resolved)
5. Click any complaint to view full details
6. Update complaint status with the status buttons
7. View photos and location data

## Project Structure

```
src/
├── components/
│   ├── ComplaintForm.tsx      # Public complaint submission form
│   ├── AdminLogin.tsx          # Admin authentication
│   └── AdminDashboard.tsx      # Admin complaint management
├── lib/
│   ├── supabase.ts             # Supabase client configuration
│   ├── database.types.ts       # TypeScript types
│   └── classifier.ts           # AI complaint classifier
├── App.tsx                     # Main app with routing
└── main.tsx                    # App entry point
```

## Database Schema

### complaints table

| Column       | Type        | Description                                    |
|-------------|-------------|------------------------------------------------|
| id          | uuid        | Primary key                                    |
| name        | text        | Complainant name                               |
| email       | text        | Contact email                                  |
| description | text        | Complaint description                          |
| category    | text        | Auto-classified category                       |
| status      | text        | Current status (open/in_progress/resolved)     |
| latitude    | numeric     | GPS latitude                                   |
| longitude   | numeric     | GPS longitude                                  |
| address     | text        | Human-readable address (optional)              |
| image_url   | text        | URL to uploaded image                          |
| admin_notes | text        | Internal admin notes                           |
| assigned_to | text        | Assigned team/person                           |
| resolved_at | timestamptz | Resolution timestamp                           |
| created_at  | timestamptz | Submission timestamp                           |
| updated_at  | timestamptz | Last update timestamp                          |

## Complaint Categories

The AI classifier automatically assigns complaints to these categories:

- **Pothole** - Road damage, cracks, holes
- **Streetlight** - Lighting issues, dark areas, broken lights
- **Garbage** - Trash collection, litter, waste management
- **Drainage** - Water issues, flooding, clogged drains
- **Other** - Miscellaneous complaints

## Security

- **Row Level Security (RLS)** enabled on all tables
- Public users can submit and view complaints
- Only authenticated admins can update/delete complaints
- Images stored securely in Supabase Storage
- Environment variables for sensitive configuration

## Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables from `.env`
4. Deploy

### Deploy to Netlify

1. Push your code to GitHub
2. Import project in Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables
6. Deploy

## Future Enhancements

- **Email Notifications** - Notify citizens when their complaints are resolved
- **Slack Integration** - Send new complaints to municipal Slack channels
- **Map Visualization** - Display complaints on an interactive map
- **Analytics Dashboard** - Track metrics (resolution time, complaint types, etc.)
- **Mobile App** - Native iOS/Android apps
- **Multi-language Support** - Internationalization
- **Advanced AI** - OpenAI/Claude integration for better classification
- **SLA Management** - Set and track resolution time targets
- **Citizen Portal** - Allow citizens to track their complaints

## Contributing

This is a production-ready template. Feel free to customize it for your municipality's needs.

## License

MIT
