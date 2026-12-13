# Project Brief: Team Code Snippet & File Sharing Web App

## 1. Project Overview
A lightweight, collaborative web application (inspired by GitHub Gist and Pastebin) designed for small teams and friend groups to store, share, version-control, and download code snippets or multi-file mini-projects. 

The system leverages a **Serverless / Backend-as-a-Service (BaaS)** architecture to ensure zero infrastructure maintenance, high availability, and zero hosting costs under free-tier quotas.

---

## 2. Target Audience & Access Control
* **Primary Users:** Internal development teams, study groups, and close collaborators.
* **Access Model:** Authenticated team members can create, edit, and share snippets within their assigned teams, with optional public/protected shareable links for external viewing.

---

## 3. Core Functional Requirements

### 3.1 Code Storage & Structure
* **Single & Multi-file Support:** Users can paste a single code snippet or bundle multiple files (supporting folder-like path naming such as `src/utils/helper.js`) under a single project/snippet entry.
* **Syntax Highlighting:** Automatic language detection and clean, VS Code-grade syntax highlighting without line-number copy interference.

### 3.2 Copy & Export Capabilities
* **One-Click Copy:** Copy raw code directly from state via the Clipboard API (ensuring clean formatting).
* **Single File Download:** Export individual files with their appropriate file extensions.
* **Project ZIP Download:** Client-side bundling of all files within a selected snippet version into a single `.zip` archive.

### 3.3 Security & Lifecycle Management
* **Expiration (TTL):** Optional self-destruct timers (e.g., 1 hour, 24 hours, 7 days, or custom timestamp) that automatically invalidate access upon expiration.
* **Password Protection:** Optional password lock on shared links, verified server-side before any file content is transmitted to the client.

### 3.4 Version Control (History)
* **Immutable Snapshots:** Every update creates a new sequential version (`v1`, `v2`, `v3`, ...) with an optional commit/change note, allowing team members to view, copy, or download previous versions at any time.

---

## 4. Technical Architecture (BaaS Stack)

| Layer | Technology | Hosting / Provider | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | Vercel / Cloudflare Pages | UI rendering, client-side ZIP generation, and server-side gatekeeping. |
| **Styling & UI** | Tailwind CSS + shadcn/ui | — | Responsive, clean developer-focused interface. |
| **Database & Auth** | PostgreSQL + Supabase Auth | Supabase (Free Tier) | User authentication (GitHub/Email), relational storage, and Row Level Security (RLS). |
| **Server-Side Logic** | Next.js Server Actions / API Routes | Vercel Serverless | Password hash verification, expiration checks, and fetching protected payloads. |
| **Syntax Highlighting** | Shiki | — | Server-side syntax highlighting with zero client-side bundle bloat. |
| **Client Bundling** | JSZip + FileSaver.js | — | In-browser `.zip` creation to minimize server bandwidth. |

---

## 5. High-Level Database Schema

1. **`teams` & `team_members`**
   * Manages workspace groups and role-based permissions (`owner`, `editor`, `viewer`).
2. **`snippets`**
   * `id` (UUID), `slug` (Short URL identifier), `owner_id`, `team_id`
   * `title`, `description`, `visibility` (`private`, `team`, `public_link`)
   * `password_hash` (Nullable), `expires_at` (Nullable timestamp)
3. **`snippet_versions`**
   * `id`, `snippet_id`, `version_number` (Integer), `commit_message`, `created_by`, `created_at`
4. **`snippet_files`**
   * `id`, `version_id`, `filename` (e.g., `index.ts`), `language`, `content` (Text)

---

## 6. Security Strategy
* **Row Level Security (RLS):** Database policies strictly enforce that only authorized team members can read/write private team snippets.
* **Server-Side Gatekeeper:** For password-protected or expiring snippets, direct client queries are restricted. A Next.js Server Action validates `expires_at > now()` and verifies the submitted password against `password_hash` before returning file contents.

---

## 7. Phased Implementation Roadmap
* **Phase 1 (MVP Foundation):** Setup Next.js + Supabase, configure Authentication, create database tables, and implement basic single/multi-file creation and viewing with Copy/Download buttons.
* **Phase 2 (Team & Versioning):** Implement team creation/invites, RLS policies, and immutable version history switching.
* **Phase 3 (Security & Polish):** Add password protection, link expiration timers, automated cleanup jobs for expired records, and UI refinements.