#!/bin/bash
# Generate all game assets using Ollama FLUX.2 Klein.
# Ollama auto-saves images to CWD with descriptive filenames;
# we cd to each target dir, generate, then rename.

set -e
cd "$(dirname "$0")/.."

ASSETS_DIR="$(pwd)/assets"
PORTRAITS="$ASSETS_DIR/portraits"
SCENES="$ASSETS_DIR/scenes"
DOCUMENTS="$ASSETS_DIR/documents"

mkdir -p "$PORTRAITS" "$SCENES" "$DOCUMENTS"

generate() {
  local dir="$1" name="$2" shift 2
  echo "  → $name"
  cd "$dir"
  rm -f ./*.png 2>/dev/null; true
  ollama run x/flux2-klein "$*" > /dev/null 2>&1
  mv ./*.png "$name" 2>/dev/null
  cd "$OLDPWD"
}

echo "=== Character Portraits ==="

generate "$PORTRAITS" frank_cowperwood.png \
  "Oil painting portrait of Frank Cowperwood, a 30-year-old American financier in 1860s Philadelphia. Striking gray eyes, light-brown mustache, well-dressed in a dark wool suit with vest and cravat. Calm, inscrutable expression. Medium build, erect posture. Standing in a richly appointed Victorian office with dark wood paneling and gaslight. Gilded Age portraiture style."

generate "$PORTRAITS" aileen_butler.png \
  "Oil painting portrait of Aileen Butler, a beautiful 20-year-old Irish-American woman in 1860s Philadelphia. Golden-red hair worn up with loose curls, large sparkling eyes, exquisite fair complexion. Wearing an elegant emerald green silk evening gown with lace trim. Vibrant, passionate expression. Gilded Age portraiture style."

generate "$PORTRAITS" edward_butler.png \
  "Oil painting portrait of Edward Butler, an elderly Irish-American political boss in 1860s Philadelphia. Large build, deep gray eyes under shaggy white brows, strong Irish features. His hands are clasped together on a mahogany desk, five fingers visible and anatomically correct. Wearing a dark broadcloth coat. Gruff, powerful presence. Gilded Age portraiture style."

generate "$PORTRAITS" lillian_cowperwood.png \
  "Oil painting portrait of Lillian Cowperwood, a gentle woman in her late 30s in 1860s Philadelphia. Dark hair, soft features, wearing a modest cream-colored day dress with high collar. Tranquil, sweet expression tinged with melancholy. Gilded Age portraiture style."

generate "$PORTRAITS" george_stener.png \
  "Oil painting portrait of George Stener, a middle-aged man in 1860s Philadelphia. Pale, flaccid features, weak eyes, nervous expression. Wearing a slightly ill-fitting suit. Soft, worried look. Gilded Age portraiture style."

generate "$PORTRAITS" henry_mollenhauer.png \
  "Oil painting portrait of Henry Mollenhauer, an elderly German-American political boss in 1860s Philadelphia. Aristocratic bearing, cold intelligent eyes, immaculately dressed in dark suit with silk cravat. Detached, calculating expression. Gilded Age portraiture style."

generate "$PORTRAITS" mark_simpson.png \
  "Oil painting portrait of Mark Simpson, a United States Senator in 1860s Philadelphia. Refined, cultured appearance, graying hair, wearing a fine dark suit. Coldly courteous expression. Gilded Age portraiture style."

echo "=== Scene Illustrations ==="

generate "$SCENES" exchange_floor.png \
  "The Philadelphia Stock Exchange on Third Street, 1860s. Large chaotic trading floor filled with men in dark suits shouting and gesturing. High ceilings, gaslight fixtures, columns. Chalkboards with stock prices. Gilded Age financial district, dramatic lighting."

generate "$SCENES" bank_interior.png \
  "Interior of a Philadelphia bank in 1853, Third National Bank. Young 13-year-old boy with gray eyes and light-brown hair, small for his age, dressed in period-appropriate 1850s clothing, standing at a tall mahogany counter. Mahogany paneling, brass fixtures, teller cages, a massive iron vault door in background. Gaslight chandeliers, clerks in frock coats at high desks. Gilded Age banking interior. Oil painting style."

generate "$SCENES" butler_study.png \
  "Edward Butler's private study, 1860s Philadelphia. Dark wood paneling, leather chairs, heavy draperies, gaslight lamp on a massive desk. Shelves of leather-bound books. A powerful man's inner sanctum. Warm, ominous atmosphere."

generate "$SCENES" cowperwood_mansion.png \
  "The Cowperwood mansion at 1937 Girard Avenue, Philadelphia, 1860s. Three-story gray-green stone townhouse with ornate ironwork, tall windows, gas lamps flanking the front door. Wealthy residential street in winter. Gilded Age affluence."

generate "$SCENES" eastern_penitentiary.png \
  "A large stone sign mounted on the main gate reading 'EASTERN STATE PENITENTIARY' in carved letters, Philadelphia 1870s. Massive gray stone prison with high walls in a radial spoke-and-hub layout. Guard towers, narrow slit windows. Stark, imposing, under gray winter sky. Oil painting style, dramatic lighting."

generate "$SCENES" tenth_street_house.png \
  "A modest rented house on Tenth Street, Philadelphia, 1860s. Two-story brick row house with drawn curtains, gaslight glowing faintly inside. Anonymous, discreet. Evening atmosphere with wet cobblestone street."

echo "=== Document Props ==="

generate "$DOCUMENTS" stock_certificate.png \
  "A framed stock certificate mounted on a dark wood-paneled office wall, 1860s Philadelphia. The certificate reads 'Philadelphia and Reading Railroad Company' in bold ornate lettering clearly visible through the glass frame, with decorative engraved borders. Gaslight reflecting off the glass. Gilded Age financial office atmosphere. Oil painting style."

generate "$DOCUMENTS" newspaper_chicago_fire.png \
  "A newspaper pinned to a public notice board on a busy Philadelphia street corner, 1871. The newspaper headline reads 'CHICAGO IN FLAMES' in large bold letters clearly visible, with subheading 'Financial Markets Reeling.' Dense columns of Victorian-era newsprint text. People gathered reading with concerned expressions. Wet cobblestone street, gaslight lamps. Gilded Age urban atmosphere. Oil painting style."

generate "$DOCUMENTS" letter_aileen.png \
  "A cream-colored love letter pinned to a mahogany desk by candlelight, 1860s. The letter reads 'My Dearest Frank' in flowing script clearly visible on the page, with the rest of the text elegantly written in brown ink. Rose petals scattered nearby, a woman's lace handkerchief beside it. Warm gaslight reflections on the polished wood surface. Gilded Age romantic atmosphere. Oil painting style."

echo "=== All assets generated ==="
echo "Copying to app assets..."
cp -r "$ASSETS_DIR/"* "$(pwd)/app/assets/"
echo "Done."
