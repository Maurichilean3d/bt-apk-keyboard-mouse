# BT APK Keyboard + Mouse (Android HID)

Este repo incluye una app Android instalable que usa la UI existente (teclado + trackpad) y la conecta a Bluetooth HID para controlar un PC.

## Qué hay en el repo

- Frontend React/Vite con teclado y trackpad (`src/`).
- App Android nativa (`android/`) con `WebView` + puente JavaScript `AndroidHid`.
- Implementación HID nativa en Kotlin (`AndroidHidBridge.kt`).

## Requisitos

- Node.js 20+
- Android SDK (platform + build-tools)
- JDK 17 (obligatorio recomendado para AGP 8.x)

## Construir APK debug

```bash
npm install
npm run build:apk:debug
```

Este comando:

1. Compila la web (`npm run build:web`).
2. Copia `dist/` a `android/app/src/main/assets/web`.
3. Compila Android con JDK 17.

APK resultante:

- `android/app/build/outputs/apk/debug/app-debug.apk`

## Instalación en el teléfono

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## Uso para controlar PC por Bluetooth

1. Empareja el teléfono Android con tu PC en ajustes Bluetooth.
2. Abre la app y toca **Vincular**.
3. Usa el teclado y el trackpad de la interfaz.

## Notas técnicas

- Puente JS (frontend): `src/lib/androidHid.ts`
- Lado nativo Android: `android/app/src/main/java/com/btremote/hid/AndroidHidBridge.kt`
- Activity principal + permisos/runtime: `android/app/src/main/java/com/btremote/hid/MainActivity.kt`

## Troubleshooting rápido

- Si no se genera APK, verifica que `java -version` sea 17 al compilar.
- Si conecta pero no escribe en PC, elimina emparejamiento y vuelve a emparejar.
- Algunos fabricantes bloquean parcialmente HID Device en ciertas ROMs Android.


## Generar APK desde GitHub Actions

Si tu entorno local no resuelve plugins de Gradle, dispara el workflow `.github/workflows/android-apk.yml` con **Run workflow** y descarga el artefacto `app-debug-apk`.
