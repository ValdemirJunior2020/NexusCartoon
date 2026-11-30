param([string]$TextFile,[string]$OutputFile,[string]$Character)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
$voices = @($s.GetInstalledVoices() | Where-Object {$_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en-*'})
if ($voices.Count -lt 2) {throw 'Two installed English SAPI voices required; alternatively import WAV dialogue.'}
$index = if ($Character -in @('Milo','Pip','Bramble','Oliver','Barnaby','GoodSide')) {0} else {1}
$s.SelectVoice($voices[$index].VoiceInfo.Name)
switch ($Character) { 'Pip' {$s.Rate=3} 'Bramble' {$s.Rate=-2} 'Barnaby' {$s.Rate=-3} 'Oliver' {$s.Rate=-1} 'Grace' {$s.Rate=0} 'GoodSide' {$s.Rate=2} }
$s.SetOutputToWaveFile($OutputFile)
$s.Speak([IO.File]::ReadAllText($TextFile))
} finally {$s.Dispose()}
