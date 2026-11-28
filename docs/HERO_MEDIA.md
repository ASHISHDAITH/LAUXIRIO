# Velvet Salon and Spa hero media guide

## Current behavior

The homepage hero always renders its still-image poster. A video is optional and is enabled only when `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` is configured. The video is muted, loops inline and fades in only after playback starts. If playback fails, the still image remains. It does not attempt autoplay when the visitor requests reduced motion or the browser reports data saver / 2G.

The prioritized poster is `/media/hero/hero-stylist-detail.webp`, a locally optimized Pexels craft-detail image with a recorded platform-license URL. Separate model/property and third-party rights review is pending, so a visible notice identifies it as illustrative stock, not Velvet Salon and Spa campaign work. The image is not an actual salon or client result.

The framed secondary hero visual is the local GLB at `/models/salon-colour-session.glb`. Keep the full-bleed poster beneath the transparent scene as the loading and WebGL/model-error fallback. The GLB is a stylized procedural concept with PBR materials, no image textures, no skeletal rig and no embedded animation clips; its individual arm/brush meshes have no animation-safe pivots. Do not describe the scene as an actual Velvet Salon and Spa employee, customer, studio or photograph. Only subtle camera parallax/drift and minimal ambient dust are used.

The WebGL client island uses viewport suspension, reduced-motion handling and a lower DPR/antialias setting on small screens. On mobile, keep both hero links before the scene and use a separately sized/framed scene rather than compressing the desktop layout. An accessible description remains in the document outside the canvas. No gzip/decompression is used, so no additional model extension handling is needed beyond allowing `.glb` through `src/proxy.ts`.

The hero inset image record remains in `src/config/media.ts` for provenance/history but is no longer rendered on the homepage. There is currently no Velvet Salon and Spa-owned mobile image or fully cleared campaign video.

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
