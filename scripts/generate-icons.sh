#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT_DIR/assets/branding/app-logo-1024.png"
IOS_DIR="$ROOT_DIR/ios/DailyExpenseApp/Images.xcassets/AppIcon.appiconset"
ANDROID_RES="$ROOT_DIR/android/app/src/main/res"

if [[ ! -f "$SRC" ]]; then
  echo "❌ Missing source logo: $SRC"
  echo "Add your file as assets/branding/app-logo-1024.png"
  exit 1
fi

mkdir -p "$IOS_DIR"

resize_png() {
  local input="$1"
  local size="$2"
  local output="$3"
  sips -s format png -z "$size" "$size" "$input" --out "$output" >/dev/null
}

echo "🎨 Generating Android launcher icons..."
resize_png "$SRC" 48  "$ANDROID_RES/mipmap-mdpi/ic_launcher.png"
resize_png "$SRC" 72  "$ANDROID_RES/mipmap-hdpi/ic_launcher.png"
resize_png "$SRC" 96  "$ANDROID_RES/mipmap-xhdpi/ic_launcher.png"
resize_png "$SRC" 144 "$ANDROID_RES/mipmap-xxhdpi/ic_launcher.png"
resize_png "$SRC" 192 "$ANDROID_RES/mipmap-xxxhdpi/ic_launcher.png"

cp "$ANDROID_RES/mipmap-mdpi/ic_launcher.png" "$ANDROID_RES/mipmap-mdpi/ic_launcher_round.png"
cp "$ANDROID_RES/mipmap-hdpi/ic_launcher.png" "$ANDROID_RES/mipmap-hdpi/ic_launcher_round.png"
cp "$ANDROID_RES/mipmap-xhdpi/ic_launcher.png" "$ANDROID_RES/mipmap-xhdpi/ic_launcher_round.png"
cp "$ANDROID_RES/mipmap-xxhdpi/ic_launcher.png" "$ANDROID_RES/mipmap-xxhdpi/ic_launcher_round.png"
cp "$ANDROID_RES/mipmap-xxxhdpi/ic_launcher.png" "$ANDROID_RES/mipmap-xxxhdpi/ic_launcher_round.png"

echo "🍎 Generating iOS app icons..."
resize_png "$SRC" 40   "$IOS_DIR/icon-20@2x.png"
resize_png "$SRC" 60   "$IOS_DIR/icon-20@3x.png"
resize_png "$SRC" 58   "$IOS_DIR/icon-29@2x.png"
resize_png "$SRC" 87   "$IOS_DIR/icon-29@3x.png"
resize_png "$SRC" 80   "$IOS_DIR/icon-40@2x.png"
resize_png "$SRC" 120  "$IOS_DIR/icon-40@3x.png"
resize_png "$SRC" 120  "$IOS_DIR/icon-60@2x.png"
resize_png "$SRC" 180  "$IOS_DIR/icon-60@3x.png"
resize_png "$SRC" 1024 "$IOS_DIR/icon-1024.png"

cat > "$IOS_DIR/Contents.json" << 'JSON'
{
  "images" : [
    {
      "filename" : "icon-20@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "20x20"
    },
    {
      "filename" : "icon-20@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "20x20"
    },
    {
      "filename" : "icon-29@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "29x29"
    },
    {
      "filename" : "icon-29@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "29x29"
    },
    {
      "filename" : "icon-40@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "40x40"
    },
    {
      "filename" : "icon-40@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "40x40"
    },
    {
      "filename" : "icon-60@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "60x60"
    },
    {
      "filename" : "icon-60@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "60x60"
    },
    {
      "filename" : "icon-1024.png",
      "idiom" : "ios-marketing",
      "scale" : "1x",
      "size" : "1024x1024"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
JSON

chmod +x "$ROOT_DIR/scripts/generate-icons.sh"

echo "✅ Icon generation complete"
