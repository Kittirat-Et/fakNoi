# Warm-clay interface refresh

## Intent

Give fakNoi a cohesive, minimal, warm visual identity that makes its code-sharing workflow feel clear and welcoming.

## Goals

- Apply one warm-clay visual system across the landing, authentication, dashboard, snippet creation/editing/viewing/sharing, and team creation/detail surfaces.
- Improve hierarchy, spacing, and consistency of existing navigation, forms, actions, and empty states.
- Preserve readable, high-contrast code presentation and support narrow screens.

## Non-goals and anti-goals

- Do not change data, permissions, routing, or snippet workflows.
- Do not add a new component library or decorative gradients, heavy shadows, or unnecessary UI chrome.

## Constraints

- Build on the existing Next.js, Tailwind, and CSS-variable setup.
- Retain existing actions and content, except for small clarity improvements to existing UI copy.
- Keep accessible labels, keyboard focus, and sufficient text/control contrast.

## Approaches

- **Whole-app warm refresh (chosen):** Establish shared warm visual foundations and apply them to the main app surfaces, including team screens. This best matches the request for an overall look and avoids inconsistent pages.
- **Dashboard and editor only:** More contained, but leaves public and authentication surfaces disconnected.
- **Palette only:** Lowest effort, but does not address the existing hierarchy and form-scanning experience.

## Design direction

Use the selected **Warm clay** direction: warm oat/ivory surfaces, deep warm-charcoal text, restrained terracotta for primary actions, and warm umber borders (`#93806d`) that keep control boundaries distinct. Keep layouts minimal and let spacing and typography provide hierarchy; use cards sparingly. Preserve the existing dark, high-contrast code treatment.

## Builder decisions

The implementation may refine shared styling and existing page/component structure as needed, while keeping the current product behavior and information architecture. It should make the dashboard’s empty state and forms easier to scan without adding capabilities. Existing placeholder routes remain placeholders.

## Acceptance

- The included app surfaces feel like one warm, minimal product on desktop and mobile.
- Existing navigation and snippet actions remain available and behave as before.
- Text, controls, focus states, and code remain legible and accessible.
