#!/usr/bin/env bash
# Download directly from Fontshare for first-party web use. Keep font files outside Git.
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p public/fonts
for family in Satoshi Gambetta; do
  slug=$(echo "$family" | tr '[:upper:]' '[:lower:]')
  curl -fsSL --retry 2 --max-time 40 --proto '=https' "https://api.fontshare.com/v2/fonts/download/$slug" -o "$tmp/$family.zip"
  unzip -p "$tmp/$family.zip" "*/License/FFL.txt" > "public/fonts/$family-license.txt"
  files="Variable"
  if [ "$family" = Gambetta ]; then files="Medium MediumItalic"; fi
  for variant in $files; do
    name="$family-$variant.woff2"
    unzip -p "$tmp/$family.zip" "*/WEB/fonts/$name" > "public/fonts/$name"
    test "$(head -c 4 "public/fonts/$name")" = "wOF2"
  done
done
