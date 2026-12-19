# VaultSearch Answers

Use this template for your responses. Replace the comments or leave each answer on the matching line.

# VaultSearch Answers

Q1: I will add `README.md` to the root folder, or you can generate the project using the specifications in these answers and create/update a clean `README.md` as part of setup.

Q2: No existing Next.js app is in this repository yet (only `package.json` and the workflow `.md` files). Preserve `question.md`, `answer.md`, `tusk.md`, and the installed packages, and scaffold a clean Next.js (App Router) + TypeScript + Tailwind CSS project inside this root folder (`src/` directory enabled).

Q3: Use a lightweight custom session/cookie authentication system designed for both real login and instant portfolio demo evaluation:
- Include a one-click **Role Switcher** in the header (`ADMIN`, `MANAGER`, `VIEWER`) that switches the active server-verified demo session cookie.
- Also keep proper RBAC & workspace guards on every API route so switching roles immediately changes what the database query returns.

Q4: Use **MongoDB Atlas** (via `DATABASE_URL` in `.env` / `.env.local`). Do not require Docker or a local MongoDB service.

Q5: Use these environment variable names in `.env.example` (I will fill real values in `.env`):
- `DATABASE_URL` (MongoDB Atlas connection string)
- `AUTH_SECRET` (random secret for signing session cookies)
- `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` for local dev)

Q6: Yes, use **Prisma with the MongoDB provider** (`provider = "mongodb"`), with `@id @default(auto()) @map("_id") @db.ObjectId` on all models. Use **logical workspace isolation** via `workspaceId` on every relevant model and enforce it in every query—not separate databases per workspace.

Q7: Seed one demo workspace (`acme-corp`, name: `Acme Corp`) with 3 demo users:
- **Admin** (`role: ADMIN`, `department: "HR"`, full access to `PUBLIC`, `DEPT`, and `RESTRICTED` documents + `/admin/audit`).
- **Manager** (`role: MANAGER`, `department: "Engineering"`, access to `PUBLIC` and `DEPT` docs for Engineering only).
- **Viewer / Intern** (`role: VIEWER`, `department: "General"`, access to `PUBLIC` docs only).
Seed 6–8 realistic enterprise documents across `PUBLIC`, `DEPT`, and `RESTRICTED` visibility (e.g., Employee Handbook, Leave Policy, Engineering Architecture Guide, API Security Checklist, Q1 2026 Compensation & Salary Policy, Executive Budget Plan) so searching keywords like `"salary"`, `"policy"`, or `"security"` clearly shows different results per role.

Q8: Support **PDF (`.pdf`)**, **Markdown (`.md`)**, and **Plain Text (`.txt`)** in the initial implementation (using `pdf-parse` for PDFs and native UTF-8 decoding for MD/TXT).

Q9: Use **synchronous ingestion & chunking** inside the upload API (`POST /api/docs/upload`) and a **local MongoDB/Prisma pre-filtered search engine** (no external paid search service like Elastic/OpenSearch/Azure AI Search). Store denormalized `aclTags` and `workspaceId` on `DocChunk` so ACL filtering always happens at the database query layer before returning snippets.

Q10: Follow these strict UI/visual design preferences:
- **Theme:** Clean **Light Mode only** (no dark mode).
- **Color Consistency:** Crisp white/light-slate backgrounds (`#FFFFFF` / `#F8FAFC`), dark slate text, and a single consistent blue/indigo primary accent (`#2563EB` / `#1D4ED8`) with subtle semantic badges (`PUBLIC` green, `DEPT` amber/blue, `RESTRICTED` red).
- **Typography:** Clean sans-serif (`Inter` via `next/font/google`).
- **Responsiveness:** Must be fully responsive across **desktop, laptop, tablet, iPad, and mobile** viewports with no horizontal overflow or clipped headers. Use a wide desktop container (`max-w-[1680px]`) and compact, user-friendly forms/cards on mobile.

Q11: Yes, include a `prisma/seed.ts` script (runnable via `tsx prisma/seed.ts`) that populates the `acme-corp` workspace, the 3 demo users, realistic documents + chunks, and a few sample `SearchAuditLog` entries so the search console and Admin Audit Log dashboard look complete immediately.

Q12: No, do not use Docker or Docker Compose.

Q13: Keep testing lightweight for the initial build: rely on `npx tsc --noEmit`, `npm run lint`, and `npm run build` after every major step. You may optionally add a small standalone unit test for `acl.ts` / `chunker.ts` using **Vitest** if helpful, without bloating dependencies.