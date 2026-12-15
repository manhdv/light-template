#!/usr/bin/env bash
# Rebuild the self-hosted Latin + Vietnamese subset fonts in public/fonts/.
#
# Requires Python fonttools (pip install fonttools brotli) and curl.
# The site build does not need Python; the generated WOFF2 files are committed.
set -euo pipefail
cd "$(dirname "$0")/.."

# Full Latin-1 is required: Vietnamese uses à, á, ã, è, é, ì, í, ò, ó, õ, ù,
# ú, ý in addition to the Latin Extended-A/Additional glyphs. Dropping Latin-1
# makes those syllables fall back to another font and look inconsistent.
UNICODES="U+0020-007E,U+00A0-00FF,U+0100-017F,U+01A0-01A1,U+01AF-01B0,U+0300-0309,U+0323,U+0329,U+1EA0-1EF9,U+2013,U+2014,U+2018-201D,U+2020-2022,U+2026,U+20AB,U+2190-2193,U+2212,U+2215,U+25B2,U+25BC"
FEATURES="kern,liga,clig,calt,ccmp,locl"
TMP=".tmp/fonts"

mkdir -p public/fonts "$TMP"

# Full variable/static fonts from the upstream Google Fonts repository. The
# Fontsource packages split Vietnamese into a separate file without ASCII, so
# they cannot be used to build one combined subset.
curl -fsSL "https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/SourceSerif4%5Bopsz,wght%5D.ttf" -o "$TMP/SourceSerif4.ttf"
curl -fsSL "https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/IBMPlexSans%5Bwdth,wght%5D.ttf" -o "$TMP/IBMPlexSans.ttf"
curl -fsSL "https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexmono/IBMPlexMono-Regular.ttf" -o "$TMP/IBMPlexMono-Regular.ttf"

# Pin unused axes and limit weight to the range the CSS actually uses, which
# keeps the files small while retaining every Vietnamese glyph.
python3 - <<'PY'
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

for src, dst, loc in [
    ('.tmp/fonts/SourceSerif4.ttf', '.tmp/fonts/SourceSerif4-pin.ttf', {'opsz': 20, 'wght': (400, 700)}),
    ('.tmp/fonts/IBMPlexSans.ttf', '.tmp/fonts/IBMPlexSans-pin.ttf', {'wdth': 100, 'wght': (400, 700)}),
]:
    font = TTFont(src)
    instantiateVariableFont(font, loc, inplace=True, updateFontNames=False)
    font.save(dst)
PY

pyftsubset "$TMP/SourceSerif4-pin.ttf" \
  --unicodes="$UNICODES" --layout-features="$FEATURES" --no-hinting --flavor=woff2 \
  --output-file=public/fonts/source-serif-var.woff2

pyftsubset "$TMP/IBMPlexSans-pin.ttf" \
  --unicodes="$UNICODES" --layout-features="$FEATURES" --no-hinting --flavor=woff2 \
  --output-file=public/fonts/plex-sans-var.woff2

pyftsubset "$TMP/IBMPlexMono-Regular.ttf" \
  --unicodes="$UNICODES" --layout-features="$FEATURES" --no-hinting --flavor=woff2 \
  --output-file=public/fonts/plex-mono-400.woff2

echo "Fonts written to public/fonts/"
