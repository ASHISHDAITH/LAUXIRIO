# Velvet Salon and Spa hero media guide

## Current behavior

The homepage hero is a server-rendered split layout: on the left the salon name, unisex positioning, Seawoods West location, a "Plan your visit" CTA and the address with directions; on the right `public/media/illustrations/salon-interior.svg`, served through `next/image` with `preload`. A visible caption reads "Illustration · Salon photography coming soon". On phones the copy and CTA come first and the illustration follows, so the media never hides the conversion action.

The previous WebGL sculpture (`SalonHeroScene.tsx`), the campaign-media/video layer (`HeroCampaignMedia.tsx`) and the preloader were removed in the salon-first redesign along with their dependencies. `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` is therefore not read by the current hero; the steps below describe how to prepare a film so it can be wired back in when the owner supplies one.

To replace the illustration with real photography, add the file under `public/media/`, record its rights in `ASSET_REGISTER.md`, and change `media.hero` in `src/config/media.ts` (also update the caption in `src/app/page.tsx`).

## Enable a licensed campaign video

1. Obtain a Velvet Salon and Spa-owned film or purchase a stock asset whose current license covers commercial use on the salon website.
2. Download the actual licensed file, not a preview or watermarked version.
3. Export a short, seamless, silent loop. Prefer MP4 (H.264) for broad compatibility; WebM may be used when tested on target browsers.
4. Put the file in `public/media/video/`, for example `public/media/video/velvet-hero.mp4`.
5. Copy the commented example variable from `.env.example` into `.env.local` or the hosting provider's environment configuration:
   `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC=/media/video/velvet-hero.mp4`
6. Rebuild/redeploy the site. Check desktop, mobile, slow connections, browser autoplay restrictions and reduced-motion settings.
7. Add the source, creator, license/receipt reference, download date and intended use to `ASSET_REGISTER.md`.
8. Run `npm run audit:media` and resolve any missing file or provenance findings. The audit intentionally exits with code 1 while unverified placeholders remain.

## Creative and export guidance

- Subject: real hair movement, skilled hands at work, considered salon interiors and detail shots.
- Art direction: low-key cinematic lighting, natural skin and hair texture, controlled highlights, warm neutral grade and deliberate negative space for headline legibility.
- Framing: 16:9 landscape, subject composition that survives center-cropping on phones.
- Duration: approximately 8–15 seconds with a clean loop.
- Audio: remove audio; the video is muted by design.
- Encoding: H.264 MP4 or tested WebM; target a small file (ideally below 5 MB when visual quality allows) and avoid needlessly high bitrates.
- Poster: retain a sharp, optimized still image because it is always the first frame/fallback and is used when motion/data settings require it.

These are practical production targets, not a substitute for testing actual encoded media on target devices.

Keep the video variable unset until the real local file exists and the applicable rights are confirmed. The audit checks a configured local video path but does not certify playback quality, compression or license validity.

## Licensing safeguards

Do not scrape competitor websites, remove watermarks or use preview assets. Keep the license receipt and source page with the project records. Confirm that the selected license covers the intended commercial website use and any restrictions involving identifiable people, trademarks, music or redistribution.
