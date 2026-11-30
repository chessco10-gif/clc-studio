# CLC Studio (iPhone) — instalar desde Windows, sin Mac

## Parte 1: compilar en la nube (GitHub, gratis)
1. Crea cuenta en github.com. Botón "+" → New repository → nombre `clc-studio`, **Public** (los repos públicos tienen minutos de Mac gratis) → Create.
2. En el repo: "uploading an existing file" → arrastra TODO el contenido de esta carpeta (incluye la carpeta oculta `.github`; si Windows no la deja subir, crea el archivo a mano: Add file → Create new file → nombre `.github/workflows/build.yml` y pega el contenido) → Commit.
3. Pestaña **Actions** → "Compilar CLC Studio" → **Run workflow**. Tarda ~5–10 min.
4. Al terminar (palomita verde) entra a esa ejecución → abajo, **Artifacts** → descarga `CLCStudio-ipa` → descomprime → `CLCStudio.ipa`.

## Parte 2: instalar en el iPhone desde Windows
1. Instala **iTunes** (versión de Microsoft Store NO sirve; usa la de apple.com) y **Sideloadly** (sideloadly.io).
2. Conecta el iPhone por cable, "Confiar".
3. En Sideloadly: arrastra `CLCStudio.ipa`, escribe tu Apple ID → Start.
4. iPhone: Ajustes → Privacidad y seguridad → Modo de desarrollador → Activar (reinicia).
5. Ajustes → General → VPN y administración de dispositivos → tu Apple ID → Confiar.
6. Abre CLC Studio.

Con Apple ID gratis la app caduca a los 7 días: repite el paso 3 de la Parte 2 (sin recompilar).
