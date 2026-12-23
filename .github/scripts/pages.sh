#!/usr/bin/env bash
# Legt dist/ auf dem Branch gh-pages ab: pages.sh live | pages.sh vorschau <PR-Nummer>
# Räumt dabei Vorschauen geschlossener Pull Requests weg und erneuert die Übersicht unter vorschau/.
set -euo pipefail
art=$1
nummer=${2:-}
url="https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"

for versuch in 1 2 3 4 5; do
  rm -rf seiten
  git clone -q --depth 1 --branch gh-pages "$url" seiten
  # Erst nach dem Klonen laden, sonst gelten gerade erst geöffnete Pull Requests als geschlossen.
  offen=$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --limit 100 --json number,title,headRefOid,headRefName)
  mkdir -p seiten/vorschau
  if [ "$art" = live ]; then
    find seiten -mindepth 1 -maxdepth 1 ! -name .git ! -name .nojekyll ! -name vorschau -exec rm -rf {} +
    cp -r dist/. seiten/
  else
    rm -rf "seiten/vorschau/pr-$nummer"
    cp -r dist "seiten/vorschau/pr-$nummer"
  fi

  for ordner in seiten/vorschau/pr-*/; do
    [ -d "$ordner" ] || continue
    n=$(basename "$ordner" | sed 's/^pr-//')
    jq -e --argjson n "$n" 'any(.[]; .number == $n)' <<<"$offen" >/dev/null || rm -rf "$ordner"
  done
  {
    echo '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pizza Rush: Vorschauen</title>'
    echo '<style>body{font:18px system-ui;margin:24px;background:#7a1f12;color:#ffe9c7}a{display:block;padding:18px;margin:12px 0;border-radius:14px;background:#ffe9c7;color:#7a1f12;text-decoration:none;font-weight:600}</style>'
    echo '<h1>Vorschauen</h1><a href="../">Aktuelles Spiel (live)</a>'
    for ordner in seiten/vorschau/pr-*/; do
      [ -d "$ordner" ] || continue
      jq -r --argjson n "$(basename "$ordner" | sed 's/^pr-//')" \
        '.[] | select(.number == $n) | "<a href=\"pr-\(.number)/\(if .headRefName | startswith("varianten/") then "varianten/" else "" end)?v=\(.headRefOid[0:7])\">\(.title | @html)</a>"' <<<"$offen"
    done
  } >seiten/vorschau/index.html

  git -C seiten add -A
  if git -C seiten diff --cached --quiet; then echo "Nichts geändert."; exit 0; fi
  git -C seiten -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com \
    commit -qm "$art $nummer (${GITHUB_SHA:0:7})"
  if git -C seiten push -q; then exit 0; fi
  echo "Versuch $versuch: gh-pages wurde gleichzeitig geändert, neuer Anlauf."
  sleep $((versuch * 2))
done
exit 1
