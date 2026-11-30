$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
py -3.11 -c "import struct; assert struct.calcsize('P') == 8; print('Python 3.11 x64 ready')"
if ($LASTEXITCODE -ne 0) {throw 'Install 64-bit Python 3.11 before continuing.'}
py -3.11 -m venv .voice-env
if ($LASTEXITCODE -ne 0) {throw 'Virtual environment creation failed'}
$python=Join-Path $PWD '.voice-env/Scripts/python.exe'
& $python -m pip install --upgrade pip
if ($LASTEXITCODE -ne 0) {throw 'pip upgrade failed'}
& $python -m pip install chatterbox-tts
if ($LASTEXITCODE -ne 0) {throw 'Chatterbox installation failed'}
& $python -c "import torch; from chatterbox.tts import ChatterboxTTS; print('Chatterbox import check passed; model download occurs on first synthesis')"
if ($LASTEXITCODE -ne 0) {throw 'Neural voice dependency check failed'}
