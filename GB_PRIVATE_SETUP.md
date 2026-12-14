# Private case study setup

The public portfolio may display a safe GB System project card, but the project content is never included in the public repository, public CMS payload, or static asset directory. The case-study API fails closed and serves case-study JSON and images only after a valid password session. The two approved interactive simulations are available separately without a password.

Before publishing this branch:

1. In the **portfolio** Supabase project, run the SQL in `supabase/gb-private.sql`. Verify that the `portfolio-private` storage bucket is private and has no public/authenticated read policy. Do not use the GB System production database.
2. Upload the private draft as `case-study.json` in that bucket (not the public CMS project table or `portfolio-media` bucket).
3. In Vercel's portfolio environment variables, set `GB_CASE_STUDY_PASSWORD` to a strong, randomly generated password of at least 20 characters, as a sensitive environment variable. Do not paste the password into source or GitHub. Keep the existing Supabase URL and server-only service role key. Redeploy.
4. Upload approved screenshots to `portfolio-private/media/`. In the private JSON, refer to a file with e.g. `"value":"private:media/example.webp"`. Only supported image extensions are allowed. Do not use public external URLs for confidential material. Leave pending screenshot blocks empty until supplied.
5. Upload the two JSON-wrapped, self-contained interactive demos from the private asset bundle to `portfolio-private/previews/website.json` and `portfolio-private/previews/connect.json`. Only these two approved, sanitized simulations are served without a password through the separate /api/gb-preview endpoint and fixed preview names; the private bucket itself stays private and the case study and detailed media always require a password. No demo HTML or original source is committed publicly. The previews are read-only simulations: website forms cannot submit and app network access is blocked.
6. Verify on the preview: wrong password rejected, correct password opens the case study, unsigned content and media requests return 401, and direct URL in an incognito window requires the password. Rotate the password to invalidate prior sessions. The shared password is suitable for small, controlled portfolio sharing, not enterprise authorization.
7. Publish to main only after approved content and visuals have been reviewed and the gate has been verified. Do not share the password with an unauthorized recipient.

The case study file is independent of the existing public project editor deliberately: saving confidential content into the existing public CMS database would expose it to older deployments. Update the private JSON in the dedicated bucket instead.
