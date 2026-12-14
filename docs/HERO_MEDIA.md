# Velvet Salon and Spa — Homepage hero media

## Current Phase 31 behavior

The homepage hero uses a Pexels editorial portrait reference (photo ID 29991415) via the Pexels CDN. It is a stock model photograph, not a Velvet stylist or client. The studio panel uses a Pexels salon-interior photograph (photo ID 31323301), not the actual Seawoods premises. The four homepage service cards use stock Pexels images and are labelled as illustrative, not client results.

All six images are registered as `licensed-review-pending` in `src/config/media.ts`. Pexels labels these images free to use, but separate model/property release and endorsement checks have not been independently verified. Keep the visible disclosures and do not mark the photos approved until those checks and owner review are recorded.

The procedural WebGL hair sculpture remains a secondary craft section. It is original project geometry and is not a substitute for real service photography. No hero video is configured.

## Release guidance

For production media, replace the stock placeholders with owner-supplied campaign photography of the actual studio, team and services, with appropriate consent/releases. Keep image alt text factual, retain responsive image sizing, and run `npm run audit:media` after every change. Do not weaken the media audit to clear release warnings.

