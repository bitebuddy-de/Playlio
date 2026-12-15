# Playlio

Browser game portal prototype. Games open inside the page, with a fullscreen control on embedded games.

## Run locally

```bash
pnpm install
pnpm dev
```

## Game catalog

- **Bid Boss** (`public/bidboss.html`) was supplied for this project. Its progress saves in local storage and, when Supabase is configured, syncs to the signed-in account.
- **Bonvo Ride** opens `https://bonvo.ski/de/ride` in an iframe. Whether it renders depends on the provider's framing policy.
- **Bubble Shooter**, **Mini Golf**, and **Snake** are included from [mashukui/web-games](https://github.com/mashukui/web-games), under the MIT license. The required notice is in `public/games/LICENSE-mashukui.txt`.
- **PolyTrack** links to [Kodub's official itch.io page](https://kodub.itch.io/polytrack); it is not downloaded or embedded. Kodub's [published terms](https://www.kodub.com/terms/polytrack) prohibit third-party iframe embedding and restrict reuploads. The user-provided `poly-track-online.github.io` URL is a third-party game portal, not an official license or download source.

## Accounts and cloud saves

The UI supports Supabase Google OAuth, Apple OAuth, and email magic links. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` for local work and to the hosting provider's build environment for production. Run `supabase/schema.sql` in the Supabase SQL editor. Configure Google and Apple providers in Supabase and add your production URL to Supabase's allowed site/redirect URLs. The app cannot create OAuth credentials for you.

Without Supabase environment variables, email creates a device-only demo profile; Google/Apple and account sync are unavailable.

## Publish on Cloudflare Pages

Use the Vite preset, build command `pnpm run build`, and output directory `dist`. Set the two Supabase environment variables in the Cloudflare Pages project, then redeploy. Add your production domain to Supabase's auth URL configuration. Follow [CLOUDFLARE-SUPABASE-SETUP.md](./CLOUDFLARE-SUPABASE-SETUP.md) for the full setup.

## Notes

The standalone MIT games are independent browser implementations; they are not the CrazyGames game files. A few of these bundled games use shared `public/games/i18n.js`.
