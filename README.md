# FixMate Client

Next.js (App Router, TypeScript, Tailwind CSS) client for the FixMate repair
platform. Independent Git repository.

## Live URL

Placeholder: `https://fixmate-client.example.com`

## Purpose

The FixMate client is the browser frontend for the FixMate platform. It
provides role-aware dashboards (customer, technician, admin), service and
booking discovery, payment checkout redirects, and profile management with
ImgBB image uploads. All data access goes through the Express API using a
short-lived JWT obtained from the BetterAuth session (JWT bridge).

## Test credentials (placeholders)

Sign in with the seeded accounts (password: `FixMate@123`):

| Role    | Email                        | Notes                                   |
| ------- | ---------------------------- | --------------------------------------- |
| Admin   | `admin@fixmate.test`         | Full platform management                 |
| Technician | `arif.hossain@fixmate.test` / `tanvir.ahmed@fixmate.test` | Technician dashboards |
| Customer | `nusrat.jahan@fixmate.test` / `rahim.uddin@fixmate.test` | Customer dashboards |

## Key features

- **Dashboard shell** with collapsible sidebar, role-specific navigation,
  top bar with avatar/name/role badge, and sign out.
- **RoleGuard** — redirects unauthenticated users to sign-in (with
  `callbackUrl`) only after the session resolves; wrong-role users are sent
  to their own dashboard.
- **Status badges** for booking statuses (Requested, Accepted, In Progress,
  Completed, Rejected, Cancelled) and payment statuses (Paid, Unpaid).
- **Customer dashboard** — overview with stats cards and charts, bookings
  (desktop table / mobile cards) with cancel confirmation modal and Pay Now
  (Stripe Checkout redirect), payment history, and Stripe success/cancel
  pages.
- **Technician dashboard** — overview with stats cards and charts, Add
  Service (validated form + ImgBB upload), My Services (approval badge,
  availability toggle, edit modal that resets approval to pending, delete
  confirmation), and Manage Requests (status filter tabs; Accept/Reject for
  requested, Start Work for accepted, Mark Completed for in-progress).
- **Admin dashboard** — overview stats (Total Users, Total Technicians,
  Pending Services, Total Revenue) plus a bookings-by-status chart;
  user role management (own role locked); service approval review (default
  Pending filter, Approve/Reject with confirmation); read-only all-bookings
  monitor with status filter; transactions with total revenue.
- **Profile page** — edit name, phone, area, bio; email and role are
  read-only; photo upload via ImgBB.

## Commands

```bash
cp .env.example .env.local
npm install
npm run dev    # http://localhost:3000
npm run build
npm run lint
npm run typecheck
```

## npm packages used

Dependencies: `better-auth`, `lucide-react`, `mongodb`, `next`, `react`,
`react-dom`, `sonner`.

Dev dependencies: `@eslint/eslintrc`, `@tailwindcss/postcss`,
`@types/node`, `@types/react`, `@types/react-dom`, `eslint`,
`eslint-config-next`, `postcss`, `tailwindcss`, `typescript`.
