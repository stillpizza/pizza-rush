/** Für diese Version hat sich das Spiel zuletzt neu geladen, gemerkt bis die App geschlossen wird. */
const TRIED_KEY = 'neu-geladen';

/** Veröffentlicht ist eine andere Version als die, die gerade läuft. */
let waiting: string | null = null;

/** Fragt am Zwischenspeicher vorbei nach. Ohne Netz oder ohne die Datei bleibt alles, wie es ist. */
async function look(): Promise<void> {
  try {
    const answer = await fetch(`./version.json?${Date.now()}`, { cache: 'no-store' });
    const { version } = (await answer.json()) as { version?: unknown };
    waiting = typeof version === 'string' && version !== __VERSION__ ? version : null;
  } catch {
    // Beim nächsten Öffnen wieder.
  }
}

/** Fragt jetzt nach und jedes Mal, wenn der Spieler in die App zurückkommt. */
export function watchVersion(): void {
  void look();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void look();
  });
}

/**
 * Lädt die neue Version, falls eine wartet.
 *
 * @param isSafe ob dabei gerade nichts verloren geht, also kein Spiel läuft
 */
export async function loadNewVersion(isSafe: () => boolean): Promise<void> {
  if (!waiting || !isSafe()) return;
  const version = waiting;
  waiting = null;
  // Liefert der Server trotzdem noch die alte Seite, bleibt es bei einem Versuch.
  if (tried() === version) return;
  // Erneuert die Seite im Zwischenspeicher, sonst käme von dort bis zu 10 Minuten lang die alte.
  await fetch(location.href, { cache: 'reload' }).catch(() => null);
  // Inzwischen kann ein Spiel begonnen haben. Dann kommt sie danach.
  if (!isSafe()) waiting ??= version;
  else if (remember(version)) location.reload();
}

function tried(): string | null {
  try {
    return sessionStorage.getItem(TRIED_KEY);
  } catch {
    return null;
  }
}

/** Ohne Speicher ließe sich eine Endlosschleife nicht erkennen, dann lädt nichts neu. */
function remember(version: string): boolean {
  try {
    sessionStorage.setItem(TRIED_KEY, version);
    return true;
  } catch {
    return false;
  }
}
