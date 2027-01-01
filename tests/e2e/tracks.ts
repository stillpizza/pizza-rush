import type { Page } from '@playwright/test';

interface Track {
  at: number;
  /** Stand der Tonuhr, als sie begann. */
  since: number;
  offset: number;
  loop: boolean;
  /** Dauer der Schleife. */
  seconds: number;
  /** Wie sehr sich der Klang an der Naht unterscheidet, 0 heißt gar nicht. */
  seam: number;
  volume: number;
}

/** Zeichnet auf, wann der Browser welche Schleife wirklich abspielt. */
export const recordTracks = (page: Page) =>
  page.addInitScript(() => {
    const tracks: { track: Omit<Track, 'volume'>; volume?: GainNode }[] = [];
    Object.assign(window, {
      tracks: () => tracks.map(({ track, volume }) => ({ ...track, volume: volume?.gain.value })),
    });
    if (typeof AudioContext === 'undefined') return;
    const contexts: AudioContext[] = [];
    Object.assign(window, { contexts });
    window.AudioContext = class extends AudioContext {
      constructor(options?: AudioContextOptions) {
        super(options);
        contexts.push(this);
      }
    };
    const { connect } = AudioNode.prototype;
    const { start } = AudioBufferSourceNode.prototype;
    const targets = new WeakMap<AudioNode, AudioNode>();
    AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode) {
      targets.set(this, to);
      return (connect as (this: AudioNode, to: AudioNode) => AudioNode).call(this, to);
    } as typeof connect;
    AudioBufferSourceNode.prototype.start = function (at = 0, offset = 0) {
      if (this.loop) {
        const { sampleRate } = this.buffer!;
        const data = this.buffer!.getChannelData(0);
        const seconds = this.loopEnd - this.loopStart;
        // Vor und hinter der Naht muss dasselbe klingen, sonst knackt es.
        const from = Math.round((this.loopStart - 0.2) * sampleRate);
        const shift = Math.round(seconds * sampleRate);
        let difference = 0;
        let energy = 0;
        for (let i = from; i < from + 0.4 * sampleRate; i += 1) {
          difference += (data[i]! - data[i + shift]!) ** 2;
          energy += data[i]! ** 2;
        }
        tracks.push({
          track: {
            at,
            since: this.context.currentTime,
            offset,
            loop: this.loop,
            seconds,
            seam: difference / energy,
          },
          volume: targets.get(this) as GainNode,
        });
      }
      return start.call(this, at, offset);
    };
  });

export const readTracks = (page: Page) =>
  page.evaluate(() => (window as unknown as { tracks: () => Track[] }).tracks());

/** Hält die Tonausgabe so an, dass `resume()` nie mehr wirkt, wie Safari nach dem Hintergrund. */
export const breakAudio = (page: Page) =>
  page.evaluate(async () => {
    const context = (window as unknown as { contexts: AudioContext[] }).contexts.at(-1)!;
    context.resume = () => new Promise(() => {});
    await context.suspend();
  });

/** Stand der Tonuhr in Sekunden. Angehalten bleibt auch sie stehen. */
export const audioClock = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { contexts: AudioContext[] }).contexts.at(-1)!.currentTime,
  );

export const contextStates = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { contexts: AudioContext[] }).contexts.map(({ state }) => state),
  );

export const hasAudio = (page: Page) => page.evaluate(() => typeof AudioContext !== 'undefined');
