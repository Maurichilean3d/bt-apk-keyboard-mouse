# BT APK Keyboard + Mouse (Android HID)

Este repo ahora incluye:

- UI React/Vite (teclado + trackpad) para enviar eventos HID.
- Proyecto Android nativo (`/android`) que embebe la UI en `WebView`.
- Puente `AndroidHid` (JavaScript Interface) para enviar teclado/mouse por Bluetooth HID al PC.

## Requisitos

- Node.js 20+
- Android SDK + Android Studio
- JDK 17 (recomendado para AGP 8.x)
- Teléfono Android con API 28+

## Flujo para generar APK

1. Construir el frontend:

```bash
npm install
npm run build:web
```

2. Copiar el build web a assets Android:

```bash
npm run sync:android:web
```

3. Compilar APK debug:

```bash
npm run build:apk:debug
```

Salida esperada:

- `android/app/build/outputs/apk/debug/app-debug.apk`

## Uso en Android

1. Instala el APK en tu teléfono.
2. Empareja tu PC con el teléfono desde ajustes Bluetooth Android.
3. Abre la app y toca **Vincular**.
4. Usa el teclado y trackpad de la UI para controlar el PC.

## Notas importantes

- El puente HID está en `android/app/src/main/java/com/btremote/hid/AndroidHidBridge.kt`.
- La UI llama al puente desde `src/lib/androidHid.ts`.
- Si abres la UI fuera de Android (ej. navegador desktop), muestra un mensaje indicando que el puente no existe.
- Algunas ROMs/dispositivos restringen el perfil HID Device; en esos casos la conexión puede fallar aunque la app compile correctamente.
