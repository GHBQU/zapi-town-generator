"""Optional. Rebuild the included pre-recorded narration bank offline using a local MeloTTS VITS model.
Usage: python tools/voice.py /path/to/vits-melo-tts-zh_en /path/to/cache
Requires node, FFmpeg, sherpa-onnx, numpy, scipy, soundfile. No web API or LLM at any stage.
"""
import sys,json,hashlib,base64,subprocess,os,time
from pathlib import Path
import numpy as np, soundfile as sf, sherpa_onnx as sherpa
from scipy.signal import butter,sosfilt,resample_poly
ROOT=Path(__file__).resolve().parents[1]
D=Path(sys.argv[1]).resolve(); cache=Path(sys.argv[2]).resolve(); cache.mkdir(exist_ok=True,parents=True)
lines=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {allLines} from "./src/story.js"; console.log(JSON.stringify(allLines()));'],cwd=ROOT))
lex=(D/'lexicon.txt').read_text(); words=set(w.split(' ')[0] for w in lex.splitlines())
print('Unknown characters:',{c for c in ''.join(lines) if c not in words and c not in '，。！/？、'})
model=sherpa.OfflineTtsVitsModelConfig(model=str(D/'model.onnx'),lexicon=str(D/'lexicon.txt'),tokens=str(D/'tokens.txt'),dict_dir=str(D/'dict'),noise_scale=.58,noise_scale_w=.60)
config=sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(vits=model,num_threads=3,provider='cpu'),rule_fsts=str(D/'new_heteronym.fst') if (D/'new_heteronym.fst').exists() else '')
assert config.validate()
tts=sherpa.OfflineTts(config)
print('Local voice:',tts.sample_rate,tts.num_speakers, flush=True)
bank={}
for i,line in enumerate(lines):
    label=line.replace('/','')
    text=label.replace('，邮差','邮差').replace('，面包师','面包师').replace('，花匠','花匠').replace('，发明家','发明家').replace('，鼓手','鼓手').replace('，侦探','侦探')
    text=text.replace('阿嚏','啊替').replace('噗嗤','扑哧').replace('扎啤','扎皮')
    # Keep the reported speech in one phrase so the voice retains the attribution.
    if text.startswith(('镇长说，', '报纸上说，')):
        text=text.replace('说，', '说', 1)
        rate=1.035
    else:
        rate=1.09 if i>0 else 1.005
    path=cache/(hashlib.sha1((text+str(rate)).encode()).hexdigest()[:15]+'.wav')
    if not path.exists():
        speech=tts.generate(text,sid=0,speed=rate)
        y=np.asarray(speech.samples,dtype=np.float64)
        sr=speech.sample_rate
        y=sosfilt(butter(2,78,fs=sr,btype='highpass',output='sos'),y)
        assert np.max(abs(y))>.02
        lim=np.where(abs(y)>np.max(abs(y))*.025)[0];y=y[max(0,lim[0]-int(.035*sr)):lim[-1]+int(.055*sr)]
        target=24000
        y=resample_poly(y,target,sr)
        rms=np.sqrt(np.mean(y*y));y=y*.149/max(.015,rms);y=.88*np.tanh(y/.88)
        n=int(.009*target);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n)
        sf.write(str(path),y,target,subtype='PCM_16')
    dur=sf.info(str(path)).duration
    audio=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-map_metadata','-1','-c:a','libmp3lame','-b:a','72k','-write_xing','1','-ar','24000','-ac','1','-f','mp3','pipe:1'])
    bank[line]={'duration':round(dur+.055,4),'mp3':base64.b64encode(audio).decode('ascii')}
    print(str(i).zfill(3),label,round(dur,2),round(len(label.rstrip('，。！？'))/dur,2),path.name,flush=True)
    if len(sys.argv)>3 and i+1>=int(sys.argv[3]):break
if len(bank)==len(lines):
    (ROOT/'assets'/'voices.json').write_text(json.dumps(bank,ensure_ascii=False,separators=(',',':')))
    print('Built',len(bank),'lines.',round(sum(x['duration'] for x in bank.values()),1),'s')
