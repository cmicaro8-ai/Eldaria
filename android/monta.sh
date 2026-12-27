#!/bin/bash
# monta.sh SDK SAIDA.apk : SDK = pasta com build-tools (android-14) e platform (android-34)
set -e
cd "$(dirname "$0")"; BT=$1/x2/android-14; PL=$1/x1/android-34/android.jar; SAI=$(realpath -m "$2"); T=$(mktemp -d)
mkdir -p $T/assets $T/cls; cp -r ../Eldaria $T/assets/jogo; rm -f $T/assets/jogo/*.md $T/assets/jogo/RELATORIO* $T/assets/jogo/NOTAS*.txt
$BT/aapt2 compile --dir res -o $T/res.zip
$BT/aapt2 link -o $T/a.apk -I $PL --manifest AndroidManifest.xml -A $T/assets --java $T/gen $T/res.zip
javac -nowarn --release 11 -cp $PL -d $T/cls $(find src $T/gen -name '*.java')
(cd $T && jar cf c.jar -C cls . && $BT/d8 --release --min-api 26 --lib $PL --output . c.jar && zip -qj a.apk classes.dex)
$BT/zipalign -f 4 $T/a.apk $T/b.apk
[ -f senha.txt ] || head -c 18 /dev/urandom | base64 > senha.txt; SENHA=$(cat senha.txt) # chave.jks e senha.txt ficam fora do GitHub
[ -f chave.jks ] || keytool -genkeypair -keystore chave.jks -storepass "$SENHA" -keypass "$SENHA" -alias eldaria -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Eldaria" 2>/dev/null
$BT/apksigner sign --ks chave.jks --ks-pass "pass:$SENHA" --min-sdk-version 26 --out "$SAI" $T/b.apk
$BT/apksigner verify --print-certs "$SAI" | head -1; rm -rf $T "$SAI.idsig"; ls -la "$SAI"
