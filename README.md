# Kids Approved Video App — v2

A simple parent-curated YouTube viewer.

## What changed in v2

- Parents can search by show/channel name instead of knowing the exact @handle.
- Search results show channel image, name, and handle with one-tap Approve.
- Multiple kid profiles.
- Each profile has its own approved channel list.
- Kid launch screen asks “Who’s watching?” and then shows only that profile’s approved channels.
- Existing v1 approved channels automatically migrate into a default `Kids` profile on that device.
- Pasting a YouTube channel URL or @handle still works as a backup.

## Deploy to Vercel

Keep the existing Vercel environment variable:

`YOUTUBE_API_KEY`

Upload/deploy this folder over the existing app. No new API key or environment variable is required.

## YouTube search quota

The channel search button calls YouTube `search.list`, so it only searches when a parent presses Search or Enter; it does not make API calls on every keystroke.

## Storage

Profiles, approved channels, the selected profile, and the parent PIN are stored in the device browser's localStorage. Each tablet/browser therefore has its own setup. Cloud account sync can be added later if needed.
