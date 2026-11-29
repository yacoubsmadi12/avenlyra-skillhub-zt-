# Avenlyra SkillHub — Post-login experience

## Implementation approach

Extend the initialized React/Express/tRPC/Drizzle starter without replacing its auth or app shell. The first delivery focuses on the complete post-login information architecture and a functional, responsive employee/admin workspace: role-aware navigation, discovery feed, video moderation, people discovery, requests, achievements, notifications, and admin analytics. The UI uses local typed seed data for the first screen so the product is immediately reviewable; the data model and tRPC surface are organized for the next database-backed migration, with all moderation, points, tenant, and ownership rules reserved for server-side procedures.

The application keeps the existing server, database, authentication, and design-system dependencies. The frontend is a single routed workspace with stateful interactions for switching role, liking/following, filtering, search, moderation actions, notifications, and request modal flows. The post-login experience is deliberately social rather than HR-dashboard-like: an editorial feed, vertical video moments, skill tags, human profiles, and a visible contribution loop.

## Project structure

- `client/src/pages/Home.tsx`: role-aware SkillHub workspace, feed, admin center, people, requests, achievements, and shared interaction state.
- `client/src/index.css`: Avenlyra visual system: dark navy shell, cyan/teal accents, light workspace, typography, motion, and responsive behavior.
- `client/src/App.tsx`: route registration and existing providers.
- `drizzle/schema.ts`: existing auth schema retained; future domain tables will extend this file.
- `server/routers.ts` and `server/db.ts`: existing tRPC/database seams retained for domain procedures and migrations.
- `public/manus-routes.json`: route manifest for the current SPA route set.

## Design direction

Three possible directions: editorial dark enterprise studio (0.07), frosted productivity command center (0.08), warm human learning lounge (0.06). Chosen: **editorial dark enterprise studio**.

- **Design movement:** Linear/Arc-inspired enterprise software with a media editorial layer and a calm Nordic workspace.
- **Core principles:** content-first discovery; quiet hierarchy; high-signal metrics; human recognition without gamified noise.
- **Color philosophy:** dark navy frames the experience like a professional broadcast studio; teal and cyan mark momentum and action; the light canvas keeps dense knowledge content easy to scan.
- **Layout paradigm:** persistent rail + asymmetric content canvas, with a narrow insight rail rather than a centered dashboard grid.
- **Signature elements:** cyan “live pulse” indicator; soft-glow video thumbnails; level progress rail with teal gradient.
- **Interaction philosophy:** every action should reveal the next useful move—follow, request help, review, or continue learning.
- **Animation:** 160–220ms ease-out transitions; gentle thumbnail lift and progress shimmer; no noisy autoplay or decorative motion.
- **Typography system:** Inter for operational clarity with tight display tracking; uppercase micro-labels for metadata and generous 32/40px workspace headings.
- **Brand essence:** SkillHub turns hidden organizational expertise into a discoverable, trusted network. Personality: focused, generous, capable.
- **Brand voice:** concise and encouraging. Examples: “Make your expertise easier to find.” / “One useful insight can move a whole team forward.”
- **Wordmark & logo:** a compact A mark made from two interlocking rays, paired with a small “SKILLHUB” wordmark.
- **Signature brand color:** Avenlyra teal `#20C7B5`.

## Delivery scope

The first implementation will make the core journeys legible and clickable in Preview: admin/employee role switch, feed discovery, search, people, video upload entry, request modal, moderation tabs/actions, leaderboard, and notifications. Database-backed CRUD, LDAP/SMTP transport, file storage, email delivery, and audited points transactions remain the next server-side implementation slice and will build on the preserved application seams rather than fake frontend authority.

## Employee workspace refinement

The employee experience is refined into a horizontal top-navigation workspace with animated active states for Feed, Upload, Saved, and Requests, plus a profile menu. Search is integrated into Feed rather than occupying a separate navigation destination. Feed is now a mobile-first TikTok-style vertical video experience with integrated employee/video/skill search, category chips, snap scrolling, one prominent video per viewport, side actions for Like, Save, Comments, and Request help, plus a separate Rank workspace showing points, levels, position, and the nearest competitor gap. Search covers people, videos, and skills. Upload exposes file selection, title, description, hashtags, category, and background-color controls with a pending-review confirmation. Saved and Requests have focused empty/data states. Profile includes editable title/photo affordances, followers, experience, level progress, badges, LinkedIn badge sharing, and My Videos. These interactions remain local UI state until the matching server CRUD procedures are implemented.

## Visual refinement direction

The shared visual system now uses Manrope with IBM Plex Sans Arabic fallback, a calmer warm-green workspace background, a navy/teal accent hierarchy, lighter borders, and restrained radii. Internal employee surfaces are intentionally differentiated: Feed remains immersive and mobile-first, Search is discovery-oriented, Upload reads as a contribution studio, Saved as a personal library, Requests as an operational queue, Profile as a professional identity page, and Admin as a compact operations center.

The dedicated Rank workspace explains the contribution scoring model: approved skill video +100, completed knowledge session +75, helpful reaction +5 with a weekly cap, and each 500-view milestone +25. Levels are Contributor (0–999), Skilled Member (1,000–1,999), Mentor (2,000–2,299), and Knowledge Expert (2,300+). The current leaderboard remains demo-backed until points transactions are persisted server-side.
