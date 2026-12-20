# Kruti Dev Drill

A keyboard-first Kruti Dev typing trainer with spaced-repetition flashcards. Study progress stays in this browser; the app has no accounts or application backend.

In a review, type the prompt and press **Space** to save and advance. Mistyped keys remain visible in the input; use Backspace to remove the last key. A clean answer is rated Good automatically; any typing mistake or timer timeout is rated Again. When an Easy card times out, you can finish the word or press Space to skip it; either way the rating is Again.

The typing room shows both the legacy Kruti Dev font rendering and a Unicode Hindi conversion. Unicode conversion uses [`@kovapdf/krutidev-unicode`](https://github.com/KovaPDF/krutidev-unicode), an MIT-licensed Kruti Dev 010 converter; its license notice is included in `dist/licenses/`.

## Requirements

- Node.js 22.12 or newer
- pnpm 12

## Run locally

```sh
pnpm install
pnpm dev
```

Vite prints the local URL after the development server starts.

## Quality checks

```sh
pnpm test
pnpm check
pnpm build
```

## Study data

Review progress is saved in IndexedDB for the current browser origin. Data on `localhost` is separate from data on a deployed site, and browser storage can be cleared by the user or browser. Export a JSON backup regularly to move or protect study progress. Import replaces the current local progress after confirmation.

The Backup tab can delete all local study data, including selected lessons, flashcard ratings, and scheduling history. After deletion, all starter lessons are ready to add again. Deletion requires confirmation and cannot be undone.

## GitHub Pages

The app is a static Vite build. For a project site, build with the repository owner and repository name so Vite prefixes asset URLs correctly:

```sh
GITHUB_PAGES=true GITHUB_REPOSITORY=OWNER/REPOSITORY pnpm build
```

For a user or organization site served from the domain root, use the default build instead. Deploy the contents of `dist/` to GitHub Pages. Remember that each deployed origin has its own IndexedDB; use the backup export/import to transfer data.

## Kruti Dev font

The selected `k010.woff` font is bundled locally and served by the app, so users do not need to install it. Its redistribution is based on the permission confirmed for this project; do not assume that permission covers other Kruti Dev font files or versions.

## Stack

Svelte 5, TypeScript, Vite, and Vitest. The app is a client-side static site; IndexedDB provides local persistence without a server-side data service.
