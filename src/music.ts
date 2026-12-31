import { loadBuffer } from './audioOutput';
import { Level } from './settings';
import url from './sounds/music.mp3?url';

/** Bei voll aufgedrehtem Regler. Vom PO gewählt: Glocke und Handgriffe bleiben gut hörbar. */
const VOLUME = 0.26;
const FADE_SECONDS = 0.6;
/** So weich folgt die Lautstärke dem Regler, damit es beim Ziehen nicht knackt. */
const SLIDE_SECONDS = 0.02;
/** Vor und hinter der Schleife liegt Reserve, weil MP3 am Anfang eine kurze Pause einfügt. */
const LOOP_START = 0.5;
/** 36 Takte bei 125 Schlägen pro Minute, auf die Naht genau ausgemessen. */
const LOOP_SECONDS = 3048180 / 44100;

/** Hintergrundmusik. Sie läuft über dieselbe Tonausgabe wie die Geräusche, aber mit eigenem Regler. */
class Music {
  readonly level = new Level('music');
  private context: AudioContext | null = null;
  private buffer: AudioBuffer | null = null;
  private loading = false;
  /** Ob zum aktuellen Bild Musik gehört. Zu hören ist sie nur, wenn sie auch eingeschaltet ist. */
  private wanted = false;
  /**
   * `from` ist die Stelle im Stück, an der es zur Zeit `since` eingesetzt hat, in Sekunden.
   * `loudness` steht hier, weil Firefox am Regler selbst nur den ersten Wert verrät.
   */
  private playing: {
    source: AudioBufferSourceNode;
    volume: GainNode;
    loudness: number;
    from: number;
    since: number;
  } | null = null;

  /** Ein neuer Kontext spielt an der Stelle weiter, an der der alte verstummt ist. */
  attach(context: AudioContext): void {
    const { playing, context: old } = this;
    this.context = context;
    if (playing && old) {
      this.playing = null;
      this.begin((playing.from + old.currentTime - playing.since) % LOOP_SECONDS);
    }
    void this.load();
  }

  /** Läuft sie schon, spielt sie einfach weiter. Sonst beginnt sie von vorn, sobald sie geladen ist. */
  start(): void {
    this.wanted = true;
    this.report();
    this.begin();
    void this.load();
  }

  stop(): void {
    this.wanted = false;
    this.report();
    this.fadeOut();
  }

  toggle(): void {
    this.level.toggle();
    this.follow();
  }

  /** Beim Ziehen bis ganz nach links läuft sie unhörbar weiter, bis der Finger loslässt. */
  slide(position: number): void {
    this.level.slide(position);
    const { context, playing } = this;
    if (context && playing) {
      playing.loudness = this.loudness;
      playing.volume.gain.setTargetAtTime(this.loudness, context.currentTime, SLIDE_SECONDS);
    } else this.follow();
  }

  settle(): void {
    this.level.settle();
    this.follow();
  }

  get enabled(): boolean {
    return this.level.enabled;
  }

  private get loudness(): number {
    return VOLUME * this.level.gain;
  }

  /** Läuft oder verstummt, je nachdem, ob sie jetzt an ist. */
  private follow(): void {
    this.report();
    if (this.enabled) {
      this.begin();
      void this.load();
    } else this.fadeOut();
  }

  private fadeOut(): void {
    if (!this.context || !this.playing) return;
    const { source, volume, loudness } = this.playing;
    const now = this.context.currentTime;
    volume.gain.cancelScheduledValues(now);
    volume.gain.setValueAtTime(loudness, now);
    volume.gain.linearRampToValueAtTime(0, now + FADE_SECONDS);
    source.stop(now + FADE_SECONDS);
    this.playing = null;
  }

  private begin(from = 0): void {
    const { context, buffer } = this;
    if (!this.wanted || !this.enabled || !context || !buffer || this.playing) return;
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = LOOP_START;
    source.loopEnd = LOOP_START + LOOP_SECONDS;
    const { loudness } = this;
    volume.gain.value = loudness;
    source.connect(volume).connect(context.destination);
    source.start(0, LOOP_START + from);
    this.playing = { source, volume, loudness, from, since: context.currentTime };
  }

  /** Lädt nur, wenn Musik gewünscht ist, und versucht es nach einem Fehler beim nächsten Spiel neu. */
  private async load(): Promise<void> {
    const { context } = this;
    if (!context || !this.enabled || this.buffer || this.loading) return;
    this.loading = true;
    try {
      this.buffer = await loadBuffer(url, context.sampleRate);
      this.begin();
    } catch (error) {
      console.warn('Musik fehlt:', error);
    } finally {
      this.loading = false;
    }
  }

  /** Für Browser-Tests, auch wenn der Browser keinen Ton hat. */
  private report(): void {
    document.documentElement.dataset.track = this.wanted && this.enabled ? 'playing' : 'silent';
  }
}

export const music = new Music();
