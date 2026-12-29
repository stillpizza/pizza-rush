#!/usr/bin/env bash
# Sagt „ja“, wenn genau dieser Inhalt schon in seinem Pull Request alle Browser-Tests bestanden hat.
# Im Zweifel „nein“, dann laufen sie noch einmal: schon-geprueft.sh <Commit auf main>
set -uo pipefail
commit=$1
repo=$GITHUB_REPOSITORY

nein() {
  echo "Volle Tests: $1" >&2
  echo nein
  exit 0
}
inhalt() { gh api "repos/$repo/commits/$1" --jq .commit.tree.sha; }

kopf=$(gh api "repos/$repo/commits/$commit/pulls" \
  --jq "[.[] | select(.merge_commit_sha == \"$commit\")][0].head.sha // empty") || nein 'Pull Request nicht lesbar.'
[ -n "$kopf" ] || nein 'Kein Pull Request zu diesem Commit.'

# Gleich ist der Inhalt nur, wenn main seit dem Test unverändert war.
hier=$(inhalt "$commit") && dort=$(inhalt "$kopf") || nein 'Inhalt nicht lesbar.'
[ -n "$hier" ] && [ "$hier" = "$dort" ] || nein 'Der Inhalt ist ein anderer als im Pull Request.'

bestanden=$(gh api "repos/$repo/commits/$kopf/check-runs?per_page=100" --jq '
  [.check_runs[] | select(.app.slug == "github-actions" and .conclusion == "success") | .name]
  | [index("Im Browser spielen (iphone)", "Im Browser spielen (desktop)")]
  | all(. != null)') || nein 'Prüfungen nicht lesbar.'
[ "$bestanden" = true ] || nein 'Im Pull Request fehlt ein grüner Browser-Test.'

echo "Schon geprüft als $kopf." >&2
echo ja
