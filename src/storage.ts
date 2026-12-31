/** Ohne Speicher, etwa im privaten Modus, gilt alles bis zum Schließen. */
export function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Siehe oben.
  }
}
