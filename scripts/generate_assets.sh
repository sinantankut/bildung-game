#!/bin/bash
set -e

ASSETS_DIR="/Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/assets"
PORTRAITS="$ASSETS_DIR/portraits"
SCENES="$ASSETS_DIR/scenes"
DOCUMENTS="$ASSETS_DIR/documents"

mkdir -p "$PORTRAITS" "$SCENES" "$DOCUMENTS"

# === CHARACTER PORTRAITS (Z-Image Turbo) ===

echo "Generating character portraits..."

ollama run x/z-image-turbo \
  "Oil painting portrait of Frank Cowperwood, a 30-year-old American financier in 1860s Philadelphia. Striking gray eyes, light-brown mustache, well-dressed in a dark wool suit with vest and cravat. Calm, inscrutable expression. Medium build, erect posture. Standing in a richly appointed Victorian office with dark wood paneling and gaslight. Gilded Age portraiture style, John Singer Sargent influence." \
  > "$PORTRAITS/frank_cowperwood.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Aileen Butler, a beautiful 20-year-old Irish-American woman in 1860s Philadelphia. Golden-red hair worn up with loose curls, large sparkling eyes, exquisite fair complexion, full throat and neck. Wearing an elegant emerald green silk evening gown with lace trim. Vibrant, passionate expression. Gilded Age portraiture style, John Singer Sargent influence." \
  > "$PORTRAITS/aileen_butler.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Edward Butler, an elderly Irish-American political boss in 1860s Philadelphia. Large build, deep gray eyes under shaggy white brows, strong Irish features, large weathered hands resting on a desk. Wearing a dark broadcloth coat. Gruff, powerful, patriarchal presence. Gilded Age portraiture style." \
  > "$PORTRAITS/edward_butler.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Lillian Cowperwood, a gentle woman in her late 30s in 1860s Philadelphia. Dark hair, soft features, wearing a modest cream-colored day dress with high collar. Tranquil, sweet expression tinged with melancholy. Gilded Age portraiture style." \
  > "$PORTRAITS/lillian_cowperwood.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of George Stener, a middle-aged man in 1860s Philadelphia. Pale, flaccid features, weak eyes, nervous expression. Wearing a slightly ill-fitting suit. Soft, worried look. Gilded Age portraiture style." \
  > "$PORTRAITS/george_stener.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Henry Mollenhauer, an elderly German-American political boss in 1860s Philadelphia. Aristocratic bearing, cold intelligent eyes, immaculately dressed in dark suit with silk cravat. Detached, calculating expression. Gilded Age portraiture style." \
  > "$PORTRAITS/henry_mollenhauer.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Mark Simpson, a United States Senator in 1860s Philadelphia. Refined, cultured appearance, graying hair, wearing a fine dark suit. Art collector's discerning eye. Coldly courteous expression. Gilded Age portraiture style." \
  > "$PORTRAITS/mark_simpson.png"

# === SCENE ILLUSTRATIONS (Z-Image Turbo) ===

echo "Generating scene illustrations..."

ollama run x/z-image-turbo \
  "The Philadelphia Stock Exchange on Third Street, 1860s. Large chaotic trading floor filled with men in dark suits shouting and gesturing. High ceilings, gaslight fixtures, columns. Piles of paper, chalkboards with stock prices. Gilded Age financial district, dramatic lighting." \
  > "$SCENES/exchange_floor.png"

ollama run x/z-image-turbo \
  "Edward Butler's private study, 1860s Philadelphia. Dark wood paneling, leather chairs, heavy draperies, gaslight lamp on a massive desk. Shelves of leather-bound books. A powerful man's inner sanctum. Warm, ominous atmosphere." \
  > "$SCENES/butler_study.png"

ollama run x/z-image-turbo \
  "The Cowperwood mansion at 1937 Girard Avenue, Philadelphia, 1860s. Three-story gray-green stone townhouse with ornate ironwork, tall windows, gas lamps flanking the front door. Wealthy residential street in winter. Gilded Age affluence." \
  > "$SCENES/cowperwood_mansion.png"

ollama run x/z-image-turbo \
  "Eastern Penitentiary, Philadelphia, 1870s. Massive gray stone prison with 35-foot walls, radial wings extending like octopus tentacles. Guard towers, narrow slit windows. Stark, imposing, under gray winter sky." \
  > "$SCENES/eastern_penitentiary.png"

ollama run x/z-image-turbo \
  "A modest rented house on Tenth Street, Philadelphia, 1860s. Two-story brick row house with drawn curtains, gaslight glowing faintly inside. Anonymous, discreet. Evening atmosphere with wet cobblestone street." \
  > "$SCENES/tenth_street_house.png"

# === DOCUMENT PROPS (FLUX.2 Klein) ===

echo "Generating document props..."

ollama run x/flux2-klein \
  "A vintage 1860s stock certificate for the Philadelphia & Reading Railroad Company. Ornate engraved border, formal typography, official seals, signatures in brown ink, parchment paper texture. Period-authentic financial document." \
  > "$DOCUMENTS/stock_certificate.png"

ollama run x/flux2-klein \
  "Front page of the Philadelphia Inquirer newspaper, dated October 9, 1871. Headline about the Great Chicago Fire and financial panic. Dense columns of text, period typography, Victorian newspaper layout." \
  > "$DOCUMENTS/newspaper_chicago_fire.png"

ollama run x/flux2-klein \
  "A handwritten letter on cream stationery, 1860s. Elegant cursive script in brown ink. The letter is from Aileen Butler to Frank Cowperwood, expressing devotion. Romantic, secret correspondence aesthetic." \
  > "$DOCUMENTS/letter_aileen.png"

echo "All assets generated. Copying to app assets directory..."
cp -r "$ASSETS_DIR/"* "/Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app/assets/"

echo "Done."
