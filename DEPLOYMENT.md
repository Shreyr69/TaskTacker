# ERP Pulse - Vercel Deployment Guide

This guide will help you deploy your ERP Pulse application to Vercel.

## Prerequisites

1. **GitHub Account**: Your code should be pushed to a GitHub repository
2. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
3. **Supabase Project**: Your Supabase project should be set up and running

## Step 1: Prepare Your Repository

### 1.1 Push to GitHub
Make sure your code is pushed to a GitHub repository:

```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 1.2 Verify Build Process
Test the build process locally to ensure everything works:

```bash
npm install
npm run build
```

If the build succeeds, you're ready to deploy!

## Step 2: Deploy to Vercel

### 2.1 Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will automatically detect it's a Vite project

### 2.2 Configure Project Settings

Vercel should automatically detect your project settings, but verify:

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 2.3 Environment Variables (Optional)

If you want to use environment variables instead of hardcoded values:

1. In your Vercel project dashboard, go to Settings → Environment Variables
2. Add these variables:
   - `VITE_SUPABASE_PROJECT_ID`: `ufvyjotxhdafiqdaljld`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVmdnlqb3R4aGRhZmlxZGFsamxkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2NDYxMjcsImV4cCI6MjA3MjIyMjEyN30.arSRYfkOo83Cp8yuSp9ZsDvgpLZs71ukBCw07finpIs`
   - `VITE_SUPABASE_URL`: `https://ufvyjotxhdafiqdaljld.supabase.co`

3. The `src/integrations/supabase/client.ts` file is already configured to use these environment variables with fallback to hardcoded values for compatibility.

### 2.4 Deploy

1. Click "Deploy" button
2. Wait for the deployment to complete (usually 2-3 minutes)
3. Your app will be available at a Vercel URL like `https://your-project-name.vercel.app`

## Step 3: Configure Supabase for Production

### 3.1 Update Supabase Settings

1. Go to your Supabase project dashboard
2. Navigate to Settings → API
3. Add your Vercel domain to the allowed origins:
   - Add `https://your-project-name.vercel.app` to the allowed origins list

### 3.2 Database Migrations

Make sure all your database migrations are applied:

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the migration files from the `supabase/migrations/` folder in order:
   - `20250831151525_a911f70b-c7ea-4b47-8a65-745f18ab6af4.sql`
   - `20250831151737_7d5aeab3-e271-476b-a83c-8e72f9f5773e.sql`
   - ... (and so on for all migration files)

## Step 4: Custom Domain (Optional)

### 4.1 Add Custom Domain

1. In your Vercel project dashboard, go to Settings → Domains
2. Add your custom domain
3. Follow Vercel's instructions to configure DNS

### 4.2 Update Supabase Origins

Don't forget to add your custom domain to Supabase allowed origins as well.

## Step 5: Post-Deployment Checklist

- [ ] App loads successfully on Vercel URL
- [ ] Authentication works (sign up/sign in)
- [ ] All pages are accessible
- [ ] Task creation, editing, and status changes work
- [ ] File uploads work (daily logs and remarks)
- [ ] Database operations work correctly
- [ ] All user roles (Admin, Coordinator, User) function properly

## Troubleshooting

### Common Issues

1. **Build Fails**: Check the build logs in Vercel dashboard for specific errors
2. **Environment Variables**: Ensure all required environment variables are set
3. **Supabase Connection**: Verify your Supabase URL and API key are correct
4. **CORS Issues**: Make sure your Vercel domain is added to Supabase allowed origins

### Build Optimization

The `vercel.json` file includes optimizations for:
- Proper routing for SPA (Single Page Application)
- Asset caching for better performance
- Build command configuration

## Monitoring and Updates

### Automatic Deployments

Vercel automatically deploys when you push to your main branch. Each deployment gets a unique URL for testing.

### Manual Deployments

You can also trigger manual deployments from the Vercel dashboard.

## Support

If you encounter any issues:

1. Check Vercel deployment logs
2. Verify Supabase configuration
3. Test locally with `npm run build` and `npm run preview`
4. Check browser console for client-side errors

Your ERP Pulse application should now be successfully deployed on Vercel! 🚀
