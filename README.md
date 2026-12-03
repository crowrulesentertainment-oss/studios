# CrowRules Studios

Official cinematic studio website for CrowRules Entertainment.

## Website
- Multi-page static HTML website
- Shared responsive CSS and JavaScript
- Studio overview, productions, films, television, documentaries, original series, newsroom, behind-the-scenes, team, casting, collaborations, and contact pages
- Premium cinematic styling, custom raven emblem, and homepage intro
- Production portfolio with published-project feed
- Studio gallery with image lightbox
- Interactive virtual studio tour
- Private Studio Operations Center

## Preview
Open `index.html` in a browser or run `python -m http.server 8000` from the repository root.

## GitHub Pages
Repository Settings → Pages → Deploy from a branch → select `main` → `/ (root)`.

## Content and media notes
Remote Unsplash photography is illustrative. Production categories describe areas of creative work, not claims that specific productions have been completed. The virtual tour describes production disciplines and does not claim ownership or operation of a physical soundstage. Casting and employment opportunities should only be advertised when formally approved.

## Phase 2 branch
Phase 2 is developed on `phase-2-cinematic-studio`. The Phase 1 `main` branch remains unchanged until the pull request is reviewed and merged.

## Supabase integration

CrowRules Studios is connected to the existing CrowRules Supabase project:

- Project reference: `cevylpnoexugwgygvtgu`
- Project URL: `https://cevylpnoexugwgygvtgu.supabase.co`
- Browser key: the project's publishable key in `assets/js/studio-config.js` (publishable keys are designed for public clients; never put a secret or service-role key in the browser).

This integration deliberately reuses the existing CrowRules schema. It does not create duplicate project tables or change shared Auth settings.

### Existing tables used
- `public.studio_projects` — project catalogue and public portfolio records.
- `public.studio_production_areas` — existing production-area catalogue.
- `public.studio_project_inquiries` — public project inquiries.
- `public.cr_admins` — existing CrowRules administrator registry.

### Authorization
The Operations Center uses Supabase email/password authentication, then checks for an active record in `public.cr_admins`. Row Level Security policies now allow active CrowRules administrators to manage `studio_projects` and read inquiry counts. Public access remains limited by the existing public-read policy. The change is additive and does not grant administrator access through user-editable metadata.

The migration `crowrules_studios_admin_access` has been applied to the existing project. Its matching SQL is recorded in `supabase/studio-operations-schema.sql`.

### Using Studio Operations
1. Open `operations.html`.
2. Sign in using an existing CrowRules account that has an active row in `public.cr_admins`.
3. Create projects with a unique project key/slug and a supported format/status.
4. Mark a project public and set its status to Released before it appears in the public portfolio.

The public portfolio reads only `is_public = true` and `status = released`. The Operations Center does not need a service-role key.

## Deployment status
The Phase 2 branch is ready for review in the existing pull request. The repository's live `main` branch and GitHub Pages deployment have not been changed by this work.
