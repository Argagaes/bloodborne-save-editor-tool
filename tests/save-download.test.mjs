import test from 'node:test';
import assert from 'node:assert/strict';
import {saveDownload} from '../src/save-download.js';

test('standalone save uses native command with a snapshot of the bytes',async()=>{
 let call;const bytes=new Uint8Array([0,2,255]);
 const env={__TAURI__:{core:{invoke:async(command,args)=>{call={command,args};return true;}}}};
 assert.equal(await saveDownload(bytes,'userdata0001',env),true);
 assert.deepEqual(call,{command:'save_export',args:{name:'userdata0001',bytes:[0,2,255]}});
});
test('browser save picker receives the suggested filename and writes bytes',async()=>{
 let opts,written,closed=false;
 const env={showSaveFilePicker:async o=>{opts=o;return {createWritable:async()=>({write:async data=>{written=[...data];},close:async()=>{closed=true;}})};}};
 assert.equal(await saveDownload(new Uint8Array([4,5]),'userdata0010',env),true);
 assert.deepEqual(opts,{suggestedName:'userdata0010'});assert.deepEqual(written,[4,5]);assert.ok(closed);
});
test('cancelling picker does not report a saved file or fall back to download',async()=>{
 const err=Object.assign(new Error('cancelled'),{name:'AbortError'});
 assert.equal(await saveDownload(new Uint8Array([1]),'userdata0000',{showSaveFilePicker:async()=>{throw err;}}),false);
});
test('write failures are reported and abort the writable stream',async()=>{
 let aborted=false;const env={showSaveFilePicker:async()=>({createWritable:async()=>({write:async()=>{throw Error('disk full');},abort:async()=>{aborted=true;}})})};
 await assert.rejects(saveDownload(new Uint8Array([1]),'userdata0000',env),/disk full/);assert.ok(aborted);
});
test('unsupported browsers use their normal download behavior',async()=>{
 let clicked=false,revoked='',anchor={click(){clicked=true;}};
 const env={URL:{createObjectURL:()=> 'blob:test',revokeObjectURL:url=>{revoked=url;}},document:{createElement:()=>anchor},setTimeout:fn=>fn()};
 assert.equal(await saveDownload(new Uint8Array([1]),'userdata0002',env),true);
 assert.equal(anchor.download,'userdata0002');assert.ok(clicked);assert.equal(revoked,'blob:test');
});
