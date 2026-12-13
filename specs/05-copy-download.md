# Copy and Download

## User Flow and Edge Cases

- A viewer selects a readable version.
- Copy copies raw file text using the Clipboard API.
- Individual download exports the original filename and extension.
- ZIP download bundles all files in the selected version and preserves folders.
- Unsupported languages fall back to plain text highlighting.

## Zod Data Contract

No additional user input contract is required. The export API consumes only authorized `SnippetFile[]` and `SnippetVersion[]` payloads.

## RLS and Security Rules

- Copy/download must use only authorized version payloads.
- Password and expiration gates apply before copy/export payload availability.
- A ZIP must never include files from a different version or unauthorized snippet.

## Acceptance Criteria

- **Given** a readable file, **when** copy is activated, **then** raw content is copied.
- **Given** a readable file, **when** individual download is activated, **then** a file with the original name and extension is downloaded.
- **Given** a readable multi-file version, **when** ZIP download is activated, **then** all selected files and folder paths are included.
- **Given** an unauthorized or expired snippet, **when** export is attempted, **then** no payload is returned.

