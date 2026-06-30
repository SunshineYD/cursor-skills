#!/usr/bin/env bash
# Link each skill subdirectory (containing SKILL.md) into Cursor skills folder.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CURSOR_SKILLS="${CURSOR_SKILLS_DIR:-${HOME}/.cursor/skills}"

mkdir -p "$CURSOR_SKILLS"

linked=0
for skill_dir in "$REPO_ROOT"/*/; do
  [[ -f "${skill_dir}SKILL.md" ]] || continue
  name="$(basename "$skill_dir")"
  target="${CURSOR_SKILLS}/${name}"
  source="$(cd "$skill_dir" && pwd)"

  if [[ -e "$target" && ! -L "$target" ]]; then
    echo "Skip ${name}: ${target} exists and is not a symlink (remove manually or backup first)" >&2
    continue
  fi

  if ln -sfn "$source" "$target" 2>/dev/null; then
    echo "Linked ${name}"
    echo "  ${target} -> ${source}"
  else
    echo "Symlink failed for ${name}, copying instead..."
    rm -rf "$target"
    cp -R "$source" "$target"
    echo "Copied ${name} to ${target}"
  fi
  linked=$((linked + 1))
done

if [[ "$linked" -eq 0 ]]; then
  echo "No skills found (expected subdirs with SKILL.md)" >&2
  exit 1
fi

echo "Done. ${linked} skill(s) linked under ${CURSOR_SKILLS}"
