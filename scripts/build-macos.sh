#!/usr/bin/env bash
set -euo pipefail

# Build macOS artifacts with Tauri v2
# Usage:
#   scripts/build-macos.sh arm64|x64|universal

TARGET="${1:-arm64}"
case "$TARGET" in
  arm64)
    RUST_TARGET=aarch64-apple-darwin
    ;;
  x64|amd64)
    RUST_TARGET=x86_64-apple-darwin
    ;;
  universal)
    RUST_TARGET=universal-apple-darwin
    ;;
  *)
    echo "Unknown target: $TARGET (expected arm64|x64|universal)" >&2
    exit 1
    ;;
esac

echo "==> Installing Rust target: $RUST_TARGET"
if [[ "$RUST_TARGET" != "universal-apple-darwin" ]]; then
  rustup target add "$RUST_TARGET" || true
fi

echo "==> Installing Node deps"
npm ci || npm install

echo "==> Web build"
npm run build

echo "==> Tauri build ($RUST_TARGET)"
npx tauri build --target "$RUST_TARGET" --ci

echo "==> Artifacts"
ls -alh src-tauri/target/*/release/bundle || true

echo "Done."


