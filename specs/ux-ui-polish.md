# UX/UI Polish

## Intent

Make fakNoi feel like one polished developer tool: high-contrast, fast to scan, and quiet around the code. Keep every existing security gate, version snapshot, editor field, and Shiki server render in place.

## Design direction

The subject is a shared code drawer for a small team. The memorable element is the code well. Everything around it is a graphite work surface with 1px rules and one cobalt signal used only for the primary action and the active file tab.

Rejected alternatives: the earlier warm-clay palette, an acid-green terminal theme, and a stack of identical shadowed cards.

### Tokens

| Name | Light | Dark | Use |
| :--- | :--- | :--- | :--- |
| Paper | `#F3F5F8` | `#0F1218` | Page background |
| Ink | `#14181F` | `#E7EDF5` | Text |
| Card | `#FFFFFF` | `#171C24` | Header, lists, unlock card |
| Rule | `#D7DEE8` | `#2C3442` | 1px borders and dividers |
| Signal | `#1B4DFF` | `#8EACFF` | Primary button, active tab mark, focus ring |
| Muted | `#3E4A5C` | `#A7B3C4` | Secondary text |

### Type

- UI: Geist Sans, left aligned, sentence case.
- Code, filenames, and version labels: Geist Mono.
- No tracked-out all-caps labels.

### Layout

- Sticky header, full width, 1px bottom rule. Inner content is left aligned and capped near 64rem.
- Lists are divided rows, not floating cards.
- The unlock card and the 404 / 410 screens are the only centered compositions.
- Motion answers an action (copy confirmation, password reveal, file switch). Honor `prefers-reduced-motion`.

```
+--------------------------------------------------+
| FakNoi    Snippets    [Team v]     [New snippet] |
+--------------------------------------------------+
| Title                                            |
| [Private] [Expires in 2h]  [v2 v]  [Download ZIP]|
| [index.ts] [utils.ts]                            |
| filename   typescript   12 lines   Copy Download |
| code well                                        |
+--------------------------------------------------+
```

## Scope

### 1. Design system and layout

- Replace the neutral grayscale tokens in `app/globals.css` with the palette above. Theme follows the `dark` class on `html`.
- First visit follows `prefers-color-scheme`. A header toggle stores `theme` as `light` or `dark` in `localStorage`.
- Pair Geist Sans on the UI with Geist Mono on code, filenames, and version labels.
- Protected routes render one responsive header:
  - Wordmark and a Snippets link.
  - Team select: Personal goes to `/dashboard`; a team goes to `/teams/[slug]`.
  - Signed-in label.
  - Primary **New snippet** link to `/snippets/new`, visible without opening the menu.
  - Theme toggle.
  - Below the `md` breakpoint, a menu button shows and hides the Snippets link and team select. The primary action stays in the bar.
- Dashboard snippet list shows a skeleton with accessible name "Loading snippets" while the route loads.
- Snippet viewer shows a skeleton with accessible name "Loading code" while the route loads.
- When the signed-in user has no snippets, the dashboard shows an empty state with the heading "No snippets yet" and a **New snippet** action. This is an invitation to create, not an apology.

### 2. Snippet viewer (`/snippets/[slug]`)

- Keep `FileViewer` as an async Server Component. Shiki still runs on the server (`github-light` and `github-dark` so the well follows the theme). The client never receives a highlighter bundle.
- **File navigation:** a client tab bar switches among server-rendered file panels. The first file is selected. With more than 4 files, replace the tab bar with a collapsible file list labeled "Show files" / "Hide files". Switching files does not refetch and does not unmount the highlighted HTML; inactive panels are hidden.
- **File header:** filename (mono), language badge, line count (`1 line` / `N lines`), **Copy**, and **Download**.
- **Copy:** writes the raw file content. On success the control reads "Copied!" and shows a check for 2 seconds, then returns to "Copy". Failure reads "Copy failed".
- **Download** still downloads that file only.
- **Snippet bar:** title, visibility pill (`Private`, `Team`, `Public link`), expiration text, version select, and a primary **Download ZIP** button.
- Version options include the version number, UTC timestamp, and commit note when one exists. Example: `v2, Dec 2, 2026 15:30 UTC, fix types`. A missing note omits the trailing clause.
- Expiration text, given the page's current time:
  - no `expires_at`: "No expiration"
  - already past: "Expired"
  - otherwise the largest fitting unit: "Expires in 3d", "Expires in 2h", or "Expires in 45m" (minimum "Expires in 1m")
- An expired authenticated snippet renders the 410 screen and does not query file contents.
- The public unlock flow stays a server action. After a successful unlock, the same file navigation, copy, download, and ZIP controls are available. Highlighting stays on the authenticated server viewer so password-gated HTML is not injected into the client.

### 3. Password gate and error screens

- Protected public links show one centered card, "Unlock snippet".
- The password field starts masked. **Show password** / **Hide password** toggles `type` between `password` and `text` and does not submit the form.
- Enter in the field submits the form.
- An empty password shows inline alert "Enter a password" and does not call the unlock action.
- A failed unlock shows the server message (including "Invalid password") in the same alert and still does not render files.
- `app/not-found.tsx` and a missing snippet use a 404 screen: heading "Page not found", short explanation, **Back to dashboard**.
- An expired link uses a 410 screen: heading "This link has expired", short explanation, **Back to dashboard**. The screen does not include the snippet title or file contents.
- The App Router has no `gone()` status helper. These screens are the user-visible 404 and 410 states. Public metadata responses stay title-free for expired and unknown slugs.

### 4. Surfaces that share the system

Landing, sign-in, snippet editor, and team creation use the same tokens, 1px borders, type pairing, and primary button. Copy that tests already assert stays: "Sign in", "Continue with GitHub".

## Non-goals

- No changes to RLS, password hashing, rate limits, ZIP construction, or cleanup cron.
- No new share payload fields such as `expires_at` on public metadata.
- No client-side Shiki.
- No sign-out flow in this pass.

## Acceptance criteria

- **Given** a file header, **when** Copy succeeds, **then** the button reads "Copied!" until 2 seconds pass, **then** it reads "Copy" again.
- **Given** two or more files and at most four, **when** the viewer opens, **then** the first file is shown and the others are hidden, **and when** another tab is chosen, **then** only that file is shown.
- **Given** five or more files, **when** the viewer opens, **then** there is no tab bar, **and when** "Show files" is used and a filename is chosen, **then** that file is shown and the list can be collapsed with "Hide files".
- **Given** a snippet version with a commit note and timestamp, **when** the version menu is rendered, **then** the option text includes the version, UTC time, and note.
- **Given** visibility and an expiration timestamp, **when** the snippet bar renders, **then** it shows the matching pill and the countdown phrase for the supplied current time.
- **Given** the dashboard has no snippets, **when** it renders, **then** the empty state offers "New snippet".
- **Given** a loading route, **when** the skeleton renders, **then** it exposes "Loading snippets" or "Loading code".
- **Given** the password field is masked, **when** "Show password" is pressed, **then** the field becomes text, **and when** "Hide password" is pressed, **then** it is masked again.
- **Given** an empty password, **when** the form is submitted with Enter, **then** the alert reads "Enter a password" and unlock is not called.
- **Given** a wrong password, **when** unlock fails, **then** the alert shows the server message and no file content is rendered.
- **Given** a narrow header, **when** "Open menu" is pressed, **then** the mobile navigation is shown, **and when** "Close menu" is pressed, **then** it is hidden. "New snippet" remains available in the bar.
- **Given** the theme toggle, **when** it is pressed, **then** `html` gains or loses `dark` and `localStorage.theme` matches.
- **Given** an unknown route or missing snippet, **when** the 404 screen renders, **then** "Back to dashboard" points at `/dashboard`.
- **Given** an expired snippet, **when** the 410 screen renders, **then** it tells the reader the link has expired and links to `/dashboard` without showing files.
