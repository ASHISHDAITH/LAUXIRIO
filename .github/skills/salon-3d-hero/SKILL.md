# LAUXIRIO salon 3D hero

## GLB conventions

- Keep the supplied concept model at `public/models/salon-colour-session.glb`; do not fetch models from external hosts.
- Inspect GLB bounds, node names, materials, textures and animation/skin metadata before adjusting the scene.
- The current model is a stylized procedural scene with PBR materials, no image textures, no skeletal rig and no embedded animation clips.
- Its named forearms and colour brush are individual meshes with origin-based pivots. Do not rotate them or claim that the stylist performs realistic haircut motion.

## Loading and composition

- Keep the homepage as a Server Component and isolate the WebGL scene behind a client-only `next/dynamic` boundary.
- Use the installed React Three Fiber dependencies with asynchronous `GLTFLoader` callbacks, explicit progress/parse-error handling and a visible loading status. Dispose model-owned geometries, materials and textures on cleanup.
- Preserve the scene's transparent background so the existing Pexels campaign poster remains behind the model and available on load or WebGL failure.
- Center the model using its measured bounds. Use restrained champagne/bronze lighting and only minimal ambient particles; avoid heavy post-processing and aggressive model rotation.
- Keep motion to subtle camera drift/parallax. Respect `prefers-reduced-motion` by rendering a still scene.

## Performance and responsive layout

- Suspend continuous rendering while the scene is outside the viewport.
- Limit canvas DPR and antialiasing on small screens; frame and position the mobile model independently rather than shrinking the desktop layout.
- Keep the mobile order as eyebrow, headline, supporting copy, booking/menu actions, 3D scene, and editorial footer details. The booking action must appear before the model.
- Check for clipping, text overlap and horizontal overflow at desktop, tablet and small mobile widths.

## Accessibility and disclosure

- Keep all meaningful hero copy and actions as regular DOM text, not canvas content.
- Give the scene a screen-reader description that explicitly calls it a stylized concept, not an actual Velvet Salon and Spa employee, customer, studio or photograph.
- Preserve the visible pending-rights disclosure for the Pexels campaign poster. Do not label the GLB as actual salon photography or client work.

## Verification

- Run `npm.cmd run lint` and `npm.cmd run build`.
- Run the site and inspect browser console/network state and screenshots at 1920×1080, 1440×900, 1024×768, 768×1024, 430×932, 390×844 and 360×800.
- Verify model loading, GLB request status, camera framing, poster fallback, reduced motion, WebGL failure handling, both hero anchors and absence of horizontal overflow.
