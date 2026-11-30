import test from 'node:test';
import assert from 'node:assert/strict';
import {episodeLines,allocateTiming} from '../src/episode-one.mjs';
import {storybookFrame,actor} from '../src/storybook-animation.mjs';
import {Resvg} from '@resvg/resvg-js';
test('episode retains six scenes and original speakers',()=>{const lines=episodeLines();assert.equal(new Set(lines.map(l=>l.scene)).size,6);assert.deepEqual([...new Set(lines.map(l=>l.speaker))].sort(),['Grace','Pip']);});
test('no artificial minutes of silence',()=>{const tracks=episodeLines().map(l=>({...l,duration:2}));const duration=allocateTiming(tracks,300);assert.ok(duration<120);for(let i=1;i<tracks.length;i++){const gap=tracks[i].start-tracks[i-1].start-tracks[i-1].duration;assert.ok(gap>=0&&gap<5)}});
test('each original cast rig renders valid PNG',()=>{for(const name of ['Grace','Pip','Bramble','Oliver','Barnaby']){const svg='<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">'+actor(name,150,240,1,null)+'</svg>';assert.ok(new Resvg(svg).render().asPng().length>100)}});
test('each environment rasterizes and motion changes frame',()=>{for(const location of ['station','forest','gate','garden']){const tracks=[{location,start:0,duration:10,speaker:'Pip',action:'wave',cues:[{start:0,end:3,value:'D'}]}];const a=storybookFrame(1,tracks),b=storybookFrame(2,tracks);assert.notEqual(a,b);assert.ok(new Resvg(a).render().asPng().length>100)}});
