# 构建 SeedAsk APK（Windows / PowerShell）
# 产物：E:\AI\junex-seedask\dist\SeedAsk.apk
$ErrorActionPreference = "Stop"

$root = "E:\AI\junex-seedask"
$src  = "$root\android"
$out  = "$root\dist"
$sdk  = "E:\AI\android-sdk"
$bt   = "$sdk\build-tools\35.0.0"
$aapt2 = "$bt\aapt2.exe"
$zip  = "$bt\zipalign.exe"
$jar   = "$sdk\platforms\android-35\android.jar"
$jdk  = "C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot\bin"
$ks   = "E:\AI\junex-apk-out\junex.keystore"
$py   = "C:\Users\Admin（无密码）\AppData\Local\Programs\Python\Python312\python.exe"

New-Item -ItemType Directory -Force -Path $out, "$src\gen", "$src\classes", "$src\dex" | Out-Null
Get-ChildItem "$root\app" -Filter *.html | Copy-Item -Destination "$src\assets" -Force
Get-ChildItem "$root\app" -Filter *.css  | Copy-Item -Destination "$src\assets" -Force
Get-ChildItem "$root\app" -Filter *.js   | Copy-Item -Destination "$src\assets" -Force

# 1) 资源
& $aapt2 compile --dir "$src\res" -o "$src\res.zip"
# 2) 链接成 base.apk
& $aapt2 link -o "$src\base.apk" -I $jar --manifest "$src\AndroidManifest.xml" -R "$src\res.zip" `
    --auto-add-overlay --java "$src\gen" --min-sdk-version 24 --target-sdk-version 35 `
    --version-code 1 --version-name 1.0.0 -A "$src\assets"
# 3) 编译 Java（JDK 21 不再支持 -bootclasspath，改用 --release 8 + classpath）
& "$jdk\javac.exe" --release 8 -encoding UTF-8 -classpath $jar -d "$src\classes" `
    "$src\gen\com\junex\seedask\R.java" "$src\java\com\junex\seedask\MainActivity.java"
# 4) dex
$classes = Get-ChildItem -Recurse -Filter *.class "$src\classes" | ForEach-Object { $_.FullName }
& "$jdk\java.exe" -cp "$bt\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 24 --lib $jar --output "$src\dex" @classes
# 5) 把 classes.dex 塞进 base.apk → 未签名包
& $py "$root\tools\pack_apk.py"
if (-not (Test-Path "$src\dex\classes.dex")) { throw "d8 没出 classes.dex，编译步骤失败" }
# 6) 对齐 + 签名
& $zip -f -p 4 "$src\unsigned.apk" "$src\aligned.apk"

& "$jdk\java.exe" -jar "$bt\lib\apksigner.jar" sign --ks $ks --ks-pass pass:junex2026 `
    --key-pass pass:junex2026 --ks-key-alias junex --out "$out\SeedAsk.apk" "$src\aligned.apk"
& "$jdk\java.exe" -jar "$bt\lib\apksigner.jar" verify --verbose "$out\SeedAsk.apk"

"APK: $out\SeedAsk.apk  $([math]::Round((Get-Item "$out\SeedAsk.apk").Length/1MB,2)) MB"
