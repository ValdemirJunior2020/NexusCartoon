$ErrorActionPreference='Stop'
foreach($name in @('node','ffmpeg','ffprobe','rhubarb')) {
 if(Get-Command $name -ErrorAction SilentlyContinue){Write-Host "FOUND $name"} else {Write-Warning "MISSING $name"}
}
try {Invoke-RestMethod http://127.0.0.1:11434/api/tags | ConvertTo-Json -Depth 5} catch {Write-Warning 'Ollama unavailable'}
Add-Type -AssemblyName System.Speech
$s=New-Object System.Speech.Synthesis.SpeechSynthesizer
try {$s.GetInstalledVoices() | ForEach-Object {$_.VoiceInfo | Select-Object Name,Culture}} finally {$s.Dispose()}
