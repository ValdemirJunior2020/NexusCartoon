param([string]$TextFile,[string]$OutputFile,[string]$Character)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
$voices = @($s.GetInstalledVoices() | Where-Object {$_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en-*'})
if ($voices.Count -lt 2) {throw 'Two installed English SAPI voices required; alternatively import WAV dialogue.'}
$index = if ($Character -eq 'Milo') {0} else {1}
$s.SelectVoice($voices[$index].VoiceInfo.Name)
$s.SetOutputToWaveFile($OutputFile)
$s.Speak([IO.File]::ReadAllText($TextFile))
} finally {$s.Dispose()}
