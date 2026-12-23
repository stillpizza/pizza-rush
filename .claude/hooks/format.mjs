// PostToolUse: formatiert die gerade geänderte Datei. Blockiert nie.
import { readFileSync, writeFileSync } from 'node:fs';
import { relative, isAbsolute, join } from 'node:path';

try {
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const file = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path;
  const path = file && relative(root, file);
  if (path && !path.startsWith('..') && !isAbsolute(path)) {
    const prettier = await import('prettier');
    const info = await prettier.getFileInfo(file, { ignorePath: join(root, '.prettierignore') });
    if (!info.ignored && info.inferredParser) {
      const before = readFileSync(file, 'utf8');
      const options = await prettier.resolveConfig(file);
      const after = await prettier.format(before, { ...options, filepath: file });
      if (after !== before) writeFileSync(file, after);
    }
  }
} catch {
  // Syntaxfehler oder fehlende Abhängigkeiten meldet spätestens der Stop-Hook.
}
