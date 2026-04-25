#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"

pick_java17() {
  if [[ -n "${JAVA_HOME:-}" ]] && [[ -x "$JAVA_HOME/bin/java" ]]; then
    local v
    v="$($JAVA_HOME/bin/java -version 2>&1 | head -n1)"
    if [[ "$v" == *'17.'* || "$v" == *'"17"'* ]]; then
      echo "$JAVA_HOME"
      return 0
    fi
  fi

  local candidates=(
    "/usr/lib/jvm/java-17-openjdk-amd64"
    "/usr/lib/jvm/java-17-openjdk"
    "/Library/Java/JavaVirtualMachines/temurin-17.jdk/Contents/Home"
    "$HOME/.sdkman/candidates/java/current"
    "$HOME/.local/share/mise/installs/java/17.0.2"
    "$HOME/.local/share/mise/installs/java/17"
  )

  for c in "${candidates[@]}"; do
    if [[ -x "$c/bin/java" ]]; then
      local v
      v="$($c/bin/java -version 2>&1 | head -n1)"
      if [[ "$v" == *'17.'* || "$v" == *'"17"'* ]]; then
        echo "$c"
        return 0
      fi
    fi
  done

  return 1
}

JAVA17_HOME="$(pick_java17 || true)"
if [[ -z "$JAVA17_HOME" ]]; then
  echo "No se encontró JDK 17. Instálalo y exporta JAVA_HOME apuntando a Java 17." >&2
  exit 1
fi

export JAVA_HOME="$JAVA17_HOME"
export PATH="$JAVA_HOME/bin:$PATH"

echo "Usando JAVA_HOME=$JAVA_HOME"

cd "$ROOT_DIR"
npm run build:web
npm run sync:android:web

cd "$ANDROID_DIR"
if [[ -x "./gradlew" ]] && [[ -f "gradle/wrapper/gradle-wrapper.jar" ]]; then
  ./gradlew assembleDebug
else
  gradle assembleDebug
fi

echo "APK debug generado en: $ANDROID_DIR/app/build/outputs/apk/debug/app-debug.apk"
