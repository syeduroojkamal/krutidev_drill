<script lang="ts">
  import { convertKrutiDevToUnicode } from './unicode'

  let typed = $state('')
  let unicodePreview = $derived(convertKrutiDevToUnicode(typed))
</script>

<section class="page-section typing-page" aria-labelledby="typing-title">
  <div class="section-heading">
    <div>
      <p class="eyebrow">Free practice</p>
      <h1 id="typing-title">Type in Kruti Dev</h1>
      <p class="section-copy">
        Type with the standard Kruti Dev 010 keyboard sequence. The bundled font renders it as Hindi
        without installing anything on this computer.
      </p>
    </div>
  </div>

  <div class="typing-workspace">
    <label class="field-label" for="free-typing">Your typing</label>
    <textarea
      id="free-typing"
      bind:value={typed}
      class="free-typing-input kruti-font"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      placeholder="Start typing with your keyboard…"
      rows="5"
    ></textarea>
    <div class="typing-footer">
      <span>Kruti Dev 010 font preview</span>
      <span>{typed.length} {typed.length === 1 ? 'character' : 'characters'}</span>
    </div>
  </div>

  <div class="preview-card">
    <div class="preview-heading">
      <div>
        <p class="eyebrow">Kruti Dev preview</p>
        <h2>Legacy font rendering</h2>
      </div>
      {#if typed.length > 0}
        <button class="button button-quiet" type="button" onclick={() => (typed = '')}>Clear</button>
      {/if}
    </div>
    <div class="font-preview kruti-font" aria-label="Kruti Dev rendered text" aria-live="polite">
      {typed || 'यहाँ आपका टाइप किया हुआ पाठ दिखाई देगा'}
    </div>
    <details class="raw-sequence-details">
      <summary>Show the raw keyboard sequence</summary>
      <code>{typed || 'No keystrokes yet'}</code>
    </details>
  </div>
  <div class="preview-card unicode-preview-card">
    <div class="preview-heading">
      <div>
        <p class="eyebrow">Unicode preview</p>
        <h2>Standard Hindi text</h2>
      </div>
    </div>
    <div class="unicode-text" lang="hi" aria-label="Unicode Hindi text" aria-live="polite">
      {unicodePreview || 'यहाँ आपका Unicode हिंदी पाठ दिखाई देगा'}
    </div>
  </div>
</section>
