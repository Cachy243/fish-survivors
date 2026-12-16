#!/bin/sh
# deb.sh <binario> <versión> <salida.deb>: arma el instalador de Linux
set -e
H=$(cd "$(dirname "$0")" && pwd); D=$(mktemp -d); R="$D/fish-survivors"
mkdir -p "$R/DEBIAN" "$R/opt/fish-survivors" "$R/usr/share/applications" "$R/usr/share/icons/hicolor/256x256/apps"
install -m755 "$1" "$R/opt/fish-survivors/fish-survivors"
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
J
cat > "$R/DEBIAN/control" <<J
Package: fish-survivors
Version: $2
Section: games
Priority: optional
Architecture: amd64
Recommends: xdg-utils
Installed-Size: $(du -sk "$R/opt" | cut -f1)
Maintainer: Destiny <destiny@localhost>
Homepage: https://github.com/Cachy243/fish-survivors
Description: Juego de hordas con peces que evolucionan
 Come, evoluciona en 50 animales y vence a 4 jefes.
J
chmod 755 "$D" "$R" "$R/DEBIAN"; chmod 644 "$R/DEBIAN/control" "$R/usr/share/applications/fish-survivors.desktop"
dpkg-deb --root-owner-group --build "$R" "$3"
