import argparse
from pathlib import Path
import torch
import torchaudio
from chatterbox.tts import ChatterboxTTS

p=argparse.ArgumentParser()
p.add_argument("textfile")
p.add_argument("output")
p.add_argument("--reference")
p.add_argument("--emotion", choices=["warm","joyful","gentle"], default="warm")
a=p.parse_args()
text=Path(a.textfile).read_text(encoding="utf-8").strip()
if not text or len(text)>1000:
    raise ValueError("Invalid speech text")
settings={"warm":(.65,.35),"joyful":(.85,.4),"gentle":(.45,.3)}
exaggeration,cfg=settings[a.emotion]
torch.manual_seed(42)
model=ChatterboxTTS.from_pretrained(device="cpu")
kwargs={"exaggeration":exaggeration,"cfg_weight":cfg}
if a.reference:
    kwargs["audio_prompt_path"]=a.reference
wav=model.generate(text,**kwargs)
torchaudio.save(a.output,wav.detach().cpu(),model.sr)
print("Neural voice generated:",a.output)
