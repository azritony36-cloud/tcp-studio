#!/usr/bin/env bash
# TCP Studio toolkit installer (Ubuntu 24.04). Safe to re-run: skips what is already there.
# Run from the tcp-studio folder: bash setup.sh
set -euo pipefail
cd "$(dirname "$0")"

# System: Manim libs, ImageMagick (anatomy-reveal), ffmpeg
if ! dpkg -s libpango1.0-dev imagemagick ffmpeg >/dev/null 2>&1; then
  sudo_cmd=""; [ "$(id -u)" -ne 0 ] && sudo_cmd="sudo"
  $sudo_cmd apt-get update -qq
  DEBIAN_FRONTEND=noninteractive $sudo_cmd apt-get install -y -qq ffmpeg libcairo2-dev libpango1.0-dev pkg-config imagemagick
fi

# Blender 5.2 LTS (Scenario Blender skills need 5.2)
if ! blender --version 2>/dev/null | grep -q "Blender 5.2"; then
  V=5.2.5; F=blender-$V-linux-x64.tar.xz; T=$(mktemp -d)
  curl -fsSL -o "$T/$F" "https://download.blender.org/release/Blender5.2/$F"
  (cd "$T" && curl -fsSL "https://download.blender.org/release/Blender5.2/blender-$V.sha256" | grep linux-x64 | sha256sum -c -)
  tar -xJf "$T/$F" -C /opt && ln -sf "/opt/blender-$V-linux-x64/blender" /usr/local/bin/blender && rm -rf "$T"
fi

# JS: Remotion, GSAP, Anime.js, Lottie, Three.js + friends, Curtains, VFX-JS, WaveSurfer, brand fonts
[ -d node_modules ] || npm install --no-fund --no-audit

# Python: WhisperX, librosa, Essentia, Warp, MaterialX, OpenTimelineIO, Manim
if [ ! -x .venv/bin/python ]; then
  uv venv -q --python 3.12 .venv
  uv pip install -p .venv -r requirements.txt
fi

# ComfyUI (own env)
[ -d tools/ComfyUI ] || git clone -q --depth 1 https://github.com/Comfy-Org/ComfyUI tools/ComfyUI
if [ ! -x tools/ComfyUI/.venv/bin/python ]; then
  (cd tools/ComfyUI && uv venv -q --python 3.12 .venv && uv pip install -p .venv -r requirements.txt)
fi
[ -d tools/OrigamiSimulator ] || git clone -q --depth 1 https://github.com/amandaghassaei/OrigamiSimulator tools/OrigamiSimulator

echo "TCP Studio toolkit ready."
