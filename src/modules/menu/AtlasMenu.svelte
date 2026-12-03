<script lang="ts">
  // Settings in the star atlas, as a contents page: one line per setting with its value. A short
  // setting opens its choices under its own line; Sound and MIDI out, which need the room, turn to a
  // page of their own. It opens over the middle column, so the pads and the circle stay playable.
  import type { ModuleProps } from "../../core/contract";

  let { view, send }: ModuleProps<"menu"> = $props();

  type Row = "next" | "glide" | "space" | "ring";
  let page = $state<"contents" | "sound" | "midi">("contents");
  let opened = $state<Row | null>(null);
  // Closed, it forgets where it was: the Menu always opens on its contents.
  $effect(() => {
    if (!$view.open) {
      page = "contents";
      opened = null;
    }
  });
  const toggle = (row: Row) => (opened = opened === row ? null : row);

  const SHORT: Record<string, string> = { "6-Op FM · Bank C": "6-Op FM" };
  const short = (name: string) => SHORT[name] ?? name;
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const ringLabel = (ms: number) => (ms === 0 ? "Off" : `${ms / 1000}`);
  const CHANNELS = Array.from({ length: 16 }, (_, i) => i + 1);
  function slideAt(ms: number) {
    send({ type: "slideTimeChanged", ms });
    if (!$view.slide) send({ type: "slideToggled" });
  }

  const sound = $derived(short($view.sounds.find((s) => s.on)?.name ?? ""));
  const next = $derived($view.presets.find((p) => p.id === $view.preset)?.name ?? "Off");
  const glide = $derived($view.slide ? `${$view.slideMs} ms` : "Re-strike");
  const ring = $derived($view.ringMs === 0 ? "Off" : `${$view.ringMs / 1000} s`);
  const midi = $derived($view.midi.on ? $view.midi.device : "Off");
</script>

{#snippet line(id: string, label: string, value: string, open: boolean, press: () => void, turns: boolean)}
  <button class="row" class:open data-row={id} aria-expanded={turns ? undefined : open} onclick={press}>
    <span class="label">{label}</span>
    {#if !open}<span class="leader"></span><span class="value">{value}</span>{/if}
  </button>
{/snippet}

{#snippet back(title: string)}
  <button class="head" aria-label="Back to the Menu" onclick={() => (page = "contents")}>
    <svg viewBox="0 0 8 14" width="8" height="14" aria-hidden="true"><path d="M7 1 1 7l6 6" /></svg>{title}
  </button>
{/snippet}

<div class="host">
  {#if $view.open}
    <div class="menu">
      {#if page === "sound"}
        {@render back("Sound")}
        <div class="sounds">
          {#each $view.sounds as s (s.name)}
            <button class="sound" class:on={s.on} aria-label={s.name} aria-pressed={s.on} onclick={() => send({ type: "soundChosen", engine: s.engine, model: s.model })}>{short(s.name)}</button>
          {/each}
        </div>
      {:else if page === "midi"}
        {@render back("MIDI out")}
        <div class="seg first">
          <button class="midi-off" class:on={!$view.midi.on} onclick={() => send({ type: "midiOffPressed" })}>Off</button>
          <button class="midi-device" class:on={$view.midi.on} onclick={() => send({ type: "midiOutputPressed" })}>{$view.midi.device}</button>
        </div>
        <div class="cap">CHANNEL</div>
        <div class="channels">
          {#each CHANNELS as channel (channel)}
            <button class="fig" class:on={channel === $view.midi.channel} data-channel={channel} onclick={() => send({ type: "midiChannelChosen", channel })}>{channel}</button>
          {/each}
        </div>
        <div class="cap">THE APP'S OWN SOUND</div>
        <div class="seg">
          <button class="own-on" class:on={$view.midi.ownSound} disabled={!$view.midi.on} onclick={() => !$view.midi.ownSound && send({ type: "ownSoundToggled" })}>On</button>
          <button class="own-off" class:on={!$view.midi.ownSound} disabled={!$view.midi.on} onclick={() => $view.midi.ownSound && send({ type: "ownSoundToggled" })}>Off</button>
        </div>
      {:else}
        {@render line("sound", "Sound", sound, false, () => (page = "sound"), true)}

        {@render line("next", "Next chords", next, opened === "next", () => toggle("next"), false)}
        {#if opened === "next"}
          <div class="seg in">
            {#each $view.presets as p (p.id)}
              <button class:on={p.id === $view.preset} onclick={() => send({ type: "presetChanged", preset: p.id })}>{p.short}</button>
            {/each}
            <button class="off" class:on={$view.preset === null} onclick={() => send({ type: "presetChanged", preset: null })}>Off</button>
          </div>
        {/if}

        {@render line("glide", "Glide", glide, opened === "glide", () => toggle("glide"), false)}
        {#if opened === "glide"}
          <div class="seg in">
            <button class="restrike" class:on={!$view.slide} onclick={() => $view.slide && send({ type: "slideToggled" })}>Re-strike</button>
            {#each $view.slideChoices as ms (ms)}
              <button class="fig" class:on={$view.slide && ms === $view.slideMs} onclick={() => slideAt(ms)}>{ms}</button>
            {/each}
          </div>
        {/if}

        {@render line("space", "Space", cap($view.space), opened === "space", () => toggle("space"), false)}
        {#if opened === "space"}
          <div class="seg in">
            {#each $view.spaces as space (space)}
              <button class:on={space === $view.space} onclick={() => send({ type: "spaceChanged", space })}>{cap(space)}</button>
            {/each}
          </div>
        {/if}

        {@render line("ring", "Ring", ring, opened === "ring", () => toggle("ring"), false)}
        {#if opened === "ring"}
          <div class="seg in">
            {#each $view.ringChoices as ms (ms)}
              <button class="fig" class:on={ms === $view.ringMs} onclick={() => send({ type: "ringChanged", ms })}>{ringLabel(ms)}</button>
            {/each}
          </div>
        {/if}

        {@render line("midi", "MIDI out", midi, false, () => (page = "midi"), true)}

        <div class="actions">
          <button class="act" onclick={() => send({ type: "trailCleared" })}>Clear trail</button>
          <button class="act done" onclick={() => send({ type: "menuToggled" })}>Done</button>
        </div>
        <div class="about">{$view.about}</div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .host { width: 100%; height: 100%; }
  .menu {
    pointer-events: auto; height: 100%; box-sizing: border-box; display: flex; flex-direction: column;
    overflow: hidden; background: var(--ground); border: 1px solid var(--rule-2); font-family: var(--font-serif); color: var(--ink);
  }
  button { all: unset; box-sizing: border-box; color: var(--ink); white-space: nowrap; }
  button:focus-visible { outline: 2px solid var(--ink); outline-offset: -3px; }
  button.on:focus-visible { outline-color: var(--ground); }

  /* The contents: a setting, a dotted leader, its value. */
  .row { flex: none; height: 48px; display: flex; align-items: center; gap: 8px; padding: 0 14px; border-bottom: 1px solid var(--rule); }
  .row.open { border-bottom: none; }
  .label { font: 400 16px/1 var(--font-serif); }
  .leader { flex: 1; min-width: 12px; height: 1px; border-bottom: 1px dotted var(--rule-2); transform: translateY(4px); }
  .value { font: italic 400 15px/1 var(--font-serif); color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; }

  /* Choices in one frame with shared dividers; the chosen one is inverted. */
  .seg, .channels { flex: none; margin: 0 14px; border: 1px solid var(--rule-2); }
  .seg { display: flex; }
  .seg.first { margin-top: 10px; }
  .seg.in { margin-bottom: 10px; }
  .seg.in + .row { border-top: 1px solid var(--rule); }
  .seg > button { flex: 1 1 0; min-width: 0; height: 38px; text-align: center; font: 400 14.5px/36px var(--font-serif); overflow: hidden; }
  .seg > button + button { border-left: 1px solid var(--rule-2); }
  .seg > .restrike { flex-grow: 1.9; }
  .seg > .off { flex-grow: 0.75; }
  button.fig { font-family: var(--font-text); }
  button.on { background: var(--ink); color: var(--ground); }
  button:disabled { color: var(--ink-3); }
  button.on:disabled { background: var(--rule-2); color: var(--ink-2); }
  .midi-device { text-overflow: ellipsis; padding: 0 6px; }

  .channels { display: grid; grid-template-columns: repeat(8, 1fr); }
  .channels > button { height: 36px; text-align: center; font: 400 14px/36px var(--font-text); border-left: 1px solid var(--rule-2); }
  .channels > button:nth-child(8n + 1) { border-left: none; }
  .channels > button:nth-child(n + 9) { border-top: 1px solid var(--rule-2); }
  .cap { flex: none; margin: 14px 14px 6px; font: 500 9px/11px var(--font-caps); letter-spacing: 0.14em; color: var(--lamp); white-space: nowrap; }

  /* A page of its own: its name is the way back. */
  .head { flex: none; height: 46px; display: flex; align-items: center; gap: 10px; padding: 0 14px; border-bottom: 1px solid var(--rule-2); font: 400 17px/1 var(--font-serif); }
  .head svg { fill: none; stroke: var(--ink-2); stroke-width: 1.4; }
  .sounds { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .sound { flex: 1 1 0; max-height: 54px; display: flex; align-items: center; padding: 0 14px; font: italic 400 16px/1 var(--font-serif); border-bottom: 1px solid var(--rule); }
  .sound:last-child { border-bottom: none; }

  .actions { margin-top: auto; display: flex; gap: 8px; padding: 10px 14px 6px; }
  .act { flex: 1; height: 36px; text-align: center; border: 1px solid var(--rule-2); font: 400 14.5px/34px var(--font-serif); }
  .done { flex: 0 0 84px; }
  .about { padding: 0 14px 8px; font: 400 10.5px/1.2 var(--font-text); color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
