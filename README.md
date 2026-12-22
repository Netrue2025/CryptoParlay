# CryptoParlay

CryptoParlay is a copy trading, wallet, and referral platform based on the product requirements in `Copy-Trading-Referral-Platform-PRD-2 (1).docx`.

## Stack

- Next.js App Router and TypeScript web app with an installable PWA
- NestJS API for accounts, wallet and finance flows, copied signals, referrals, support, and admin tools
- MongoDB-backed backend configuration; see `backend/.env.example`

## Run locally

```bash
npm install
npm run dev
```

Run the API separately:

```bash
cd backend
npm install
npm run start:dev
```

For production, set `ACCOUNT_API_URL` on the frontend deployment to the backend's HTTPS origin (no `/auth` path). The frontend sends account requests through its same-origin `/api/account` proxy, which keeps session cookies first-party; this server-side variable can be configured without exposing the API host to browsers. Set `NEXT_PUBLIC_SITE_URL` to the deployed frontend origin for correct referral links. `NEXT_PUBLIC_API_URL` is only needed for local development when using a separate API host. See `.env.example` and configure backend values from `backend/.env.example`.

Create an account with the sign-up form, verify the email address, then sign in to access the dashboard. Account, balance, and transaction data are loaded from the configured API.

## Admin app

Open `https://your-frontend.example.com/admin` using the deployed frontend domain and sign in with an admin account. The initial super-admin credentials are the `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` values configured in the backend deployment environment; there are no built-in default credentials. After signing in as super admin, additional admins can be created under **Admin access**.

The admin install link opens `https://cryptoparlay-production.up.railway.app/admin`, separate from the user app at `https://cryptoparlay.app`. Install each from Chrome or Samsung Internet to keep both app icons and push subscriptions on the same phone. Admin alerts are delivered to the signed-in admin account's subscription; user alerts go to the signed-in user account's subscription. To point the install link elsewhere, set `NEXT_PUBLIC_ADMIN_PWA_URL` on the frontend deployment to the full admin `/admin` URL.

Admins with wallet management access can add multiple deposit address and network pairs under **Wallets**. When a user continues to the deposit address step, the server randomly selects one configured pair and keeps it selected for that deposit request. The user submits the deposit to that address, and the deposit remains pending for admin review.

The referral commission rates and membership thresholds are intentionally awaiting product values, as specified in the PRD. Wallet, chain, trading provider, and store credentials also require environment configuration before production use.

## Design palette

- Midnight `#0B1220` — primary app background
- Deep navy `#111B2E` — cards and navigation
- Electric teal `#31D6C7` — primary actions and active states
- Signal green `#16C784` — positive market movement
- Coral red `#EA3943` — negative market movement
- Cloud `#F4F7FB` — primary text on dark surfaces

EchoVest is used as the starter template; the current product name and interface identity are CryptoParlay.


The landing page iPhone 16 Pro frame is based on Apple product imagery. The frame file was sourced from [weirdapps/mockups](https://github.com/weirdapps/mockups); iPhone is an Apple trademark and this project is not affiliated with Apple.
