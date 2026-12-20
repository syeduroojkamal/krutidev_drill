<script lang="ts">
  import { onMount } from 'svelte'
  import DeckLibrary from './lib/DeckLibrary.svelte'
  import ReviewSession from './lib/ReviewSession.svelte'
  import TypingPractice from './lib/TypingPractice.svelte'
  import { parseBackup, serializeBackup } from './lib/backup'
  import { DECK_CATALOG } from './lib/catalog'
  import { createEmptyState, loadAppState, saveAppState } from './lib/persistence'
  import { scheduleReview } from './lib/scheduler'
  import type { AppState, DeckDefinition, Rating } from './lib/types'
  import './app.css'

  type View = 'lessons' | 'study' | 'typing' | 'backup'

  let appState = $state<AppState>(createEmptyState())
  let theme = $state<'light' | 'dark'>('light')
  let view = $state<View>('lessons')
  let selectedDeckId = $state('')
  let isLoading = $state(true)
  let errorMessage = $state('')
  let statusMessage = $state('')
  let importInput = $state<HTMLInputElement | undefined>(undefined)

  let activeDecks = $derived(DECK_CATALOG.filter((deck) => appState.activeDeckIds.includes(deck.id)))
  let availableDecks = $derived(DECK_CATALOG.filter((deck) => !appState.activeDeckIds.includes(deck.id)))
  let selectedDeck = $derived(
    activeDecks.find((deck) => deck.id === selectedDeckId) ?? activeDecks[0]
  )

  onMount(() => {
    let mounted = true

    try {
      theme = localStorage.getItem('krutidev-drill-theme') === 'dark' ? 'dark' : 'light'
    } catch (error) {
      errorMessage = getErrorMessage(error)
    }
    applyTheme(theme)

    void loadAppState()
      .then((loadedState) => {
        if (!mounted) return
        appState = loadedState
        selectedDeckId = loadedState.activeDeckIds[0] ?? ''
      })
      .catch((error: unknown) => {
        if (mounted) {
          errorMessage =
            error instanceof Error
              ? error.message
              : 'Browser storage could not be opened. Your study progress may not be saved.'
        }
      })
      .finally(() => {
        if (mounted) isLoading = false
      })

    return () => {
      mounted = false
    }
  })

  function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'The requested action could not be completed.'
  }

  function applyTheme(nextTheme: 'light' | 'dark'): void {
    document.documentElement.dataset.theme = nextTheme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      nextTheme === 'dark' ? '#111713' : '#f5f4ef',
    )
  }

  function toggleTheme(): void {
    theme = theme === 'light' ? 'dark' : 'light'
    applyTheme(theme)

    try {
      localStorage.setItem('krutidev-drill-theme', theme)
      errorMessage = ''
    } catch (error) {
      errorMessage = `Theme changed, but its preference could not be saved: ${getErrorMessage(error)}`
    }
  }

  async function commitState(nextState: AppState): Promise<void> {
    await saveAppState($state.snapshot(nextState))
    appState = nextState
  }

  async function addDeck(deck: DeckDefinition): Promise<void> {
    if (appState.activeDeckIds.includes(deck.id)) return

    errorMessage = ''
    try {
      await commitState({
        ...appState,
        activeDeckIds: [...appState.activeDeckIds, deck.id],
      })
      selectedDeckId = deck.id
      statusMessage = `${deck.title} lesson added to your library.`
    } catch (error) {
      errorMessage = getErrorMessage(error)
    }
  }

  async function removeDeck(deck: DeckDefinition): Promise<void> {
    const confirmed = window.confirm(
      `Remove ${deck.title} from your library? Review history will be kept if you add it again.`,
    )
    if (!confirmed) return

    errorMessage = ''
    try {
      const activeDeckIds = appState.activeDeckIds.filter((deckId) => deckId !== deck.id)
      await commitState({ ...appState, activeDeckIds })
      selectedDeckId = activeDeckIds[0] ?? ''
      statusMessage = `${deck.title} removed. Its review history is retained.`
    } catch (error) {
      errorMessage = getErrorMessage(error)
    }
  }

  function studyDeck(deck: DeckDefinition): void {
    selectedDeckId = deck.id
    view = 'study'
    errorMessage = ''
    statusMessage = ''
  }

  async function recordReview(cardId: string, rating: Rating): Promise<void> {
    const nextState: AppState = {
      ...appState,
      reviews: {
        ...appState.reviews,
        [cardId]: scheduleReview(appState.reviews[cardId], rating, Date.now()),
      },
    }
    await commitState(nextState)
  }

  function exportBackup(): void {
    errorMessage = ''
    try {
      const blob = new Blob([serializeBackup(appState)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `krutidev-drill-backup-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      statusMessage = 'Backup exported.'
    } catch (error) {
      errorMessage = getErrorMessage(error)
    }
  }

  async function importBackup(event: Event): Promise<void> {
    const input = event.currentTarget
    if (!(input instanceof HTMLInputElement)) return
    const file = input.files?.[0]
    if (!file) return

    errorMessage = ''
    statusMessage = ''
    try {
      if (file.size > 2_000_000) {
        throw new Error('Backup files must be smaller than 2 MB.')
      }

      const importedState = parseBackup(await file.text())
      const confirmed = window.confirm(
        'Importing this backup will replace all current lesson selections and review progress on this browser. This cannot be undone. Continue?',
      )
      if (!confirmed) return

      await commitState(importedState)
      selectedDeckId = importedState.activeDeckIds[0] ?? ''
      statusMessage = 'Backup imported. Your previous local data was replaced.'
    } catch (error) {
      errorMessage = getErrorMessage(error)
    } finally {
      input.value = ''
    }
  }

  async function deleteAllLocalData(): Promise<void> {
    const hasLocalData = appState.activeDeckIds.length > 0 || Object.keys(appState.reviews).length > 0
    if (!hasLocalData) return

    const confirmed = window.confirm(
      'Delete all local study data? This removes every selected lesson and all flashcard ratings and schedules. After deletion, all starter lessons will return to Ready-to-add. This cannot be undone.',
    )
    if (!confirmed) return

    errorMessage = ''
    statusMessage = ''
    try {
      await commitState(createEmptyState())
      selectedDeckId = ''
      statusMessage = 'All local study data was deleted. Starter lessons are ready to add again.'
    } catch (error) {
      errorMessage = getErrorMessage(error)
    }
  }

  const navItems: { id: View; label: string; icon: string }[] = [
    { id: 'lessons', label: 'Lessons', icon: '01' },
    { id: 'study', label: 'Study', icon: '02' },
    { id: 'typing', label: 'Typing room', icon: '03' },
    { id: 'backup', label: 'Backup', icon: '04' },
  ]
</script>

<div class="app-shell">
  <header class="site-header">
    <button class="brand-button" type="button" onclick={() => (view = 'lessons')} aria-label="Kruti Dev Drill home">
      <span class="brand-mark" aria-hidden="true">क</span>
      <span class="brand-copy">
        <strong>Kruti Dev Drill</strong>
        <small>Hindi typing, one word at a time</small>
      </span>
    </button>
    <div class="header-actions">
      <span class="privacy-chip"><span aria-hidden="true">●</span> Saved on this device</span>
      <button
        class="theme-toggle"
        type="button"
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        onclick={toggleTheme}
      >
        {#if theme === 'light'}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.6 8.6 0 1 0 20.2 15.4Z" />
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </svg>
        {/if}
      </button>
    </div>
  </header>

  <nav class="main-nav" aria-label="Main navigation">
    {#each navItems as item (item.id)}
      <button
        class={`nav-button${view === item.id ? ' nav-button-active' : ''}`}
        type="button"
        aria-current={view === item.id ? 'page' : undefined}
        onclick={() => {
          view = item.id
          errorMessage = ''
          statusMessage = ''
        }}
      >
        <span class="nav-number">{item.icon}</span>
        {item.label}
      </button>
    {/each}
  </nav>

  {#if errorMessage}
    <div class="global-notice notice-error" role="alert">
      <span>{errorMessage}</span>
      <button class="notice-dismiss" type="button" onclick={() => (errorMessage = '')} aria-label="Dismiss error">
        ×
      </button>
    </div>
  {:else if statusMessage}
    <div class="global-notice notice-success" role="status">
      <span>{statusMessage}</span>
      <button class="notice-dismiss" type="button" onclick={() => (statusMessage = '')} aria-label="Dismiss message">
        ×
      </button>
    </div>
  {/if}

  <main>
    {#if isLoading}
      <div class="loading-state" role="status">Opening your local study library…</div>
    {:else if view === 'lessons'}
      <DeckLibrary
        {activeDecks}
        {availableDecks}
        reviews={appState.reviews}
        onAdd={addDeck}
        onRemove={removeDeck}
        onStudy={studyDeck}
      />
    {:else if view === 'study'}
      {#if selectedDeck}
        {#key selectedDeck.id}
          <ReviewSession
            deck={selectedDeck}
            reviews={appState.reviews}
            onReview={recordReview}
            onBack={() => (view = 'lessons')}
          />
        {/key}
      {:else}
        <section class="page-section">
          <div class="empty-state">
            <p class="empty-state-mark" aria-hidden="true">क</p>
            <h1>Add a lesson before you study</h1>
            <p>Choose a row-based lesson to begin your first review.</p>
            <button class="button button-primary" type="button" onclick={() => (view = 'lessons')}>
              Browse lessons
            </button>
          </div>
        </section>
      {/if}
    {:else if view === 'typing'}
      <TypingPractice />
    {:else}
      <section class="page-section backup-page" aria-labelledby="backup-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Your data stays yours</p>
            <h1 id="backup-title">Back up your study library</h1>
            <p class="section-copy">
              Export a JSON file to keep a copy of your lessons and review progress.
            </p>
          </div>
        </div>

        <div class="backup-grid">
          <article class="backup-card">
            <span class="backup-card-index">01</span>
            <h2>Export a backup</h2>
            <p>Download your lesson selections and review schedule as a versioned JSON file.</p>
            <button class="button button-primary" type="button" onclick={exportBackup}>
              Download backup
            </button>
          </article>
          <article class="backup-card">
            <span class="backup-card-index">02</span>
            <h2>Import a backup</h2>
            <p>
              Import replaces the current local data after a warning and confirmation. Invalid files
              are rejected.
            </p>
            <input
              bind:this={importInput}
              class="visually-hidden"
              type="file"
              accept="application/json,.json"
              aria-label="Choose a Kruti Dev Drill backup file"
              onchange={importBackup}
            />
            <button class="button button-secondary" type="button" onclick={() => importInput?.click()}>
              Choose backup file
            </button>
          </article>
          <article class="backup-card">
            <span class="backup-card-index">03</span>
            <h2>Delete all local data</h2>
            <p>
              Remove selected lessons, card ratings, and scheduling data from this browser. All
              starter lessons will return to Ready-to-add. This action cannot be undone.
            </p>
            <button
              class="button button-danger"
              type="button"
              disabled={
                appState.activeDeckIds.length === 0 && Object.keys(appState.reviews).length === 0
              }
              onclick={() => void deleteAllLocalData()}
            >
              Delete all local data
            </button>
          </article>
        </div>

        <aside class="origin-note">
          <span class="origin-note-icon" aria-hidden="true">i</span>
          <p>
            Browser data belongs to this site address. A backup is needed to move progress between
            localhost and a GitHub Pages site.
          </p>
        </aside>
      </section>
    {/if}
  </main>

  <footer class="site-footer">
    <span>Kruti Dev Drill</span>
    <span>No accounts. No server. Your practice stays in this browser.</span>
  </footer>
</div>
