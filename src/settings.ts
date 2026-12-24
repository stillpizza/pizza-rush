/** An, solange der Spieler nichts anderes gewählt hat. */
export function readSwitch(key: string): boolean {
  try {
    return localStorage.getItem(key) !== 'off';
  } catch {
    return true;
  }
}

export function saveSwitch(key: string, on: boolean): void {
  try {
    localStorage.setItem(key, on ? 'on' : 'off');
  } catch {
    // Ohne Speicher, etwa im privaten Modus, gilt die Wahl bis zum Schließen.
  }
}
