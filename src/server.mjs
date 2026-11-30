import {commercialLines,commercialFrame} from './goodside.mjs';
import {storybookFrame} from './storybook-animation.mjs';
import {episodeLines} from './episode-one.mjs';
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {models,planStory} from './ollama.mjs';
import {generate,run} from './pipeline.mjs';
import {diagnose} from './diagnostics.mjs';
let job=null,controller;
if(!process.env.RHUBARB_PATH){const {readdirSync}=await import('node:fs');try{const root=resolve('tools/rhubarb');const item=readdirSync(root,{recursive:true}).find(p=>p.toLowerCase().endsWith('rhubarb.exe'));if(item)process.env.RHUBARB_PATH=resolve(root,item)}catch{}}
const port=Number(process.env.PORT||8795);
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const check=async(cmd,args)=>{try{await run(cmd,args,{timeout:5000});return 'READY'}catch(e){return {state:'ERROR',...diagnose(e)}}};
http.createServer(async(req,res)=>{
try{
const path=new URL(req.url,'http://localhost').pathname;
if(req.method==='GET'&&path==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(await readFile(new URL('../public/index.html',import.meta.url)))}
if(req.method==='GET'&&path==='/api/goodside-preview'){res.writeHead(200,{'Content-Type':'image/svg+xml'});return res.end(commercialFrame(8))}
if(req.method==='GET'&&path==='/api/preview'){const scene=Number(new URL(req.url,'http://localhost').searchParams.get('scene')||0);const loc=['station','forest','gate','garden'][Math.max(0,Math.min(3,Number.isFinite(scene)?Math.floor(scene):0))];res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'no-store'});return res.end(storybookFrame(5,[{location:loc,speaker:'Pip',start:0,duration:10,action:'wave',cues:[]}]))}
if(req.method==='GET'&&path==='/api/status')return json(res,200,job);
if(req.method==='GET'&&path==='/api/diagnostics'){const [ollama,ffmpeg,ffprobe,rhubarb]=await Promise.all([models().catch(e=>diagnose(e)),check(process.env.FFMPEG_PATH||'ffmpeg',['-version']),check(process.env.FFPROBE_PATH||'ffprobe',['-version']),check(process.env.RHUBARB_PATH||'rhubarb',['--version'])]);return json(res,200,{ollama,ffmpeg,ffprobe,rhubarb})}
if(req.method==='POST'&&path==='/api/cancel'){controller?.abort();return json(res,200,{requested:true})}
if(req.method==='POST'&&path==='/api/generate'){
 if(job?.state==='running')return json(res,409,{error:'Production already running'});
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>8000000)return json(res,413,{error:'Input too large'})}
 const body=JSON.parse(raw);if(body.reference&&!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(body.reference))return json(res,400,{error:'Invalid mascot image'});if(!body.demo&&!body.episode&&!body.commercial&&(typeof body.story!=='string'||!body.story.trim()))return json(res,400,{error:'Enter a story'});
 const id=randomUUID();controller=new AbortController();job={id,state:'running',stage:'planning',startedAt:Date.now()};json(res,202,job);
 try{const lines=body.commercial?commercialLines():body.episode===1?(body.preview?episodeLines().slice(0,2):episodeLines()):body.demo?[{speaker:'Milo',text:'Hello Luna! Shall we help our friends today?',action:'wave'},{speaker:'Luna',text:'Yes! Every little act of kindness makes our world brighter!',action:'talk'}]:(await planStory(body.story)).scenes.flatMap(s=>s.dialogue);
 controller.signal.throwIfAborted();const result=await generate(lines,{directory:resolve('data',id),signal:controller.signal,commercial:body.commercial===true,reference:body.reference||'',episode:body.episode===1,target:body.episode===1&&!body.preview?300:15,onProgress:p=>Object.assign(job,p)});Object.assign(job,{state:'complete',duration:result.duration,video:'/api/video'});
 }catch(e){Object.assign(job,{state:controller.signal.aborted?'cancelled':'error',diagnosis:diagnose(e)})}return;
}
if(req.method==='GET'&&path==='/api/video'&&job?.state==='complete'){const file=resolve('data',job.id,'cartoon.mp4');const size=(await stat(file)).size;res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':size});return createReadStream(file).pipe(res)}
return json(res,404,{error:'Not found'});
}catch(e){if(!res.headersSent)json(res,500,{error:diagnose(e)});else res.end()}
}).listen(port,'127.0.0.1',()=>console.log('Nexus Cartoon Studio http://127.0.0.1:'+port));
