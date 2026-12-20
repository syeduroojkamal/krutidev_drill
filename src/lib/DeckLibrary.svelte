<script lang="ts">
  import { getDeckReviewCounts } from './input'
  import type { AppState, DeckDefinition } from './types'

  let {
    activeDecks,
    availableDecks,
    reviews,
    onAdd,
    onRemove,
    onStudy,
  }: {
    activeDecks: readonly DeckDefinition[]
    availableDecks: readonly DeckDefinition[]
    reviews: AppState['reviews']
    onAdd: (deck: DeckDefinition) => void
    onRemove: (deck: DeckDefinition) => void
    onStudy: (deck: DeckDefinition) => void
  } = $props()

  let activeDecksWithCounts = $derived(
    activeDecks.map((deck) => ({
      ...deck,
      reviewCounts: getDeckReviewCounts(deck.cards.map((card) => card.id), reviews, Date.now()),
    })),
  )
</script>

<section class="page-section" aria-labelledby="library-title">
  <div class="section-heading">
    <div>
      <p class="eyebrow">Your practice library</p>
      <h1 id="library-title">Choose a lesson. Build a rhythm.</h1>
      <p class="section-copy">
        Build confidence with focused keyboard rows, then practice everyday words across the keyboard.
      </p>
    </div>
    <span class="count-pill">{activeDecks.length} {activeDecks.length === 1 ? 'lesson' : 'lessons'} added</span>
  </div>

  {#if activeDecks.length > 0}
    <div class="deck-grid" aria-label="Lessons in your library">
      {#each activeDecksWithCounts as deck (deck.id)}
        <article class="deck-card deck-card-active">
          <div class="deck-card-top">
            <span class="row-label">{deck.title}</span>
            <span class="card-count">{deck.cards.length} words</span>
          </div>
          <h2>{deck.title}</h2>
          <p>{deck.description}</p>
          <p class="deck-progress-counts">
            {deck.reviewCounts.newCount} new · {deck.reviewCounts.dueCount} due
          </p>
          <div class="deck-card-actions">
            <button class="button button-primary" type="button" onclick={() => onStudy(deck)}>
              Study lesson
            </button>
            <button
              class="button button-quiet"
              type="button"
              aria-label={`Remove ${deck.title} from your library`}
              onclick={() => onRemove(deck)}
            >
              Remove
            </button>
          </div>
        </article>
      {/each}
    </div>
  {:else}
    <div class="empty-state">
      <p class="empty-state-mark" aria-hidden="true">क</p>
      <h2>Your library is ready for its first lesson</h2>
      <p>Add one of the starter lessons below to start practicing.</p>
    </div>
  {/if}

  <div class="available-heading">
    <div>
      <h2>Ready-to-add lessons</h2>
      <p>Start with row-focused lessons or choose a mixed topic for everyday vocabulary.</p>
    </div>
  </div>

  {#if availableDecks.length > 0}
    <div class="deck-grid" aria-label="Available lessons">
      {#each availableDecks as deck (deck.id)}
        <article class="deck-card">
          <div class="deck-card-top">
            <span class="row-label">{deck.title}</span>
            <span class="card-count">{deck.cards.length} words</span>
          </div>
          <h2>{deck.title}</h2>
          <p>{deck.description}</p>
          <button class="button button-secondary add-deck-button" type="button" onclick={() => onAdd(deck)}>
            <span aria-hidden="true">+</span>
            Add lesson
          </button>
        </article>
      {/each}
    </div>
  {:else}
    <p class="all-added-note">You’ve added every available starter lesson.</p>
  {/if}
</section>
