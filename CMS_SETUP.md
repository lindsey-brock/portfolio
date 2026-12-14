# Portfolio CMS

This branch retains the original HTML design and embedded case-study decks. It adds a content API, admin login at /admin, a project and slide editor, and private media storage. The initial six project cards and the four existing slide decks are loaded from the original pages and seed data. Until the backend is configured, the existing portfolio remains visible and the admin displays a setup-required message.

## Dedicated Supabase project (free plan is sufficient for initial use)

1. Create a new Supabase project, separate from other applications.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Under Authentication > Users, create the admin user with the email that will be used for CMS login. Disable public signups if no other app uses this project. Set a unique password there, not in the repository.
4. In Vercel's portfolio project Settings > Environment Variables, add the project URL, legacy anon and service role keys, and the exact admin email. Use secret values for service role. Add to Preview and Production environments as appropriate.

| Variable | Value |
| --- | --- |
| SUPABASE_URL | Project URL, https://...supabase.co |
| SUPABASE_ANON_KEY | Project anon JWT key (legacy) |
| SUPABASE_SERVICE_ROLE_KEY | Project service role JWT key (legacy; **server only**) |
| CMS_ADMIN_EMAIL | Exact email of the admin user |

5. Redeploy the feature branch preview so the environment variables become available. Visit /admin and sign in.
6. Confirm the six initial projects appear. The first save seeds the single revisioned database row. Test creating a hidden draft, changing text, uploading an image/video, showing and hiding it, and inspecting the case-study slides. Remove test drafts before production merge.

## Design and storage
- Existing cards keep their original markup and styles. Existing slide blocks retain their layout; edited text is plain text, untouched text keeps its original HTML formatting.
- Hidden projects are excluded from the public API and homepage after save. Existing case studies were public static pages in a public repo before this change: hiding them is **not confidentiality**, and previously public media/HTML remains accessible from repository history. New confidential projects must remain hidden until a server-authorized reviewer access workflow is added. Do not put confidential images, videos or links directly in the public Git repository or external publicly accessible URLs.
- Existing video, image and iframe URLs can be replaced. New file uploads are signed and uploaded directly to the dedicated private Supabase bucket; maximum 50 MB per file. Larger video can use an appropriate hosted embed. Public visible assets receive temporary signed URLs; hiding removes them from API responses, but already-issued URLs expire after 15 minutes.
- New projects start hidden. Use Save changes to commit the draft to the database; set Visible to show it. No Git commit is needed for content edits.
- Admin session cookie is HttpOnly/Secure/SameSite=Strict; email allowlist and Supabase authentication protect all writes. SQL denies direct anon/authenticated access to content storage; the server uses the service role.
- Changes are revision checked to avoid silently overwriting changes from other tabs. Reload before saving again after a conflict.
