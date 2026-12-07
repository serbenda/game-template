#!/usr/bin/env bash
# Checks every commit between two revisions:
# - author and committer are listed in .github/OWNER (merges made by GitHub are allowed);
# - the message has no co-author lines or tool signatures ("Generated with …").
# Commits made by the bots in BOTS (Dependabot's update PRs) are allowed as they are.
# Usage: tools/check_commits.sh <base> <head>
set -euo pipefail

base="${1:-}"
head="${2:-HEAD}"
if [ -z "$base" ] || printf '%s' "$base" | grep -Eq '^0+$'; then
  range="$head"
else
  range="$base..$head"
fi

allowed="$(grep -v '^#' .github/OWNER | sed '/^\s*$/d')"
BOTS='^dependabot\[bot\] <[0-9]+\+dependabot\[bot\]@users\.noreply\.github\.com>$'
fail=0
while IFS= read -r sha; do
  author="$(git log -1 --format='%an <%ae>' "$sha")"
  committer="$(git log -1 --format='%cn <%ce>' "$sha")"
  message="$(git log -1 --format='%B' "$sha")"
  if grep -Eq "$BOTS" <<<"$author"; then echo "$sha: Dependabot, allowed"; continue; fi
  if ! grep -qxF "$author" <<<"$allowed"; then
    echo "::error::$sha: author not allowed: $author"; fail=1
  fi
  if [ "$committer" != "GitHub <noreply@github.com>" ] && ! grep -qxF "$committer" <<<"$allowed"; then
    echo "::error::$sha: committer not allowed: $committer"; fail=1
  fi
  if grep -Eiq '^(co-authored-by|generated with|signed-off-by: .*bot)' <<<"$message"; then
    echo "::error::$sha: co-author or tool signature in the message"; fail=1
  fi
done < <(git rev-list --no-merges "$range")

if [ "$fail" -ne 0 ]; then exit 1; fi
echo "Commits OK"
