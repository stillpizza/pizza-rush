import { loadBuffer } from './audioOutput';
import { CUES, type CueDetail } from './core/cues';
import { INGREDIENTS } from './core/ingredients';
import { Level } from './settings';
import { VARIANT } from './variante';

/**
 * Dazu ein Wisch ohne Treffer und die Extras, solange sie auf die Pizza fallen: Blätter und Hobel, Öl und
 * Gewürz. „glass“ stellt Flasche oder Streuer zurück.
 */
export const SOUNDS = [...CUES, 'whoosh', 'garnish', 'oil', 'shake', 'glass'] as const;
export type Sound = (typeof SOUNDS)[number];

/** Der Schlussklang folgt auf das, was das Spiel beendet hat. */
const OVER_DELAY = 0.5;
/** Mehrere Zutaten eines Zugs erklingen nacheinander. */
const NEXT_DELAY = 0.06;
const MISSED_VOLUME = 0.45;
/**
 * Zum Alarm schlägt die Ofenglocke zweimal schnell an, das zweite Mal höher. Eine eigene Datei dafür wäre
 * so groß wie alle Schneidegeräusche zusammen.
 */
const ALARM = { gap: 0.2, rate: 1.189, volume: 0.64, fade: 0.11 };
/** Höher von links nach rechts: So ist zu hören, welche Pizza fertig ist. */
const SLOT_RATES = [1, 1.122, 1.26];
/** Klänge, die sich oft wiederholen, klingen jedes Mal etwas anders. */
const VARIED: ReadonlySet<Sound> = new Set<Sound>([
  'place',
  'whoosh',
  'topping',
  'garnish',
  'oil',
  'shake',
  ...INGREDIENTS,
]);

const files = import.meta.glob<string>('./sounds/*.wav', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Nur in den Varianten: So meldet sich ein neuer Kunde. */
const bells = import.meta.glob<string>('../varianten/klang/*.wav', {
  eager: true,
  query: '?url',
  import: 'default',
});
const BELL = bells[`../varianten/klang/bell-${VARIANT ?? 'a'}.wav`]!;

/** Spielt Geräusche ab. Fehlt dem Browser der Ton, läuft das Spiel stumm weiter. */
class Speaker {
  readonly level = new Level('sound');
  private context: AudioContext | null = null;
  /** Alle Geräusche laufen hier durch, damit auch schon laufende Klänge sofort verstummen. */
  private output: GainNode | null = null;
  private readonly buffers = new Map<Sound, AudioBuffer>();
  /** Die letzten Klänge für Browser-Tests, auch wenn der Browser keinen Ton hat. */
  private readonly recent: string[] = [];

  attach(context: AudioContext): void {
    const first = !this.context;
    this.context = context;
    this.output = context.createGain();
    this.output.gain.value = this.level.gain;
    this.output.connect(context.destination);
    if (first) void this.load(context.sampleRate);
  }

  play(sound: Sound, { slot = 0, order = 0, missed = false }: CueDetail = {}): void {
    if (!this.enabled) return;
    this.recent.push(sound);
    if (this.recent.length > 60) this.recent.shift();
    document.documentElement.dataset.sounds = this.recent.join(' ');
    const { context, output } = this;
    const buffer = this.buffers.get(sound === 'late' ? 'ready' : sound);
    // Vor der Freigabe Gespieltes käme sonst später auf einmal.
    if (!context || !output || !buffer || context.state !== 'running') return;
    const at = context.currentTime + order * NEXT_DELAY + (sound === 'over' ? OVER_DELAY : 0);
    const rate = VARIED.has(sound) ? 0.95 + Math.random() * 0.1 : (SLOT_RATES[slot] ?? 1);
    const ring = (at: number, rate: number, loudness: number) => {
      const source = context.createBufferSource();
      const volume = context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      volume.gain.value = loudness;
      source.connect(volume).connect(output);
      source.start(at);
      return volume.gain;
    };
    if (sound === 'late') {
      const second = at + ALARM.gap;
      ring(at, rate, ALARM.volume).setTargetAtTime(0, second, ALARM.fade);
      ring(second, rate * ALARM.rate, ALARM.volume);
    } else ring(at, rate, missed ? MISSED_VOLUME : 1);
  }

  private bell: AudioBuffer | null = null;

  /** Ein Kunde möchte bestellen. */
  ring(): void {
    const { context, output, bell } = this;
    document.documentElement.dataset.bells = `${Number(document.documentElement.dataset.bells ?? 0) + 1}`;
    if (!this.enabled || !context || !output || !bell || context.state !== 'running') return;
    const source = context.createBufferSource();
    source.buffer = bell;
    source.connect(output);
    source.start();
  }

  get enabled(): boolean {
    return this.level.enabled;
  }

  toggle(): void {
    this.level.toggle();
    this.apply();
  }

  slide(position: number): void {
    this.level.slide(position);
    this.apply();
  }

  /** Der Regler ist losgelassen. Eine Probe zeigt, wie laut es jetzt ist. */
  settle(): void {
    this.level.settle();
    this.play('ready');
  }

  private apply(): void {
    if (this.output) this.output.gain.value = this.level.gain;
  }

  private async load(sampleRate: number): Promise<void> {
    this.bell = await loadBuffer(BELL, sampleRate);
    await Promise.all(
      SOUNDS.filter((sound) => sound !== 'late').map(async (sound) => {
        try {
          this.buffers.set(sound, await loadBuffer(files[`./sounds/${sound}.wav`]!, sampleRate));
        } catch (error) {
          console.warn(`Klang „${sound}“ fehlt:`, error);
        }
      }),
    );
    document.documentElement.dataset.loaded = String(this.buffers.size);
  }
}

export const speaker = new Speaker();
