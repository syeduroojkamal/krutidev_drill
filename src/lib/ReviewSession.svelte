<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import {
    getAutomaticRating,
    formatKeySequence,
    getSessionCardIds,
    getTimerBudgetMs,
    processKeypress,
    shouldTimeCard,
  } from './input'
  import type { AppState, DeckDefinition, Rating, WordCard } from './types'

  let {
    deck,
    reviews,
    onReview,
    onBack,
  }: {
    deck: DeckDefinition
    reviews: AppState['reviews']
    onReview: (cardId: string, rating: Rating) => Promise<void>
    onBack: () => void
  } = $props()

  let queue = $state(untrack(() => getSessionCardIds(
    deck.cards.map((card) => card.id),
    reviews,
    Date.now(),
  )))
  let queuePosition = $state(0)
  let typed = $state('')
  let typedKeyCorrectness = $state<boolean[]>([])
  let answerPosition = $state(0)
  let hintVisible = $state(false)
  let complete = $state(false)
  let saving = $state(false)
  let timedOut = $state(false)
  let mistakeCount = $state(0)
  let status = $state('')
  let storageError = $state('')
  let remainingMs = $state(0)
  let deadline = $state<number | null>(null)
  let timerInterval: number | undefined
  let timeoutHandled = $state(false)
  let inputElement = $state<HTMLInputElement | undefined>(undefined)
  let preparedCardId = ''
  let currentId = $derived(queue[queuePosition])
  let currentCard = $derived(deck.cards.find((card) => card.id === currentId))
  let currentReview = $derived(currentCard ? reviews[currentCard.id] : undefined)
  let isTimed = $state(false)

  $effect(() => {
    if (!currentCard || currentCard.id === preparedCardId) return

    preparedCardId = currentCard.id
    isTimed = shouldTimeCard(currentReview?.lastRating)
    resetAttempt()
    remainingMs = getTimerBudgetMs(currentCard.answer.length)
    void tick().then(() => inputElement?.focus())
  })

  onMount(() => {
    inputElement?.focus()
    return stopTimer
  })

  function stopTimer(): void {
    if (timerInterval !== undefined) {
      window.clearInterval(timerInterval)
      timerInterval = undefined
    }
  }

  function resetAttempt(): void {
    stopTimer()
    typed = ''
    typedKeyCorrectness = []
    answerPosition = 0
    hintVisible = false
    complete = false
    saving = false
    timedOut = false
    mistakeCount = 0
    status = ''
    storageError = ''
    remainingMs = 0
    deadline = null
    timeoutHandled = false
  }

  function startTimer(): void {
    if (!currentCard || !isTimed || timedOut || timerInterval !== undefined) return

    if (deadline === null) {
      deadline = performance.now() + getTimerBudgetMs(currentCard.answer.length)
    }

    if (deadline <= performance.now()) {
      remainingMs = 0
      handleTimeout()
      return
    }

    remainingMs = deadline - performance.now()
    timerInterval = window.setInterval(() => {
      if (deadline === null) return

      remainingMs = Math.max(0, deadline - performance.now())
      if (remainingMs === 0) {
        stopTimer()
        handleTimeout()
      }
    }, 100)
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (!currentCard || event.isComposing) return

    if (event.key === ' ') {
      event.preventDefault()
      if (complete || timedOut) void finishAndAdvance()
      return
    }

    if ((complete && event.key !== 'Backspace') || saving) return

    if (deadline !== null && performance.now() >= deadline && !timeoutHandled) {
      handleTimeout()
    }

    if (event.key === 'Backspace') {
      event.preventDefault()
      if (typed.length === 0) return

      const removedWasCorrect = typedKeyCorrectness.pop()
      typed = typed.slice(0, -1)
      if (removedWasCorrect) answerPosition -= 1
      if (complete) {
        complete = false
        startTimer()
      }
      status = ''
      return
    }

    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    handleCharacter(event.key)
  }

  function handleNativeInput(event: Event): void {
    const input = event.currentTarget as HTMLInputElement
    const inserted = input.value.startsWith(typed) ? input.value.slice(typed.length) : ''
    input.value = typed

    for (const character of inserted) {
      handleCharacter(character)
    }
  }

  function handleCharacter(character: string): void {
    if (!currentCard || (complete && character !== 'Backspace') || saving) return

    if (deadline !== null && performance.now() >= deadline && !timeoutHandled) {
      handleTimeout()
    }

    startTimer()

    const result = processKeypress(currentCard.answer, answerPosition, character)
    if (result.kind === 'ignored') {
      hintVisible = true
      status = 'That word is complete. Use Backspace to correct a mistake.'
      mistakeCount += 1
      return
    }

    typed += character
    if (result.kind === 'mistake') {
      typedKeyCorrectness.push(false)
      hintVisible = true
      status = `Mistake ${mistakeCount + 1}. The next key should be “${result.expected}”.`
      mistakeCount += 1
      return
    }

    typedKeyCorrectness.push(true)
    answerPosition = result.nextPosition
    if (result.complete) {
      complete = true
      stopTimer()
      status =
        timedOut || mistakeCount > 0
          ? 'Word complete. This review will be Again. Press Space to continue.'
          : 'Correct. This review will be Good. Press Space to continue.'
    } else {
      status = ''
    }
  }

  async function finishAndAdvance(): Promise<void> {
    if (!currentCard || saving || (!complete && !timedOut)) return

    saving = true
    const rating = getAutomaticRating(mistakeCount > 0, timedOut)
    storageError = ''
    try {
      await onReview(currentCard.id, rating)
      queuePosition += 1
      await tick()
      inputElement?.focus()
    } catch (error) {
      storageError =
        error instanceof Error ? error.message : 'The review could not be saved to browser storage.'
      status = 'Could not save this review. Press Space to retry.'
    } finally {
      saving = false
    }
  }

  function handleTimeout(): void {
    if (timeoutHandled || complete || !currentCard) return

    timeoutHandled = true
    timedOut = true
    hintVisible = true
    status = 'Time is up. Finish typing or press Space to skip. This review will be Again.'
  }

  function formatTime(milliseconds: number): string {
    return `${Math.ceil(milliseconds / 1000)}s`
  }

  function showSequence(card: WordCard): string {
    return formatKeySequence(card.answer)
  }
</script>

<section class="page-section review-page" aria-labelledby="review-title">
  <div class="section-heading review-heading">
    <div>
      <p class="eyebrow">{deck.title} lesson</p>
      <h1 id="review-title">Word by word</h1>
      <p class="section-copy">{deck.description}</p>
    </div>
    <button class="button button-quiet" type="button" onclick={onBack}>Back to lessons</button>
  </div>

  {#if queue.length === 0}
    <div class="empty-state review-empty">
      <p class="empty-state-mark" aria-hidden="true">✓</p>
      <h2>You’re all caught up</h2>
      <p>No new or due words in this lesson right now. Come back when the next review is due.</p>
      <button class="button button-secondary" type="button" onclick={onBack}>Choose another lesson</button>
    </div>
  {:else if currentCard}
    <article class="review-card" aria-label="Flashcard">
      <div class="review-progress">
        <span>Word {queuePosition + 1} of {queue.length}</span>
        {#if isTimed}
          <span class="timer-badge" aria-label={`Time remaining: ${formatTime(remainingMs)}`}>
            <span class="timer-dot" aria-hidden="true"></span>
            {formatTime(remainingMs)}
          </span>
        {:else}
          <span class="untimed-note">Untimed review</span>
        {/if}
      </div>

      <div class="word-prompt">
        <p class="eyebrow">Type this word in Kruti Dev</p>
        <h2 class="word-prompt-text kruti-font" aria-label={currentCard.word} aria-live="polite">
          {currentCard.answer}
        </h2>
        <p class="word-prompt-caption">
          {deck.keyRows === 'mixed'
            ? 'Use the full keyboard for this mixed lesson.'
            : `Focus: ${deck.keyRows.map((row) => `${row} row`).join(' + ')}.`}
        </p>
      </div>

      <div class="typing-answer">
        <label class="field-label" for="review-input">Your keystrokes</label>
        <input
          bind:this={inputElement}
          id="review-input"
          class={`review-input kruti-font${mistakeCount > 0 ? ' has-mistake' : ''}`}
          value={typed}
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          aria-describedby="review-instructions review-feedback"
          aria-label={`Type the Kruti Dev key sequence for ${currentCard.word}`}
          onkeydown={handleKeydown}
          oninput={handleNativeInput}
        />
        <p id="review-instructions" class="input-instructions">
          Type on your physical keyboard. Use Backspace to correct the last key.
        </p>
        {#if hintVisible}
          <p class="key-hint" role="status">
            <span>Key sequence</span>
            <code>{showSequence(currentCard)}</code>
          </p>
        {/if}
        <p id="review-feedback" class="review-feedback" aria-live="polite">{status}</p>
        {#if storageError}
          <p class="error-message" role="alert">{storageError}</p>
        {/if}
      </div>

      {#if complete || timedOut}
        <p class="space-action" aria-live="polite">
          {#if complete}
            Press <kbd>Space</kbd> to save and continue
          {:else}
            Press <kbd>Space</kbd> to skip this word
          {/if}
        </p>
      {/if}
    </article>
  {:else}
    <div class="empty-state review-empty">
      <p class="empty-state-mark" aria-hidden="true">✓</p>
      <h2>Lesson complete</h2>
      <p>You’ve reviewed every due word in this lesson.</p>
      <button class="button button-primary" type="button" onclick={onBack}>Return to lessons</button>
    </div>
  {/if}
</section>
