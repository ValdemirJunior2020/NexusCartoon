import {commercialFrame} from './goodside.mjs';
import {storybookFrame} from './storybook-animation.mjs';
import {allocateTiming} from './episode-one.mjs';
import {Resvg} from '@resvg/resvg-js';
import {spawn} from 'node:child_process';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {frame} from './animation.mjs';
import {createLogger} from './diagnostics.mjs';
export function run(cmd,args,{timeout=180000,signal}={}){return new Promise((ok,fail)=>{const p=spawn(cmd,args,{windowsHide:true,signal});let out='',err='';const timer=setTimeout(()=>{p.kill();fail(new Error(cmd+' timeout'))},timeout);p.stdout.on('data',b=>out=(out+b).slice(-2000000));p.stderr.on('data',b=>err=(err+b).slice(-20000));p.on('error',e=>{clearTimeout(timer);fail(e)});p.on('close',code=>{clearTimeout(timer);code===0?ok(out):fail(new Error(cmd+' exit '+code+' '+err))})})}
export async function generate(lines,{directory='data/demo',signal,onProgress=()=>{},episode=false,target=15,commercial=false,reference=''}={}){
 const dir=resolve(directory);await mkdir(dir,{recursive:true});const log=createLogger({directory:join(dir,'logs')});const report=(stage,completed,total)=>{log('info',stage,completed+'/'+total);onProgress({stage,completed,total})};
 const rhubarb=process.env.RHUBARB_PATH||'rhubarb',ffmpeg=process.env.FFMPEG_PATH||'ffmpeg',probe=process.env.FFPROBE_PATH||'ffprobe';
 const cmd=(name,args)=>run(name,args,{signal});
 const tracks=[];let cursor=.5;
 try{
 for(let i=0;i<lines.length;i++){signal?.throwIfAborted();const line=lines[i];if(!['Milo','Luna','Grace','Pip','Bramble','Oliver','Barnaby','GoodSide'].includes(line.speaker)||typeof line.text!=='string'||!line.text.trim())throw Error('Invalid dialogue');const wav=join(dir,i+'.wav'),cue=join(dir,i+'.json'),txt=join(dir,i+'.txt');await writeFile(txt,line.text);
 report('speech',i,lines.length);
 if(line.audio){await cmd(ffmpeg,['-y','-i',resolve(line.audio),'-ac','1','-ar','22050',wav])}else{
 if(commercial){const python=resolve('.voice-env/Scripts/python.exe');await run(python,[resolve('scripts/emotional_voice.py'),txt,wav,'--emotion','warm'],{signal,timeout:1800000});}else{
 if(process.platform!=='win32')throw Error('Windows speech required or supply imported audio');
 await cmd('powershell.exe',['-NoProfile','-NonInteractive','-File',resolve('scripts/speak.ps1'),'-TextFile',txt,'-OutputFile',wav,'-Character',line.speaker]);}}
 report('lip-sync',i,lines.length);await cmd(rhubarb,['-f','json','-r','phonetic','-o',cue,wav]);
 const info=JSON.parse(await cmd(probe,['-v','error','-show_format','-of','json',wav]));const duration=Number(info.format.duration);if(!Number.isFinite(duration)||duration<=0)throw Error('Invalid audio duration');
 const cues=JSON.parse(await readFile(cue,'utf8')).mouthCues;if(!Array.isArray(cues)||!cues.length||cues.some(c=>!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.end<=c.start||! /^[A-HX]$/.test(c.value)))throw Error('Invalid Rhubarb cues');
 tracks.push({...line,start:cursor,duration,cues,wav});cursor+=duration+.5;
 }
 if(commercial){const speech=tracks[0];speech.start=6;cursor=speech.start+speech.duration+.5; if(cursor>12)throw Error('Neural dialogue exceeds commercial window; shorten the line or extend the commercial.');}
 if(episode) cursor=allocateTiming(tracks,target)-.5;
 const seconds=episode?cursor+.5:Math.max(target,cursor+.5),fps=24,total=Math.ceil(seconds*fps);const frames=join(dir,'frames');await mkdir(frames,{recursive:true});
 for(let i=0;i<total;i++){signal?.throwIfAborted();await writeFile(join(frames,String(i).padStart(6,'0')+'.png'),new Resvg((commercial?commercialFrame:episode?storybookFrame:frame)(i/fps,tracks,reference)).render().asPng());if(i%24===0)report('frames',i,total)}
 const args=['-y','-framerate',String(fps),'-start_number','0','-i',join(frames,'%06d.png')];for(const t of tracks)args.push('-i',t.wav);
 const filters=tracks.map((t,i)=>'['+(i+1)+':a]adelay='+Math.round(t.start*1000)+':all=1[a'+i+']').join(';')+';'+tracks.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+tracks.length+':normalize=0,apad[a]';
 const output=join(dir,'cartoon.mp4');report('render',0,1);await run(ffmpeg,[...args,'-filter_complex',filters,'-map','0:v','-map','[a]','-frames:v',String(total),'-t',String(total/fps),'-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',output],{timeout:900000,signal});
 const result=JSON.parse(await cmd(probe,['-v','error','-show_streams','-show_format','-of','json',output]));if(!result.streams.some(s=>s.codec_type==='audio')||!result.streams.some(s=>s.codec_type==='video'&&s.width===854&&s.height===480))throw Error('Output validation failed');await writeFile(join(dir,'timeline.json'),JSON.stringify(tracks,null,2));await writeFile(join(dir,'production.json'),JSON.stringify({target,duration:Number(result.format.duration),episode,frameCount:total},null,2));report('complete',1,1);return {output,duration:Number(result.format.duration)};
 }catch(e){log('error','production','Generation failed',e);throw e}
}
