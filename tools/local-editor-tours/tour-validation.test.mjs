import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateConfig,validateGlb} from './tour-validation.mjs';
test('tour rejects invalid positions, unlimited navigation and injected URLs',()=>{
 assert.throws(()=>validateConfig({spawn:{position:[0,NaN,0]}}));
 assert.throws(()=>validateConfig({spawn:{position:[0,1.6,0]}}));
 assert.throws(()=>validateConfig({spawn:{position:[0,1.6,0]},bounds:{min:[2,2],max:[0,0]}}));
 const clean=validateConfig({spawn:{position:[0,1.6,0]},bounds:{min:[-2,-2],max:[2,2]},model:'https://evil.example/model.glb'});assert.equal(clean.model,undefined);
});
test('GLB rejects invalid bytes and external texture requests',async()=>{
 await assert.rejects(validateGlb(Buffer.from('not a model')));
 const json=Buffer.from(JSON.stringify({asset:{version:'2.0'},images:[{uri:'https://evil.example/image.png'}]}).padEnd(256,' '));const b=Buffer.alloc(276);b.write('glTF');b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(256,12);b.writeUInt32LE(0x4e4f534a,16);json.copy(b,20);await assert.rejects(validateGlb(b),/externas/);
});
