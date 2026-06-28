# TestiFlow

> **Prep smarter. Get placed faster.**

A full-stack placement preparation and opportunities platform built for engineering students in India. TestiFlow combines study resources, coding practice, AI-powered mock interviews, resume building, personalized roadmaps, and real job/internship listings — all in one place.

**Live:** [testiflow-henna.vercel.app](https://testiflow-henna.vercel.app)

---

## Features

### Study Hub
- Domain-wise learning resources across Web Development, AI/ML, Data Science, Core CS, Cloud & DevOps, Cybersecurity, and Mobile
- Video (YouTube embed), PDF, article, and notes support
- Filter by domain, topic, difficulty, and resource type
- Contributor upload system with admin approval flow
- Bookmark resources and track view counts

### Coding Ground
- Monaco Editor (VS Code in the browser) with syntax highlighting
- Support for C, C++, Java, Python, and JavaScript
- Problem set with DSA and company-specific problems (TCS, Infosys, etc.)
- Auto-grading via Judge0 API with pass/fail per test case
- Submission history with per-problem status tracking (solved / attempted / untried)
- Free playground with custom stdin for open-ended coding

### AI Mock Interviews
- HR/Behavioral mode — voice-based, Groq Whisper transcription, like a real recruiter call
- Technical mode — text-based, CS fundamentals and domain-specific questions
- 5 questions per session, AI-generated fresh every time (Llama 3.3 via Groq)
- Detailed end-of-session report: overall score, strengths, areas to improve, per-question feedback

### Resume Builder
- Structured form: Personal Info, Education, Experience, Projects, Skills
- Live ATS-friendly preview updates as you type
- AI-powered bullet point improvement (Groq Llama 3.3)
- Auto-saves to your account every second after typing stops
- PDF export — download exactly what you see in the preview

### Personal Roadmaps
- Two modes: structured form (domain + goal + level + timeline) or free-text prompt
- AI generates a week-by-week learning plan with specific topics and resource suggestions
- Save multiple roadmaps to your account
- Click any topic to mark it as done — progress tracked with a visual progress bar
- Completion celebration when all topics are finished

### Opportunities (Job & Internship Portal)
- Browse internship and placement listings filtered by type, remote, company
- Three application modes: one-click (resume attached), questions + cover letter, or external redirect
- Resume snapshot attached at time of application — frozen copy of what you submitted
- Recruiter dashboard — post listings, view applicants, shortlist/select/reject
- Admin approval for all listings before going live

### Admin Panel
- Approve/reject study materials uploaded by contributors
- Manage contributor access requests
- Approve/reject job listing submissions
- Approve/reject recruiter access requests (auto-flips user role to recruiter on approval)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Auth & Database | Supabase (PostgreSQL + Row Level Security) |
| Code Editor | Monaco Editor |
| Code Execution | Judge0 CE (public API) |
| AI — Questions & Reports | Groq API (Llama 3.3 70B) |
| AI — Voice Transcription | Groq API (Whisper Large v3 Turbo) |
| AI — Resume Improvement | Groq API (Llama 3.3 70B) |
| PDF Export | html2pdf.js |
| Deployment | Vercel |

---

## Getting Started (Local Development)

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account (free)
- A [Groq](https://console.groq.com) account (free)

### 1. Clone the repo
```bash
git clone https://github.com/ARCHITA-MAX/testiflow.git
cd testiflow
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env.local` file in the root:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set up the database
Run each of these SQL files in your Supabase SQL Editor (in order):
1. `supabase_migration.sql` — core tables (profiles, materials, bookmarks)
2. `coding_ground_migration.sql` — problems and submissions
3. `jobs_migration.sql` — listings and applications
4. `interview_migration.sql` — mock interview sessions
5. `roadmap_migration.sql` — personal roadmaps

### 5. Make yourself admin
After signing up, run this in the Supabase SQL Editor (replace with your user UUID from Authentication → Users):
```sql
update public.profiles set role = 'admin' where id = 'YOUR_UUID_HERE';
```

### 6. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## User Roles

| Role | Permissions |
|---|---|
| `student` | Browse all content, apply to jobs, use all prep tools |
| `contributor` | Everything above + upload study materials (pending admin approval) |
| `recruiter` | Post job/internship listings, manage applicants for own listings |
| `admin` | Full access — approve materials, listings, contributors, recruiters |

---

## Project Structure

```
testiflow/
├── app/
│   ├── auth/               # Login, signup, forgot/reset password
│   ├── dashboard/          # Student home with stats
│   ├── materials/          # Study Hub — browse, upload, detail
│   ├── practice/           # Coding Ground + Mock Interviews
│   │   ├── problems/       # Problem list and Monaco editor
│   │   ├── playground/     # Free coding sandbox
│   │   └── interview/      # AI mock interview setup, session, report
│   ├── resume/             # Resume builder with live preview
│   ├── roadmap/            # Personal AI roadmaps with progress tracking
│   ├── jobs/               # Opportunity listings and detail pages
│   ├── recruiter/          # Recruiter dashboard and applicant management
│   ├── admin/              # Admin approval panels
│   ├── profile/            # User profile and role management
│   └── api/                # Server-side API routes (AI endpoints)
├── components/
│   ├── layout/Sidebar.tsx  # Responsive sidebar with mobile drawer
│   ├── resume/             # ResumePreview and ImproveButton
│   ├── jobs/               # ApplyButton and StatusButtons
│   └── interview/          # VoiceRecorder
├── lib/
│   ├── supabase/           # Browser and server Supabase clients
│   ├── resume-types.ts
│   ├── jobs-types.ts
│   ├── interview-types.ts
│   └── roadmap-types.ts
├── middleware.ts            # Route protection and role guards
└── types/database.ts       # Global TypeScript types
```

---

## About

Built by **Archita Agarwal** — pre-final year B.Tech student in AI & Data Science at Graphic Era (Deemed to be) University, Dehradun.

TestiFlow was built as a final-year project to solve a real problem: the fragmented experience of placement preparation in India, where students jump between multiple platforms for resources, practice, resume help, and job applications. TestiFlow brings all of this into one cohesive product.

---

## License

MIT