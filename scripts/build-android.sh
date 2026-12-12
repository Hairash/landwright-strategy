#!/data/data/com.termux/files/usr/bin/sh
set -eu
cd "$(dirname "$0")/.."
export PATH=/data/data/com.termux/files/usr/bin:$PATH
platform_jar=${VF_ANDROID_JAR:-/data/data/com.termux/files/home/hello-android/platform/android-35/android.jar}
r8_jar=${VF_R8_JAR:-/data/data/com.termux/files/home/eternal-eden-android/tools/r8.jar}
key_path=${VF_KEYSTORE:-/data/data/com.termux/files/home/.local/share/verdant-frontiers/debug.keystore}
node scripts/build.mjs
mkdir -p native/build/classes native/build/assets/public artifacts
python - <<'PY'
import shutil
from pathlib import Path
p=Path('native/build/assets/public')
if p.exists():shutil.rmtree(p)
shutil.copytree('dist',p)
PY
javac -source 8 -target 8 -classpath "$platform_jar" -d native/build/classes native/src/app/verdant/frontiers/MainActivity.java
jar cf native/build/classes.jar -C native/build/classes .
java -cp "$r8_jar" com.android.tools.r8.D8 --lib "$platform_jar" --min-api 24 --output native/build native/build/classes.jar
aapt package -f --min-sdk-version 24 --target-sdk-version 35 --version-code 18 --version-name 3.9.1 -M native/AndroidManifest.xml -S native/res -A native/build/assets -I "$platform_jar" -F native/build/unsigned.apk
python - <<'PY'
from zipfile import ZipFile,ZIP_DEFLATED
from pathlib import Path
with ZipFile('native/build/unsigned.apk','a',ZIP_DEFLATED) as z:
 for p in Path('native/build').glob('classes*.dex'):z.write(p,p.name)
PY
if [ ! -f "$key_path" ]; then
 mkdir -p "$(dirname "$key_path")"
 keytool -genkeypair -keystore "$key_path" -alias verdant -storepass android -keypass android -dname 'CN=Verdant Frontiers Personal Debug' -keyalg RSA -keysize 2048 -validity 10000
 chmod 600 "$key_path"
fi
zipalign -f 4 native/build/unsigned.apk native/build/aligned.apk
apksigner sign --ks "$key_path" --ks-key-alias verdant --ks-pass pass:android --key-pass pass:android --out artifacts/verdant-frontiers.apk native/build/aligned.apk
apksigner verify --verbose artifacts/verdant-frontiers.apk
zipalign -c 4 artifacts/verdant-frontiers.apk
aapt dump badging artifacts/verdant-frontiers.apk
