# HB STUDIO account and cloud-save setup

The account interface and cloud-save code are committed, but cloud authentication is intentionally inactive until the site owner connects a Supabase project. Local browser saves continue to work without setup.

## 1. Create a Supabase project
1. Create a project at https://supabase.com/.
2. In Project Settings > API, copy the Project URL and the publishable key (or legacy anon key).
3. Never use the service-role key in this public website.

## 2. Create the cloud-saves table
Open the Supabase SQL Editor and run the contents of `supabase-setup.sql`. Row Level Security ensures each signed-in user can read and add only their own project records.

## 3. Connect the website
In `app.js`, find the HB IDENTITY section near the end and replace:
- `YOUR_SUPABASE_PROJECT_URL` with your Project URL.
- `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY` with the publishable/anon key.

These are public client-side values. Security comes from enabling Row Level Security and the policies in the SQL file, not from hiding the anon key. Do not put a service-role key in `app.js`.

## 4. Test
Deploy the updated site, open Account, create an account, confirm the email if Supabase asks, then sign in. Save a 3D project with Cloud save. Sign in on another device and choose Fetch my saves to load the latest saved project.

## Notes
- The current cloud-save buttons sync the latest project snapshot (3D parts and circuit layout); they do not yet sync every tool's settings or files.
- Local Save project / Load saved still work without an account.
- Configure Supabase Auth email settings and allowed redirect URLs for `https://himsikhar39-star.github.io`.
- Follow applicable privacy and age requirements when enabling accounts for visitors. A parent/guardian should help review the service terms and privacy setup.
