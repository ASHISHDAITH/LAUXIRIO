# LAUXIRIO repository guidance

- Keep the existing Next.js App Router, React, TypeScript, Tailwind CSS and server/client boundaries. Read the installed Next.js documentation in `node_modules/next/dist/docs/` before framework changes.
- Preserve existing routes, booking APIs and service IDs. Do not invent salon identity, staff, prices, address, availability, client work or actual premises.
- The homepage campaign poster and optional video behavior are managed by `HeroCampaignMedia`. Keep its Pexels stock disclosure and pending-rights status accurate.
- The supplied salon concept is the local GLB at `public/models/salon-colour-session.glb`. Keep the model local, preserve materials, and treat its characters and setting as stylized concepts rather than LAUXIRIO staff or premises.
- The GLB has no embedded animation clips or skeletal rig. Its forearm and brush geometry does not have animation-safe pivots; do not animate those meshes or imply realistic haircut motion.
- Keep WebGL isolated to a client-only component with loading/error handling, reduced-motion support, responsive DPR and an accessible text description outside the canvas.
- Update `docs/HERO_MEDIA.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/QUALITY_REPORT.md` and `PROJECT_MEMORY.md` when hero media behavior or verification changes. Never mark pending media rights approved without evidence.
