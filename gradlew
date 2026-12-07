#!/bin/sh
# Gradle start up script for POSIX generated for Gradle 8.13.
APP_HOME=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P) || exit
WRAPPER_DIR="$APP_HOME/gradle/wrapper"
CLASSPATH="$WRAPPER_DIR/gradle-wrapper.jar"
if [ ! -f "$CLASSPATH" ]; then
  if ! command -v base64 >/dev/null 2>&1; then
    echo "ERROR: base64 is required to initialize the Gradle Wrapper." >&2
    exit 1
  fi
  base64 -d "$CLASSPATH.base64" > "$CLASSPATH" || exit 1
fi
if [ -n "$JAVA_HOME" ]; then JAVACMD="$JAVA_HOME/bin/java"; else JAVACMD="java"; fi
if ! command -v "$JAVACMD" >/dev/null 2>&1; then
  echo "ERROR: JAVA_HOME is not set and no Java executable was found." >&2
  exit 1
fi
exec "$JAVACMD" -Dorg.gradle.appname=gradlew -classpath "$CLASSPATH" org.gradle.wrapper.GradleWrapperMain "$@"
