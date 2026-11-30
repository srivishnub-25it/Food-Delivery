#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
work_dir=$(mktemp -d)
trap 'rm -rf -- "$work_dir"' EXIT

site_dir="$work_dir/site"
app_assets="$work_dir/assets"
app_site="$app_assets/site"
vendor_dir="$app_site/js/vendor"
mkdir -p "$site_dir" "$app_site" "$vendor_dir" "$work_dir/classes" "$work_dir/dex"
cp -R index.html login.html register.html css js assets "$site_dir/"
cp -R "$site_dir/". "$app_site/"

download() {
  curl --fail --silent --show-error --location --retry 3 --max-time 180 "$1" --output "$2"
}

bundle_package() {
  local archive="$work_dir/$2.tgz"
  download "https://registry.npmjs.org/$1" "$archive"
  if [[ -n "$3" ]]; then
    tar -xOzf "$archive" "package/$3" > "$vendor_dir/$2.js"
  fi
  tar -xOzf "$archive" "package/$4" > "$vendor_dir/$2-license.txt"
}

bundle_package 'chart.js/-/chart.js-4.4.7.tgz' chart 'dist/chart.umd.js' LICENSE.md
bundle_package '@kurkle/color/-/color-0.3.2.tgz' chart-color '' LICENSE.md
bundle_package 'jspdf/-/jspdf-2.5.1.tgz' jspdf 'dist/jspdf.umd.min.js' LICENSE
bundle_package 'lucide/-/lucide-0.468.0.tgz' lucide 'dist/umd/lucide.min.js' LICENSE

sed -i \
  -e '/https:\/\/fonts\.google/d' \
  -e '/https:\/\/fonts\.gstatic/d' \
  -e '/id="android-download"/d' \
  -e 's|https://cdn\.jsdelivr\.net/npm/chart\.js@4\.4\.7/dist/chart\.umd\.min\.js|js/vendor/chart.js|g' \
  -e 's|https://cdnjs\.cloudflare\.com/ajax/libs/jspdf/2\.5\.1/jspdf\.umd\.min\.js|js/vendor/jspdf.js|g' \
  -e 's|https://unpkg\.com/lucide@latest/dist/umd/lucide\.min\.js|js/vendor/lucide.js|g' \
  "$app_site/"*.html

if grep -E '<(script|link) [^>]*(src|href)="https?://' "$app_site/"*.html; then
  echo 'The Android app must bundle its JavaScript and stylesheet dependencies.' >&2
  exit 1
fi

sdk_repository='https://dl.google.com/android/repository'
download "$sdk_repository/platform-35_r02.zip" "$work_dir/platform.zip"
download "$sdk_repository/build-tools_r35.0.1_linux.zip" "$work_dir/tools.zip"
(
  cd "$work_dir"
  sha256sum --check <<'CHECKSUMS'
0988cacad01b38a18a47bac14a0695f246bc76c1b06c0eeb8eb0dc825ab0c8e0  platform.zip
5993499f3229a021b89f87088c57242aeefaa62316bf3d69da7de40bfd5350f1  tools.zip
CHECKSUMS
  unzip -q platform.zip android-35/android.jar
  unzip -q tools.zip
)

android_jar="$work_dir/android-35/android.jar"
tools_dir="$work_dir/android-15"
"$tools_dir/aapt2" compile --dir android/res -o "$work_dir/resources.zip"
"$tools_dir/aapt2" link -I "$android_jar" --manifest android/AndroidManifest.xml \
  -A "$app_assets" -o "$work_dir/unsigned.apk" "$work_dir/resources.zip"
javac --release 8 -classpath "$android_jar" -d "$work_dir/classes" \
  android/src/com/deliverypro/mobile/MainActivity.java
jar cf "$work_dir/classes.jar" -C "$work_dir/classes" .
"$tools_dir/d8" --release --min-api 26 --lib "$android_jar" --output "$work_dir/dex" "$work_dir/classes.jar"
zip -q -j "$work_dir/unsigned.apk" "$work_dir/dex/classes.dex"
"$tools_dir/zipalign" -f 4 "$work_dir/unsigned.apk" "$work_dir/aligned.apk"

preview_key=$(openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 2>/dev/null)
openssl req -new -x509 -sha256 -days 3650 -subj '/CN=DeliveryPro Preview' \
  -key <(printf '%s\n' "$preview_key") -out "$work_dir/cert.pem"
"$tools_dir/apksigner" sign --v4-signing-enabled false --out "$work_dir/deliverypro.apk" \
  --key <(printf '%s\n' "$preview_key" | openssl pkcs8 -topk8 -nocrypt -outform DER) \
  --cert "$work_dir/cert.pem" "$work_dir/aligned.apk"
unset preview_key
"$tools_dir/apksigner" verify "$work_dir/deliverypro.apk"

mkdir -p dist/downloads
cp -R "$site_dir/". dist/
install -m 644 "$work_dir/deliverypro.apk" dist/downloads/deliverypro.apk
