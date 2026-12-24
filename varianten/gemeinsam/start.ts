import { AUTO, Game, Scale } from 'phaser';

/** Zeigt kurz die Bedienung, danach beginnt das Spiel. */
export function run(scene: any, title: string, lines: string[]): void {
  const hint = document.createElement('div');
  hint.id = 'hint';
  hint.innerHTML = `<h1>${title}</h1><ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul><button>Los geht’s</button>`;
  document.body.append(hint);
  hint.querySelector('button')!.addEventListener('click', () => {
    hint.remove();
    new Game({
      type: AUTO,
      parent: 'game',
      backgroundColor: '#7a1f12',
      banner: false,
      fps: { smoothStep: false },
      scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: 390, height: 844 },
      scene: [scene],
    });
  });
}
