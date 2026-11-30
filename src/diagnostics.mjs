import { mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
const rules = [
 [/no decoder found for: svg|could not find codec parameters.*svg/i,'SVG_DECODER','Use the PNG rasterization pipeline. Update the repository and run npm install.'],
 [/ECONNREFUSED|fetch failed/i,'CONNECTION','Check whether the local dependency is running and its configured port.'],
 [/ENOENT|not recognized/i,'DEPENDENCY','Check executable installation and PATH.'],
 [/EADDRINUSE/i,'PORT_CONFLICT','Choose a free port or identify the existing listener.'],
 [/ENOMEM|out of memory/i,'MEMORY','Reduce rendering concurrency or resolution.'],
 [/EACCES|EPERM/i,'PERMISSION','Check file permissions and whether another process holds the file.'],
 [/invalid data|invalid json|SyntaxError/i,'INVALID_DATA','Inspect the input and validate its schema.'],
 [/ETIMEDOUT|timeout/i,'TIMEOUT','Inspect dependency health and process duration.'],
 [/ffmpeg|ffprobe/i,'RENDER','Inspect encoder output and input media properties.'],
 [/rhubarb|viseme/i,'LIP_SYNC','Check audio format, recognizer and mouth cue output.']
];
export function redact(value) {
 return String(value).replace(/(Bearer\s+)\S+/gi,'$1[REDACTED]').replace(/((?:api[_-]?key|password|token|secret)\s*[:=]\s*)[^\s,;]+/gi,'$1[REDACTED]');
}
export function diagnose(error) {
 const message=redact(error?.stack || error?.message || error);
 const matches=rules.filter(([pattern])=>pattern.test(message));
 return {message, findings: matches.map(([,code,suggestion])=>({code,suggestion})), classified:matches.length>0};
}
export function createLogger({directory='logs',jobId=null}={}) {
 mkdirSync(directory,{recursive:true});
 return function log(level,stage,message,error) {
 const record={timestamp:new Date().toISOString(),level,stage,jobId,message:redact(message),...(error?{diagnosis:diagnose(error)}:{})};
 const line=JSON.stringify(record);
 console[level==='error'?'error':level==='warn'?'warn':'log'](line);
 appendFileSync(join(directory,'diagnostics.jsonl'),line+'\n','utf8');
 return record;
 };
}
