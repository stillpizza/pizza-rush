import { CUES, type CueDetail } from './core/cues';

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
  'tomato',
  'mushroom',
  'cheese',
  'bacon',
]);

const files = import.meta.glob<string>('./sounds/*.wav', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Spielt Geräusche ab. Fehlt dem Browser der Ton, läuft das Spiel stumm weiter. */
class Speaker {
  enabled = this.readSetting();
  private context: AudioContext | null = null;
  /** Alles läuft hier durch, damit auch schon laufende Klänge sofort verstummen. */
  private output: GainNode | null = null;
  private readonly buffers = new Map<Sound, AudioBuffer>();
  /** Die letzten Klänge für Browser-Tests, auch wenn der Browser keinen Ton hat. */
  private readonly recent: string[] = [];

  init(): void {
    // Nur Umgebungsgeräusch: Der Stummschalter gilt, und laufende Musik anderer Apps spielt weiter.
    const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
    if (audioSession) audioSession.type = 'ambient';
    if (typeof AudioContext === 'undefined') return;
    const context = new AudioContext({ latencyHint: 'interactive' });
    this.context = context;
    this.output = context.createGain();
    this.output.gain.value = this.enabled ? 1 : 0;
    this.output.connect(context.destination);
    const report = () => (document.documentElement.dataset.audio = context.state);
    context.addEventListener('statechange', report);
    report();
    // Safari gibt den Ton erst nach einer Berührung frei und hält ihn etwa bei Anrufen wieder an.
    const wake = () => {
      if (context.state !== 'running') void context.resume().catch(() => {});
    };
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
      window.addEventListener(type, wake, true);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void context.suspend().catch(() => {});
      else wake();
    });
    void this.load(context);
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
    volume.gain.value = missed ? MISSED_VOLUME : 1;
    source.connect(volume).connect(output);
    source.start(context.currentTime + order * NEXT_DELAY + (sound === 'over' ? OVER_DELAY : 0));
  }

  toggle(): void {
    this.enabled = !this.enabled;
    if (this.output) this.output.gain.value = this.enabled ? 1 : 0;
    try {
      localStorage.setItem(STORAGE_KEY, this.enabled ? 'on' : 'off');
    } catch {
      // Ohne Speicher, etwa im privaten Modus, gilt die Wahl bis zum Schließen.
    }
  }

  private readSetting(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
      return true;
    }
  }

  private async load(context: AudioContext): Promise<void> {
    await Promise.all(
      SOUNDS.map(async (sound) => {
        try {
          const response = await fetch(files[`./sounds/${sound}.wav`]!);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          this.buffers.set(sound, await context.decodeAudioData(await response.arrayBuffer()));
        } catch (error) {
          console.warn(`Klang „${sound}“ fehlt:`, error);
        }
      }),
    );
    document.documentElement.dataset.loaded = String(this.buffers.size);
  }
}

export const speaker = new Speaker();
