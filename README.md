# StackBros — 3D portfolio

A scroll-driven 3D site: one real-time WebGL world sits behind the page, and the camera
flies through it as you scroll.

| Scroll stop | 3D scene | Page section |
|---|---|---|
| Hero | Brass & enamel SB medallion with glass orbit rings (follows the cursor) | `Hero.tsx` |
| Services | 3D browser frame; three glass service cards fly in and lift on hover | `Services.tsx` |
| Work | Six project panels on a ring that turns as you scroll; hover to light up, click to visit | `Work.tsx` (pinned) |
| Process | Brass workflow pipe in a glass tube, pulses flow and nodes light up | `Process.tsx` |
| Contact | Paper plane loops with a trail and flies off when a brief is sent | `Contact.tsx` |

Also: smooth scrolling (Lenis), loading curtain, custom cursor with labels over 3D objects,
magnetic buttons, word-by-word headline reveals, 3D tilt cards with a glow, bloom + vignette.

## Edit your content

Everything you type lives in **`src/lib/content.ts`**: services, prices, projects, process,
WhatsApp number, social links and city. Anything still in `[BRACKETS]` shows on the site in
coral so you can't miss it.

## Run it

```bash
npm install
cp .env.example .env.local   # then add your Gmail App Password
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

Deploy to Vercel as-is. Set `SMTP_USER`, `SMTP_PASS` (and optionally `NOTIFY_EMAIL`) in the
project's environment variables.

## How it's built

- `src/components/scene/World.tsx` — every 3D object, plus `CameraRig` (one pose per section).
- `src/lib/scroll.ts` — measures sections and turns scroll position into a "journey" value
  the camera follows. Tall sections (Work) hold the camera while the ring turns.
- `src/components/scene/Experience.tsx` — the `<Canvas>`; drops bloom and antialiasing and
  lowers resolution on phones / low-power devices; falls back to a gradient without WebGL.
- Respects `prefers-reduced-motion` (no smooth scroll, no cursor, instant camera).

## Contact form (`src/app/api/enquiry/route.ts`)

- No credentials in code: reads `SMTP_USER` / `SMTP_PASS` from the environment only.
- All user input is HTML-escaped before it goes into the email.
- Hidden honeypot field + 5 briefs per IP per 10 minutes.
- Only emails **you**; it no longer auto-sends to whatever address a visitor types
  (that could be abused to send spam from your Gmail).
- Returns real error codes, and the form shows an error with an email fallback instead of a
  fake "success".
