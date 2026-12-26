# Okonta: portfolio of Martins Chukwuma

Next.js, React, Tailwind CSS, shadcn/ui and Motion. Content is edited in a visual
editor (Keystatic) and stored as files in `content/` and `public/images/`.

## Run it

```
npm install
npm run dev
```

- Site: http://localhost:3000
- Editor: http://localhost:3000/keystatic

## Before launch

In the editor:

1. **Site settings**: add the photograph, email, WhatsApp number and social links.
2. **Projects**: add real projects, then delete the samples.
3. **About page**: confirm the biography and the software list.
4. **Testimonials** and **Client logos**: add approved ones only.
5. **Site settings**: turn **Preview mode** off. This hides anything still marked
   "Sample entry", removes the gold bar, and lets search engines list the site.

Sections with nothing in them hide themselves, including Testimonials and Blog in the menu.

## Adding videos

Each project uses one of these. If both are filled in, the video file wins.

- **Video file**: plays directly on the site. Export MP4 (H.264), 720p, about
  2 Mbps, ideally under 50 MB. GitHub rejects files over 100 MB.
- **Video link**: paste a YouTube, Vimeo or Google Drive share link. Best for long
  videos, and for adding work through the live editor. Drive files must be shared
  as "Anyone with the link", and need a second press to play.

Pages load only a thumbnail. The video itself loads when someone presses play.
Thumbnails can be uploaded at any size and are optimised automatically.

The current videos are in `public/videos`. Their full-size masters are in
`videos-original`, which stays on this computer and is not uploaded.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New > Project** and import it. No settings need changing.
3. To add a domain: **Project > Settings > Domains**. Then set `NEXT_PUBLIC_SITE_URL`
   to the full address and redeploy.

## Editing on the live site

The editor is switched off in production until it is connected to GitHub:

1. Add `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo` to a local `.env` file, run
   `npm run dev`, open `/keystatic` and follow the prompts to create the GitHub app.
   Keystatic writes the remaining values to `.env`.
2. Copy all of those values to **Vercel > Settings > Environment Variables**.
3. In the GitHub app's settings, add
   `https://YOUR-SITE/api/keystatic/github/oauth/callback` as a callback URL.
4. Redeploy. Sign in at `/keystatic` with GitHub. Each save publishes automatically
   once Vercel finishes rebuilding.

## Contact form

Without setup, the form opens a pre-filled WhatsApp or email message. To have it send
email directly, create a [Resend](https://resend.com) account, verify a domain, and set
`RESEND_API_KEY` and `CONTACT_FROM` in Vercel. Enquiries go to the email in Site settings.

## Where things are

- `keystatic.config.ts`: the fields shown in the editor
- `src/app/(site)`: pages
- `src/components/site`: site components; `src/components/ui`: shadcn components
- `src/app/globals.css`: colours and type
