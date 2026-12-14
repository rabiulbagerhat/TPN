# Transport Professional Network (TPN)

A bilingual professional community platform for transport, logistics, fleet and supply-chain professionals.

## Stack
- React + TypeScript + Vite
- Tailwind CSS
- Supabase Auth, PostgreSQL and Storage
- Row Level Security (RLS)

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL and anon/publishable key.
5. Run `npm run dev`.

## Supabase setup
Run the SQL in `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor. Review the policies before production deployment. Create the `profile-photos` and `gallery-images` storage buckets as described in `supabase/README.md`.

## Admin access
Admin status is assigned only by a trusted project owner through the Supabase SQL Editor. Never expose a service-role key in the browser.

## Current implementation
The initial repository contains the responsive public website foundation, bilingual interface, Supabase client wiring and a secure database schema foundation. Member workflows and the complete admin CRUD interface are staged for subsequent implementation and verification after Supabase credentials are configured.

## Brand
- Navy: `#10243B`
- Blue: `#1B4968`
- Gold: `#E7B84F`
- Background: `#F3F6F9`
- Tagline: **Connecting Professionals, Driving Excellence.**
- Bangla: **পেশাজীবীদের সংযোগ, উৎকর্ষের অগ্রযাত্রা।**
