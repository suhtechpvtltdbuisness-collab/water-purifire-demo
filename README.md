# PureSpring — Premium 3D-style Water Purifier Store

A Vercel-ready React JavaScript and Tailwind CSS port of the PureSpring website. It retains the premium navy/aqua theme, photorealistic product artwork, interactive pointer-driven perspective, and the two retail/wholesale ordering journeys. The 3D effect is rendered imagery plus CSS transformations, not a WebGL model.

## Stack

- React 18 (JavaScript + JSX)
- Vite 5
- Tailwind CSS 3 with small custom CSS for dimensional effects
- Vercel Node.js serverless function (optional)
- Supabase PostgreSQL via REST (optional)
- Local browser storage for demo cart and demo order summaries
- Optimized WebP assets included in the source

## Quick start

Use a supported Node.js version (20 or newer) and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. No API credentials are needed for demo mode. The product search, filters, sorting, shopping cart, checkout, bulk quotation forms and request history work. Only non-sensitive request summaries are retained locally; contact information is not sent.

To create a production bundle and run tests:

```bash
npm test
npm run build
npm run preview
```

## Deploy to Vercel (demo mode)

1. Extract the ZIP archive.
2. Create a Git repository using the contents of the extracted project directory (where `package.json` is located). Commit the source; do not commit environment secrets, `node_modules`, or `dist`.
3. In Vercel, create a New Project and import your repository.
4. Set the Framework Preset to **Vite**, and confirm the project root contains `package.json`.
5. Use the following settings (the included `vercel.json` declares them):

   | Setting | Value |
   | --- | --- |
   | Install Command | `npm install` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Environment variable (optional) | `VITE_ORDER_MODE=demo` |

6. Click Deploy. The resulting site serves the compiled React SPA.

Or, from the project directory using the Vercel CLI:

```bash
npx vercel
# Follow prompts, then deploy production when ready:
npx vercel --prod
```

Official instructions: https://vercel.com/docs/frameworks/frontend/vite and https://vercel.com/docs/functions/runtimes/node-js.

## Enable real, server-backed order requests (optional)

The included API is independently deployable on Vercel. It validates each submission, recalculates pricing on the server and stores a request with a pending-review status.

1. Create a Supabase project.
2. In its SQL editor, execute `supabase/schema.sql`. This creates the `purespring_orders` table with row-level security enabled and no direct client access.
3. Open your Vercel project's Environment Variables and add:

   | Variable | Value |
   | --- | --- |
   | `VITE_ORDER_MODE` | `server` |
   | `SUPABASE_URL` | Your Supabase project URL, e.g. `https://abc.supabase.co` |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your secret server-only service role key |

   Never put the service role key in a `VITE_` environment variable, client source or public Git repository.

4. Redeploy after changing environment variables. The browser uses `/api/orders` for requests and history, backed by the Supabase table.
5. Submit a test retail and bulk order using test details; confirm the rows are visible in your Supabase Table Editor. Confirm request history works in the same browser and is empty in a separate browser session.

For local server-backed development, install/use the Vercel CLI and run `npx vercel dev` with your development environment variables. Plain `npm run dev` only serves the frontend.

Server mode uses a random HttpOnly, Secure, SameSite session cookie. Customers can access their own order summaries in that browser; the raw token is not stored in the database. This is a session-based request portal, not a full login/account system. Clearing cookies or changing devices will lose history access in the new session. The merchant can review records in the Supabase Table Editor.

## Project structure

```text
PureSpring-React/
├── api/
│   └── orders.js               Vercel Node function
├── public/
│   └── images/                 hero and six optimized product illustrations
├── server/
│   ├── orderDatabase.js        Server-only Supabase REST adapter
│   └── orderHandler.js         Validation, secure session and order logic
├── src/
│   ├── components/
│   │   ├── Shared.jsx          Logo, buttons and accessible modal
│   │   ├── Storefront.jsx      Header, hero, catalogue, wholesale, footer
│   │   └── Orders.jsx          Cart, checkout, quote, detail and history
│   ├── lib/
│   │   ├── store.js            Cart and utility helpers
│   │   ├── orderService.js     Demo or server mode switch
│   │   └── orderValidation.js  Shared validation and safe order summaries
│   ├── App.jsx
│   ├── catalog.js              Editable products and sample prices
│   ├── main.jsx
│   └── styles.css              Tailwind and custom 3D lighting/perspective
├── supabase/
│   └── schema.sql
├── tests/                      Automated cart, server validation, and UI smoke tests
├── .env.example
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

## Customize the store

- Products, specifications, category, price, MRP and image index: `src/catalog.js`.
- Brand, header text, hero, footer and wholesale content: `src/components/Storefront.jsx` and `src/components/Shared.jsx`.
- Theme tokens, breakpoints and typography: `tailwind.config.js`; 3D effects: `src/styles.css`.
- Form validation: `src/lib/orderValidation.js`.
- Replace product photographs inside `public/images/`. All provided visuals are illustrative original generated product imagery, not verified manufacturer photos.
- Edit product tags such as “Best seller”, prices, stock and specifications to reflect real business data.

## Before a public commercial launch

The current brand, catalogue, prices and images are placeholders. No real payment gateway, shipping-tax calculation, stock reservation, invoice generation, email notification or merchant admin dashboard is connected. The optional Supabase API records requests only; it does not automatically confirm or fulfill orders. Set up your actual catalogue, service policies, customer authentication if needed, merchant order management, abuse/rate limiting, privacy/data retention controls, and appropriate payment integration before launch.

Deployment and order storage on a live Vercel/Supabase account have not been performed. The included local build, automated React rendering, cart validation, server request and database-adapter tests are independent of live credentials. A fresh deployment starts with new data; the original ChatGPT Site's orders are not included or migrated.
# water-purifire-demo
