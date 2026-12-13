# Snippets and Immutable Versioning

## User Flow and Edge Cases

- An authenticated owner/editor creates a single or multi-file snippet.
- Every create produces `v1`.
- Every authorized edit produces a new sequential version with a complete file snapshot.
- Existing version/file rows are never updated or deleted.
- Duplicate filenames and traversal paths are rejected.

## Zod Data Contract

Use `createSnippetSchema` and `createVersionSchema` from `SPEC.md`.

Additional invariants:

- 1-200 files per version
- 255-character normalized filename maximum
- 1 MB maximum per file
- Unique normalized filename per version
- Future expiration timestamp when provided

## RLS and Security Rules

- Authenticated users may create private snippets they own.
- Team owners/editors may create team snippets.
- Team viewers may read but not mutate.
- Existing version/file rows deny update and delete operations.

## Acceptance Criteria

- **Given** valid creation input, **when** submitted, **then** a snippet and `v1` are committed atomically.
- **Given** duplicate or unsafe filenames, **when** submitted, **then** validation rejects the input.
- **Given** an authorized update, **when** submitted, **then** the next version number is inserted and prior rows remain unchanged.
- **Given** a concurrent update, **when** both requests complete, **then** version numbers remain unique and sequential.

