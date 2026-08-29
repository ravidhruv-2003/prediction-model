# Student Performance Prediction & Domain Recommendation System

A full-stack web application designed for colleges to analyze student performance in aptitude and programming and provide personalized domain recommendations.

## Features
- **Student Portal**: View aptitude performance, programming comfort matrix, career domain recommendations, and a personalized improvement plan.
- **Admin Portal**: Manage students, manually enter scores, and upload files with optional OCR parsing via Tesseract.js.
- **Prediction Engine**: Deterministic algorithm for computing language comfort and recommending domains based on performance metrics.
- **Role-Based Access**: Secured via Supabase Auth and Row Level Security (RLS).

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS + Recharts
- Backend: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- Hosting (Recommended): Cloudflare Pages

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set up your Supabase project and run the SQL migration located in `supabase/migrations/20241029000000_initial_schema.sql`.
3. Create a `.env` file from `.env.example` and add your Supabase URL and Anon Key.
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Deployment Guide (Free-Tier Architecture)

### 1. Database (Supabase)
- Create a free project on Supabase.
- Run the provided SQL migration script in the SQL Editor to create tables and RLS policies.
- **Keep-Alive**: A GitHub Action is included in `.github/workflows/supabase-keepalive.yml` to ping the Edge Function and prevent the free-tier database from pausing due to inactivity.

### 2. Edge Functions (Supabase)
The prediction engine and health-check endpoints are located in `supabase/functions/`.
To deploy them (requires Supabase CLI):
```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase functions deploy predict-student
supabase functions deploy health-check
```
*Note: The frontend application has a built-in fallback to run the prediction engine client-side if the Edge Function is not deployed or unreachable.*

### 3. Frontend Hosting (Cloudflare Pages)
1. Push this repository to GitHub.
2. Log in to Cloudflare dashboard and go to "Pages".
3. Click "Connect to Git" and select your repository.
4. Configure the build settings:
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Add the following Environment Variables in the Cloudflare setup:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click "Save and Deploy".

## License
MIT
