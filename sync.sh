#!/usr/bin/env bash
set -euo pipefail

KIT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RULES_SRC="$KIT_ROOT/rules/CORE-SENIOR.md"
SKILLS_SRC="$KIT_ROOT/skills"
COMMANDS_SRC="$KIT_ROOT/commands"
TS="$(date +%Y%m%d-%H%M%S)"

AGY_ROOT="$HOME/.gemini"
AGY_CFG="$AGY_ROOT/config"
AGY_SKILLS="$AGY_CFG/skills"
CLAUDE_DIR="$HOME/.claude"
CLAUDE_SKILLS="$CLAUDE_DIR/skills"
CLAUDE_CMDS="$CLAUDE_DIR/commands"

sync_rule() {
	local src="$1"
	local dst="$2"
	mkdir -p "$(dirname "$dst")"
	if [ -f "$dst" ] && ! cmp -s "$src" "$dst"; then
		cp "$dst" "$dst.bak.$TS"
		echo "[Backup] $dst -> $dst.bak.$TS"
	fi
	cp "$src" "$dst"
	echo "[Rule] $dst"
}

link_skill() {
	local src="$1"
	local dst="$2"
	local name
	name="$(basename "$src")"
	mkdir -p "$(dirname "$dst")"

	if [ -L "$dst" ]; then
		rm "$dst"
	elif [ -d "$dst" ]; then
		local backup_dir
		backup_dir="$(dirname "$(dirname "$dst")")/_backup_skills_$TS"
		mkdir -p "$backup_dir"
		mv "$dst" "$backup_dir/$name"
		echo "[Backup] $dst -> $backup_dir/$name"
	fi

	ln -s "$src" "$dst"
	echo "[Symlink] $dst -> $src"
}

sync_rule "$RULES_SRC" "$CLAUDE_DIR/CLAUDE.md"
sync_rule "$RULES_SRC" "$AGY_ROOT/GEMINI.md"
sync_rule "$RULES_SRC" "$AGY_CFG/GEMINI.md"

mkdir -p "$AGY_SKILLS" "$CLAUDE_SKILLS"

for old in documentation reglas-y-estructura-de-modulos; do
	if [ -e "$AGY_SKILLS/$old" ]; then
		mkdir -p "$AGY_CFG/_backup_skills_$TS"
		mv "$AGY_SKILLS/$old" "$AGY_CFG/_backup_skills_$TS/$old"
		echo "[Cleanup] $old movida a respaldo"
	fi
done

for dir in "$SKILLS_SRC"/*/; do
	[ -d "$dir" ] || continue
	name="$(basename "$dir")"
	if [ -f "$dir/package.json" ] && [ ! -d "$dir/node_modules" ]; then
		echo "[Deps] Instalando dependencias en $name..."
		if command -v pnpm >/dev/null 2>&1; then
			pnpm --dir "$dir" install >/dev/null
		elif command -v npm >/dev/null 2>&1; then
			npm --prefix "$dir" install >/dev/null
		fi
	fi
	link_skill "${dir%/}" "$AGY_SKILLS/$name"
	link_skill "${dir%/}" "$CLAUDE_SKILLS/$name"
done

if [ -d "$COMMANDS_SRC" ]; then
	mkdir -p "$CLAUDE_CMDS"
	for cmd in "$COMMANDS_SRC"/*.md; do
		[ -f "$cmd" ] || continue
		cp "$cmd" "$CLAUDE_CMDS/$(basename "$cmd")"
		echo "[Command] $CLAUDE_CMDS/$(basename "$cmd")"
	done
fi

echo "Sincronizacion completa en Antigravity y Claude Code."
