# TestiFlow

> Prep smarter. Get placed faster.

Mock interviews · Aptitude tests · Previous year company papers · Internship opportunities

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up Supabase
1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy your Project URL and anon key
3. Paste them into `.env.local`

### 3. Run the database migration
1. Open **Supabase Dashboard → SQL Editor**
2. Paste the contents of `supabase_migration.sql`
3. Click **Run**

### 4. Make yourself admin
After signing up, run this in the SQL editor (replace with your actual UUID from Authentication → Users):
```sql
update public.profiles set role = 'admin' where id = 'YOUR_UUID_HERE';
```

### 5. Create storage bucket
The SQL migration handles this, but verify in **Storage** that a `materials` bucket exists.

### 6. Start the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
testiflow/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── auth/
│   │   ├── actions.ts            # signIn, signUp, signOut server actions
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── callback/route.ts     # Email confirmation handler
│   ├── onboarding/page.tsx       # Post-signup profile setup
│   ├── dashboard/page.tsx        # Student home
│   ├── materials/
│   │   ├── page.tsx              # Browse all materials
│   │   ├── [id]/page.tsx         # Material detail + PDF viewer
│   │   └── upload/page.tsx       # Contributor upload form
│   ├── practice/page.tsx         # (Phase 2) Mock interviews + tests
│   ├── jobs/page.tsx             # (Phase 3) Internship listings
│   └── admin/
│       ├── materials/page.tsx    # Approve/reject uploads
│       └── contributors/         # Manage contributor requests
├── components/
│   └── layout/Sidebar.tsx
├── lib/supabase/
│   ├── client.ts                 # Browser client
│   └── server.ts                 # Server client
├── types/database.ts             # TypeScript types
├── middleware.ts                 # Route protection + role guards
└── supabase_migration.sql        # Full DB setup — run once
```

---

## Roles

| Role | Can do |
|------|--------|
| `student` | Browse materials, bookmark, rate, take tests |
| `contributor` | Everything above + upload materials (pending approval) |
| `recruiter` | Post job/internship listings |
| `admin` | Approve materials, manage contributors, full access |

---

## Phase Roadmap

- **Phase 1 (current)** — Auth, onboarding, study materials hub
- **Phase 2** — AI mock interviews (Claude API), aptitude + coding tests
- **Phase 3** — Internship & placement portal, recruiter dashboard
