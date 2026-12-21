$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -Path build -ItemType Directory -Force | Out-Null
function Assert-BuildStep { if($LASTEXITCODE -ne 0){throw "Build failed ($LASTEXITCODE)"} }
g++ -std=c++17 -O3 -static src/bake.cpp -o build/bake.exe
Assert-BuildStep
& .\build\bake.exe
Assert-BuildStep
rustc --edition 2021 --crate-type lib --emit=obj -C panic=abort -C opt-level=3 --target wasm32-unknown-emscripten ./Engine\Physics\camera_spring.rs -o build/camera.o
Assert-BuildStep
$toolchain = rustc --print sysroot
$lld = Join-Path $toolchain 'lib\rustlib\x86_64-pc-windows-msvc\bin\rust-lld.exe'
& $lld -flavor wasm --no-entry --strip-all --export=spring_velocity --export=advance --export=follow_position --export=follow_velocity build/camera.o -o build/camera.wasm
Assert-BuildStep
node build.cjs
Assert-BuildStep
