import test from 'node:test';import assert from 'node:assert/strict';import {frame,mouthAt} from '../src/animation.mjs';import {diagnose,redact} from '../src/diagnostics.mjs';
test('mouth cues honor boundaries and rest',()=>{const cues=[{start:0,end:.2,value:'A'},{start:.2,end:.5,value:'D'}];assert.equal(mouthAt(cues,.2),'D');assert.equal(mouthAt(cues,.5),'X')});
test('render changes with time',()=>assert.notEqual(frame(0,[]),frame(1,[])));
test('speaker cue changes render',()=>assert.notEqual(frame(0,[]),frame(0,[{speaker:'Milo',start:0,duration:1,cues:[{start:0,end:1,value:'D'}]}])));
test('diagnostics',()=>{assert.equal(diagnose('EADDRINUSE').findings[0].code,'PORT_CONFLICT');assert.ok(!redact('token=secret123').includes('secret123'))});