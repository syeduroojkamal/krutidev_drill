# Kruti Dev Key Memorizer — Plan

## Goal

Build a keyboard-first web app for learning Kruti Dev Hindi typing. It runs locally in a browser and can later be deployed as a static site on GitHub Pages. It has no accounts or application backend and keeps study progress on the user's device. Users can also practice typing Kruti Dev text without installing the font system-wide.

## Recommended approach

Use **Vite + the current stable Svelte + TypeScript**, without SvelteKit. The app has several interactive areas—lesson management, flashcard study, and typing practice—with state that must stay in sync. Svelte components and reactive state should make those screens easier to build and maintain than hand-managed DOM updates, without bringing in a server-side or full-stack framework. TypeScript helps keep the card data, scheduler, and import/export format reliable; Vite provides the local development server and bundles the font and other static assets. Keep the app client-only; no backend or server rendering is needed.

Configure Vite for GitHub Pages project-site base paths. Reference app assets through the configured base URL, and use client-side navigation that works on a static host without rewrite rules. IndexedDB data is scoped to an origin, so localhost progress will not automatically appear on the GitHub Pages origin; the JSON backup/import flow is the migration path.

Use **IndexedDB** for the deck and review state, with a versioned JSON export/import for backup and transfer. It is better suited than cookies to storing a collection of cards and progress; cookies are intended for small request-related data, and there is no server here that needs them.

### Font delivery

Prefer serving the font file from the app itself rather than relying on a third-party CDN. A remote font would add an internet dependency and may not be available when running locally. Research found examples of Kruti Dev WOFF files being self-hosted by typing apps, but those examples do not establish redistribution rights or identify a canonical, trustworthy CDN. The user confirmed permission to embed and redistribute the selected `k010.woff`; it is stored at `src/assets/krutidev010.woff` from the pinned source revision [`codewithmanohar/typing_test`](https://github.com/codewithmanohar/typing_test/tree/fa7824c4b50e9eb92dc9d96ec0df22d0f61a27c5). Vite will bundle it with a base-aware URL for local use and GitHub Pages. Verify its expected Kruti Dev mapping in the app before relying on it for practice.

## Initial scope

1. **Lessons and decks**
   - Provide a deck library with ready-to-add lessons; initially include Home Row, Top Row, and Bottom Row decks.
   - Provide a clear action to add a lesson deck to the learner's study collection; additional pre-generated decks can be added later.
   - Each starter deck contains 10 one-word cards. Every Kruti Dev keystroke must use a physical key from that deck's row; shifted variants are allowed when the underlying physical key is on that row.
2. **Study**
   - Present one keyboard-oriented flashcard at a time.
   - Center the Hindi word as the main prompt, with the typed input shown beneath it in a visually distinct style.
   - Ask the learner to recall the Kruti Dev keystrokes; after any typing mistake, show the exact expected Kruti Dev key sequence as English keyboard characters.
   - For cards rated Easy on the previous review, show a subtle countdown timer. Give one second per required character keystroke; start the timer on the first keypress and do not add time for Shift.
   - Automatically rate clean answers Good and answers with any typing mistake Again. Timed-out Easy cards are rated Again, including when the learner finishes the word after time expires.
   - Use Space as the review action: after the word is complete, Space saves its automatic rating and advances directly to the next card. After a timeout, Space can skip the unfinished word; the learner can also finish typing before advancing.
   - Schedule the next review using an Anki-like ease/interval algorithm; keep scheduling logic separate and unit-testable.
   - Show due/new counts in the lesson library and a simple session progress indicator.
3. **Deck and progress**
   - Store selected starter lessons and per-card review/scheduling state locally in IndexedDB. Starter card definitions ship with the app.
   - Support JSON export and import with a schema version and validation.
   - Import replaces current local data only after a clear warning and explicit confirmation; report invalid files rather than silently accepting them.
4. **Typing practice**
   - Provide a focused editor that accepts raw Kruti Dev keystrokes and renders the typed sequence with a compatible bundled font, so the user does not need to install it.
   - Keep the source text/sequence available for editing and copying.
5. **Usability**
   - Optimize for a physical computer keyboard, with clear keyboard shortcuts and visible focus.
   - Use semantic HTML, accessible labels and focus behavior, responsive layouts, and reduced-motion-aware effects.
   - Keep the app responsive and usable at common desktop sizes; touchscreen support is not a goal for the first version.

## Engineering quality

- Use pnpm for dependency management and documented development commands.
- Use modern browser standards and strict TypeScript; avoid shortcuts that make input handling, persistence, or scheduling brittle.
- Add focused tests for scheduler rules, row-constrained card data, keyboard input/error hints, and timed Easy-card behavior; run relevant tests and the production build before calling the app complete.
- Verify both local development and a production build configured for a GitHub Pages subpath; keep deployment static with no backend requirement.

## Proposed implementation phases

1. Define and verify the Kruti Dev 010 key-row mapping, curate 10 valid words for each starter deck, and verify the selected font's mapping in-browser.
2. Set up the Vite + Svelte + TypeScript project and a small accessible desktop-first shell.
3. Implement and test the lesson/card model, review scheduler, and versioned data format.
4. Build lesson management, centered typing review flow, keyboard controls, subtle timer for previously Easy-rated cards, and local persistence.
5. Add validated JSON import/export with replacement warning/confirmation and user-facing error states.
6. Add the typing practice area and bundle the approved Kruti Dev font.
7. Verify the core flow, persistence across reloads, import/export round-trip, timer and error-hint behavior, and local development instructions.

## Verification note

- Catalog tests enforce each starter answer's physical keyboard row. Browser verification confirmed the bundled font loads and is applied to the review and free-typing text. Validate any newly added word lists against the selected font mapping before release.

## Working defaults if not specified

- Start with ready-to-add Home Row, Top Row, and Bottom Row decks, each containing 10 words.
- Shifted variants are allowed when their physical key is on the lesson's row.
- Cards show a complete Hindi word on the prompt side and its Kruti Dev keystrokes as the answer.
- Use Good and Again automatically with an SM-2-style scheduler; retain the scheduler as a replaceable, tested module.
- Import replaces all current local data only after a clear warning and explicit confirmation.
- The typing area renders raw Kruti Dev keystrokes; Unicode conversion is out of the initial scope.
- A redistribution-compatible license does not by itself guarantee Kruti Dev compatibility. The exact font's glyph mapping must be checked separately; do not substitute a generic Hindi font.
