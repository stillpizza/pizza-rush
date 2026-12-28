import { loadBuffer } from './audioOutput';
import { CUES, type CueDetail } from './core/cues';
import { readSwitch, saveSwitch } from './settings';

/** Bewegungen ohne Folgen für die Spielregeln haben auch einen Klang. */
export const SOUNDS = [...CUES, 'whoosh', 'land'] as const;
export type Sound = (typeof SOUNDS)[number];

const STORAGE_KEY = 'sound';
/** Der Schlussklang folgt auf das, was das Spiel beendet hat. */
const OVER_DELAY = 0.5;
/** Mehrere Zutaten eines Zugs erklingen nacheinander. */
const NEXT_DELAY = 0.06;
const MISSED_VOLUME = 0.45;
/** Höher von links nach rechts: So ist zu hören, welche Pizza fertig ist. */
const SLOT_RATES = [1, 1.122, 1.26];
/** Klänge, die sich oft wiederholen, klingen jedes Mal etwas anders. */
const VARIED: ReadonlySet<Sound> = new Set<Sound>([
  'place',
  'whoosh',
  'land',
  'topping',
  'tomato',
  'mushroom',
  'cheese',
  'bacon',
  'salami',
  'pepper',
  'onion',
  'broccoli',
]);

/** Nur im Prototyp: Die neuen Zutaten leihen sich beim Schneiden den Klang einer alten, höher oder tiefer. */
const BORROWED: Partial<Record<Sound, [Sound, number]>> = {
  salami: ['bacon', 0.86],
  pepper: ['mushroom', 1.22],
  onion: ['tomato', 1.18],
  broccoli: ['mushroom', 0.84],
};

const files = import.meta.glob<string>('./sounds/*.wav', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Spielt Geräusche ab. Fehlt dem Browser der Ton, läuft das Spiel stumm weiter. */
class Speaker {
  enabled = readSwitch(STORAGE_KEY);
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
    this.output.gain.value = this.enabled ? 1 : 0;
    this.output.connect(context.destination);
    if (first) void this.load(context.sampleRate);
  }

  play(sound: Sound, { slot = 0, order = 0, missed = false }: CueDetail = {}): void {
    if (!this.enabled) return;
    this.recent.push(sound);
    if (this.recent.length > 60) this.recent.shift();
    document.documentElement.dataset.sounds = this.recent.join(' ');
    const { context, output } = this;
    const buffer = this.buffers.get(sound);
    // Vor der Freigabe Gespieltes käme sonst später auf einmal.
    if (!context || !output || !buffer || context.state !== 'running') return;
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = VARIED.has(sound)
      ? 0.95 + Math.random() * 0.1
      : (SLOT_RATES[slot] ?? 1);
    source.playbackRate.value *= BORROWED[sound]?.[1] ?? 1;
    volume.gain.value = missed ? MISSED_VOLUME : 1;
    source.connect(volume).connect(output);
    source.start(context.currentTime + order * NEXT_DELAY + (sound === 'over' ? OVER_DELAY : 0));
  }

  toggle(): void {
    this.enabled = !this.enabled;
    if (this.output) this.output.gain.value = this.enabled ? 1 : 0;
    saveSwitch(STORAGE_KEY, this.enabled);
  }

  private async load(sampleRate: number): Promise<void> {
    await Promise.all(
      SOUNDS.map(async (sound) => {
        try {
          this.buffers.set(sound, await loadBuffer(files[`./sounds/${BORROWED[sound]?.[0] ?? sound}.wav`]!, sampleRate));
        } catch (error) {
          console.warn(`Klang „${sound}“ fehlt:`, error);
        }
      }),
    );
    document.documentElement.dataset.loaded = String(this.buffers.size);
  }
}

export const speaker = new Speaker();
