#!/bin/sh
# deb.sh <binario> <versión> <salida.deb> <ventana>: arma el instalador de Linux
set -e
H=$(cd "$(dirname "$0")" && pwd); D=$(mktemp -d); R="$D/fish-survivors"
mkdir -p "$R/DEBIAN" "$R/opt/fish-survivors" "$R/usr/share/applications" "$R/usr/share/icons/hicolor/256x256/apps"
install -m755 "$1" "$R/opt/fish-survivors/fish-survivors"
cp -r "$4" "$R/opt/fish-survivors/ventana"
find "$R/opt/fish-survivors/ventana" -type d -exec chmod 755 {} +
find "$R/opt/fish-survivors/ventana" -type f -exec chmod 644 {} +
chmod 755 "$R/opt/fish-survivors/ventana/fish-survivors" "$R/opt/fish-survivors/ventana/chrome_crashpad_handler"
chmod 4755 "$R/opt/fish-survivors/ventana/chrome-sandbox" # el aislamiento de seguridad de Chromium lo necesita
install -m644 "$H/icon.png" "$R/usr/share/icons/hicolor/256x256/apps/fish-survivors.png"
cat > "$R/usr/share/applications/fish-survivors.desktop" <<J
[Desktop Entry]
Type=Application
Name=Fish Survivors
Comment=Come, evoluciona y resiste la horda
Exec=/opt/fish-survivors/fish-survivors
Icon=fish-survivors
Categories=Game;ActionGame;
Terminal=false
StartupWMClass=fish-survivors
J
cat > "$R/DEBIAN/control" <<J
Package: fish-survivors
Version: $2
Section: games
Priority: optional
Architecture: amd64
Depends: libgtk-3-0 | libgtk-3-0t64, libnss3, libasound2 | libasound2t64, libgbm1
Recommends: xdg-utils
Installed-Size: $(du -sk "$R/opt" | cut -f1)
Maintainer: Destiny <destiny@localhost>
Homepage: https://github.com/Cachy243/fish-survivors
Description: Juego de hordas con peces que evolucionan
 Come, evoluciona en 50 animales y vence a 4 jefes.
J
chmod 755 "$D" "$R" "$R/DEBIAN"; chmod 644 "$R/DEBIAN/control" "$R/usr/share/applications/fish-survivors.desktop"
dpkg-deb --root-owner-group -Zxz --build "$R" "$3"
