#!/bin/sh
# ventana.sh <carpeta nueva>: prepara la ventana propia del juego (Electron)
set -e
V=45.8.0
S=3cd5f5ac6fceb1a79f4ec6c581ae533f254303836680a9a4144a1fafe889a9e3
H=$(cd "$(dirname "$0")" && pwd); O=$1; T=$(mktemp -d); Z=${ELECTRON_ZIP:-$T/e.zip}
[ -f "$Z" ] || curl -fsSL --retry 3 -o "$Z" "https://github.com/electron/electron/releases/download/v$V/electron-v$V-linux-x64.zip"
echo "$S  $Z" | sha256sum -c -
mkdir -p "$O"; unzip -qo "$Z" -d "$O"
mv "$O/electron" "$O/fish-survivors"
find "$O/locales" -type f ! -name 'es.pak' ! -name 'es-419.pak' ! -name 'en-US.pak' -delete
rm -f "$O/resources/default_app.asar"
mkdir -p "$O/resources/app"
cp "$H/ventana/package.json" "$H/ventana/main.js" "$H/ventana/preload.js" "$H/icon.png" "$O/resources/app/"
