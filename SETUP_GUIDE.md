# ComplaintGov Setup Guide

Follow these steps to get ComplaintGov up and running.

## Step 1: Initial Setup

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Your Supabase configuration is already set up in `.env`

## Step 2: Verify Database

Your database is already configured with the following:

- `complaints` table created
- Row Level Security (RLS) policies active
- Storage bucket `complaint-images` created
- Storage policies configured

To verify, you can run:
```bash
npm run dev
```

## Step 3: Create Your First Admin User

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Users**
3. Click **"Add user"** → **"Create new user"**
4. Enter:
   - Email: `admin@example.com` (or your email)
   - Password: Choose a strong password
   - Auto Confirm User: **Yes** (toggle on)
5. Click **"Create user"**

### Option B: Using Sign Up (If Enabled)

If you want to enable public sign-up for admins:

1. Go to Supabase Dashboard → **Authentication** → **Providers**
2. Ensure **Email** provider is enabled
3. Set **Confirm email** to **OFF** (for easier testing)
4. You can now create users through the app

⚠️ **Note**: The current setup doesn't have a sign-up page. All admin users must be created through the Supabase dashboard.

## Step 4: Test the Application

### Test Public Complaint Submission

1. Start the dev server:
```bash
npm run dev
```

2. Visit `http://localhost:5173`

3. Fill out the complaint form:
   - Name: Test User
   - Email: test@example.com
   - Description: "There's a large pothole on Main Street causing traffic issues"
   - Click "Capture location" (grant permission if prompted)
   - Optionally add a photo
   - Click "Submit Complaint"

4. You should see a success message

### Test Admin Dashboard

1. Click **"Admin Login"** in the top-right corner

2. Sign in with the credentials you created:
   - Email: `admin@example.com`
   - Password: Your chosen password

3. You should see the admin dashboard with your test complaint

4. Click on the complaint to view details

5. Try changing the status from "Open" → "In Progress" → "Resolved"

## Step 5: Configure Storage (If Needed)

If image uploads aren't working, verify storage setup:

1. Go to Supabase Dashboard → **Storage**
2. Verify `complaint-images` bucket exists
3. Check bucket settings:
   - **Public bucket**: Yes
   - **File size limit**: 50MB (or your preference)
   - **Allowed MIME types**: image/* (or leave empty for all)

4. Verify storage policies exist:

```sql
-- Check policies
SELECT * FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects';
```

You should see:
- "Anyone can upload complaint images" (INSERT)
- "Anyone can view complaint images" (SELECT)

## Step 6: Customize the Classifier (Optional)

The AI classifier uses keyword matching by default. To improve accuracy:

### Option A: Add More Keywords

Edit `src/lib/classifier.ts` and add more keywords to each category:

```typescript
const categoryKeywords: Record<ComplaintCategory, string[]> = {
  pothole: ['pothole', 'road', 'crack', 'pavement', 'asphalt', 'street damage', 'hole in road', 'bump', 'highway'],
  streetlight: ['streetlight', 'street light', 'lamp', 'lighting', 'dark', 'light out', 'bulb', 'illumination', 'pole'],
  garbage: ['garbage', 'trash', 'waste', 'litter', 'rubbish', 'dump', 'bin', 'collection', 'sanitation', 'recycling'],
  drainage: ['drainage', 'drain', 'water', 'flood', 'sewer', 'overflow', 'clogged', 'blocked', 'puddle', 'manhole'],
  other: []
};
```

### Option B: Use OpenAI (Advanced)

Replace the classifier with an AI model:

1. Install OpenAI SDK:
```bash
npm install openai
```

2. Add to `.env`:
```
VITE_OPENAI_API_KEY=your_openai_api_key
```

3. Update `src/lib/classifier.ts`:

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

export async function classifyComplaint(description: string): Promise<ComplaintCategory> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'user',
        content: `Classify this civic complaint into one category: pothole, streetlight, garbage, drainage, or other.\n\nComplaint: "${description}"\n\nRespond with only the category name.`
      }],
      max_tokens: 10
    });

    const category = response.choices[0].message.content?.toLowerCase().trim() || 'other';
    const allowed: ComplaintCategory[] = ['pothole', 'streetlight', 'garbage', 'drainage', 'other'];
    return allowed.find(a => category.includes(a)) || 'other';
  } catch (error) {
    console.error('Classification error:', error);
    return 'other';
  }
}
```

## Step 7: Deploy to Production

### Deploy to Vercel

1. Push your code to GitHub

2. Go to [Vercel Dashboard](https://vercel.com)

3. Click "New Project" → Import your repository

4. Add environment variables:
   - `VITE_SUPABASE_URL`: Your Supabase URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase anon key

5. Click "Deploy"

6. Your app will be live at `https://your-project.vercel.app`

### Deploy to Netlify

1. Push your code to GitHub

2. Go to [Netlify Dashboard](https://netlify.com)

3. Click "Add new site" → Import from Git

4. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`

5. Add environment variables (same as above)

6. Click "Deploy"

## Common Issues & Solutions

### Issue: "Missing Supabase environment variables"
**Solution**: Verify `.env` file exists with correct values

### Issue: Can't upload images
**Solution**:
1. Check storage bucket exists
2. Verify bucket is public
3. Check storage policies are created

### Issue: Can't log in as admin
**Solution**:
1. Verify user exists in Supabase Dashboard
2. Check user email is confirmed
3. Try resetting password in Supabase Dashboard

### Issue: Complaints not appearing in admin dashboard
**Solution**:
1. Check RLS policies on `complaints` table
2. Verify you're logged in with correct user
3. Check browser console for errors

### Issue: "Auth session missing" error
**Solution**:
1. Clear browser cache and cookies
2. Sign out and sign in again
3. Check Supabase Auth settings

## Next Steps

Once everything is working:

1. **Customize styling** - Update colors, fonts, and layout in Tailwind classes
2. **Add map integration** - Use Google Maps or Mapbox to display complaint locations
3. **Set up notifications** - Add email or Slack notifications for new complaints
4. **Add analytics** - Track complaint metrics and resolution times
5. **Mobile optimize** - Test on mobile devices and improve responsive design
6. **Add more fields** - Extend the complaint form with additional fields
7. **Implement assignment** - Allow admins to assign complaints to team members

## Support

For issues or questions:
1. Check the main README.md
2. Review Supabase documentation
3. Check browser console for errors
4. Review Supabase Dashboard logs

## Security Checklist

Before going to production:

- [ ] Change default admin password
- [ ] Review RLS policies
- [ ] Enable email confirmation (if desired)
- [ ] Set up rate limiting
- [ ] Add CAPTCHA to complaint form
- [ ] Review storage policies
- [ ] Set up backup strategy
- [ ] Configure monitoring/alerting
- [ ] Review CORS settings
- [ ] Enable 2FA for admin accounts
