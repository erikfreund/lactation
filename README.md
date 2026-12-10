# Growth and Harmony Lactation — website

A small, hand-built one-page site for Rachel Freund, MD, IBCLC, deployed on Vercel.

## Structure

- `index.html`, `styles.css`, `script.js` — the static site
- `assets/rachel-freund.jpg` — Rachel's headshot
- `api/contact.js` — a Vercel serverless function that emails contact-form submissions

## Deploying

1. Push this repo to GitHub (already done if you're reading this from the repo).
2. Import the repo at https://vercel.com/new — framework preset "Other" works, no build step needed.
3. In Vercel → Project Settings → Environment Variables, add:
   - `RESEND_API_KEY` — from https://resend.com (free tier is enough for this volume)
   - `CONTACT_TO` — `growthandharmonylactation@gmail.com`
   - `CONTACT_FROM` — a sender address on a domain you've verified in Resend (e.g. `notifications@growthandharmonylactation.com`). Until a domain is verified, you can test with Resend's own `onboarding@resend.dev` as the from address.
4. Point the `growthandharmonylactation.com` domain at the Vercel project under Project Settings → Domains.

## Still to do (v1 → v2)

- **Hero photo**: the hero currently shows a placeholder box, not a real photo. This session's network policy blocked downloading a stock photo directly — drop a licensed or Rachel's own photo into `assets/` and swap the `.hero-photo` block in `index.html` for an `<img>` tag.
- **Scheduling**: "Schedule a visit" currently scrolls to the contact form, which emails Rachel directly (v1, per plan). When an EHR/scheduling platform is chosen (v2), swap that link to the platform's booking page or embed, and consider moving clinical intake there instead of the general contact form.
- **Logo**: no logo yet designed; the header currently uses a text wordmark only.

## Local development

```
npm install
npx vercel dev
```

Requires a `.env.local` (copy `.env.example`) with a real `RESEND_API_KEY` to actually send email; without it, the form will show the "something went wrong" message but the rest of the site works normally.
