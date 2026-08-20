# Kids Approved Video App v4

A dark-first family video app where parents approve YouTube channels and kids only browse videos from those channels.

## v4 features

- Dark mode is the default interface.
- Parent email/password account via Supabase Auth.
- Kid profiles sync across devices.
- Approved channels sync per kid profile.
- Search YouTube channels by show/channel name.
- Parent PIN remains local to each device.
- Optional bedtime auto-dim schedule synced across the family account.
- Bedtime dim start time, end time, and brightness level are configurable.
- The app uses an in-app dim layer; browsers/PWAs cannot change the iPad's actual hardware brightness.

## Vercel environment variables

Keep/add these in the Vercel project:

- `YOUTUBE_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

## Supabase setup

Create a Supabase project, then run the entire contents of:

`sql/v4-family-sync-and-bedtime.sql`

in Supabase SQL Editor.

Enable Email/Password authentication in Supabase Auth.

## Bedtime behavior

The schedule uses the local clock on each device. For example, `19:30` to `07:00` dims the app from 7:30 PM through 7:00 AM. The settings are stored in the parent's family account and sync to every signed-in device.
