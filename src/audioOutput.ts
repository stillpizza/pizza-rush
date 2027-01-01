/** Wer Ton ausgibt, bekommt nach jeder Erneuerung den neuen Kontext. */
type Client = (context: AudioContext) => void;

/** So lange nach einer Berührung muss die Tonausgabe spätestens laufen. */
const START_LIMIT_MS = 1000;
/** So lange hat die alte Tonausgabe nach einer Rückkehr Zeit, von selbst weiterzulaufen. */
const RETURN_LIMIT_MS = 400;

/**
 * Die eine Tonausgabe für Geräusche und Musik.
 * Safari lässt sie manchmal für immer hängen, wenn der Browser im Hintergrund war: `resume()` wirkt dann
 * nicht mehr, oder sie gilt als laufend, und ihre Uhr steht. Eine neue braucht auf dem iPhone aber erst eine
 * Berührung. Deshalb darf die alte nach jeder Rückkehr kurz zeigen, dass sie noch läuft.
 */
class AudioOutput {
  private context: AudioContext | null = null;
  private clients: readonly Client[] = [];
  /** Stand der Tonuhr bei einer Berührung. Steht sie danach still, hängt die Ausgabe. */
  private clock: { at: number; time: number } | null = null;

  init(...clients: Client[]): void {
    // Nur Umgebungsgeräusch: Der Stummschalter gilt, und laufende Musik anderer Apps spielt weiter.
    const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
    if (audioSession) audioSession.type = 'ambient';
    if (typeof AudioContext === 'undefined') return;
    this.clients = clients;
    this.renew();
    // Safari gibt den Ton erst nach einer Berührung frei und hält ihn etwa bei Anrufen wieder an.
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
      window.addEventListener(type, () => this.touch(), true);
    }
    document.addEventListener('visibilitychange', () => {
      this.clock = null;
      if (document.hidden) {
        void this.context?.suspend().catch(() => {});
        return;
      }
      this.comeBack();
    });
  }

  /** Der Browser wartet noch auf eine Berührung. Ohne jede Tonausgabe gibt es nichts zu warten. */
  get blocked(): boolean {
    return this.context !== null && this.context.state !== 'running';
  }

  /** Setzt die alte Tonausgabe fort. Bleibt ihre Uhr stehen, kommt eine neue. */
  private comeBack(): void {
    const { context } = this;
    this.wake();
    const time = context?.currentTime ?? 0;
    setTimeout(() => {
      if (document.hidden || this.context !== context) return;
      if (context?.state === 'running' && context.currentTime > time) return;
      this.renew();
      this.wake();
    }, RETURN_LIMIT_MS);
  }

  private touch(): void {
    const now = performance.now();
    const time = this.context?.currentTime ?? 0;
    if (!this.clock) this.clock = { at: now, time };
    else if (now - this.clock.at > START_LIMIT_MS) {
      if (this.clock.time === time) this.renew();
      this.clock = { at: now, time: this.context?.currentTime ?? 0 };
    }
    this.wake();
  }

  private wake(): void {
    const { context } = this;
    if (context && context.state !== 'running') void context.resume().catch(() => {});
  }

  private renew(): void {
    const context = new AudioContext({ latencyHint: 'interactive' });
    const old = this.context;
    this.context = context;
    const report = () => {
      if (this.context === context) document.documentElement.dataset.audio = context.state;
    };
    context.addEventListener('statechange', report);
    report();
    for (const client of this.clients) client(context);
    void old?.close().catch(() => {});
  }
}

export const audioOutput = new AudioOutput();

/** Unabhängig von der Tonausgabe, damit eine Erneuerung das Laden nicht abbricht. */
export async function loadBuffer(url: string, sampleRate: number): Promise<AudioBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return new OfflineAudioContext(2, 1, sampleRate).decodeAudioData(await response.arrayBuffer());
}
