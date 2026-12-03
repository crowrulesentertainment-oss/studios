# CrowRules Studios

Official cinematic studio website for CrowRules Entertainment.

## Included
- Multi-page static HTML website
- Shared responsive CSS and JavaScript
- Studio overview, production categories, virtual studio overview, newsroom, behind-the-scenes, people, casting, opportunities, collaborations, and contact pages
- Responsive mobile navigation and reveal-on-scroll effects
- GitHub Pages-ready structure

## Preview
Open `index.html` in a browser or run `python -m http.server 8000` from the repository root.

## GitHub Pages
Repository Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Content and media notes
Remote Unsplash photography is used as illustrative imagery. Production categories describe areas of creative work, not claims that specific productions have been completed. The facilities page describes production disciplines and does not claim ownership or operation of a physical soundstage. Casting and employment opportunities should only be advertised when formally approved. The contact form opens the visitor's email application using `mailto:`; it does not store submissions.


## Phase 2 — Premium Cinematic Studio Experience

Phase 2 is developed on the `phase-2-cinematic-studio` branch so the Phase 1 `main` branch remains unchanged until review.

### New experience
- Custom CrowRules raven emblem (SVG)
- Homepage cinematic intro with skip control and session-level display
- Premium cinematic styling and responsive enhancements
- Production portfolio page with published-project feed
- Studio gallery with click-to-expand lightbox
- Interactive virtual studio tour with selectable production areas
- Studio Operations Center with Supabase email/password sign-in, admin role check, project creation, and project register

### Supabase Operations Center setup
1. Create or select the Supabase project intended for CrowRules Studios.
2. Review and run `supabase/studio-operations-schema.sql` in the Supabase SQL Editor. This creates three `studio_*` tables with Row Level Security and least-privilege grants.
3. In Authentication, create the intended administrator account.
4. Assign the administrator's **app_metadata** claim `studio_role: admin` using a trusted admin workflow. Do not use editable `user_metadata` for authorization.
5. Copy the project URL and publishable key into `assets/js/studio-config.js`. Only the publishable key belongs in browser code. Never put a secret/service_role key in this repository.
6. Ensure the `public` schema and the three `studio_*` tables are exposed through the Supabase Data API. RLS policies remain the authorization boundary.
7. Open `operations.html` and sign in with the authorized administrator account.

The SQL file is committed as a reviewed implementation draft; it has **not** been applied to any Supabase project. No Supabase project credentials have been added. The Operations Center therefore remains unconfigured until the steps above are completed.

### Public portfolio
The portfolio reads only projects with `visibility = public` and `status = released`. All other project records remain private under the provided RLS policies.

### Production imagery and virtual tour
The visual gallery uses illustrative Unsplash photography pending approved CrowRules production photography. The virtual tour is an interactive presentation of production disciplines, not a claim that CrowRules owns or operates a physical soundstage.
