# KrishiHaat — Client

Next.js (App Router) frontend for **KrishiHaat**, the farm-to-home harvest pre-order platform.

- **Live URL:** TODO — add your deployed client URL here (e.g. `https://krishihaat.vercel.app`)
- **Server repo:** TODO — link your KrishiHaat server GitHub repository

## Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@krishihaat.com` | `Admin123` |
| Operator (verified) | `operator@krishihaat.com` | `Operator123` |
| User (buyer) | `user@krishihaat.com` | `User123` |

## Key features

Public home / batches / batch details / about / AI assistant pages, BetterAuth
email-password + Google login, role-based dashboards (user, operator, admin),
SSLCommerz checkout redirect + payment result pages, server-side search/filter/sort/
pagination on `/batches`, an interactive Three.js 3D hero (orbiting fruits, terraced
fields, mouse parallax), 3D inner-page banners, pointer-tilt cards, Motion animations,
toasts, dark/light mode,
Bangla/English toggle, invoice PDF download.

## Run locally

```bash
cp .env.example .env.local   # fill in values; secrets stay server-side
npm install
npm run dev                  # http://localhost:3000
```

Environment variables are documented in `.env.example`. Only `NEXT_PUBLIC_API_URL`
is exposed to the browser; `MONGODB_URI`, `BETTER_AUTH_SECRET` and Google secrets
are used only in Next.js server routes (BetterAuth).

## npm packages

`next`, `react`, `react-dom`, `better-auth`, `mongodb`, `framer-motion`, `three`, `recharts`,
`react-hot-toast`, `lucide-react`; dev: `tailwindcss`, `@tailwindcss/postcss`, `daisyui`.
