// A single export path for the standalone app and the browser build.
// Return false when the user cancels so callers do not report a saved file.
export async function saveDownload(bytes, name, environment=globalThis) {
  const snapshot = new Uint8Array(bytes);
  const invoke = environment.__TAURI__?.core?.invoke;
  if (invoke) return await invoke('save_export', {name, bytes:Array.from(snapshot)});
  if (typeof environment.showSaveFilePicker === 'function') {
    try {
      const handle=await environment.showSaveFilePicker({suggestedName:name});
      const stream=await handle.createWritable();
      try { await stream.write(snapshot); await stream.close(); }
      catch(error) { try { await stream.abort(); } catch {} throw error; }
      return true;
    } catch(error) {
      if(error?.name==='AbortError') return false;
      throw error;
    }
  }
  const url=environment.URL.createObjectURL(new Blob([snapshot],{type:'application/octet-stream'}));
  const a=environment.document.createElement('a');a.href=url;a.download=name;a.click();
  environment.setTimeout(()=>environment.URL.revokeObjectURL(url),1000);
  return true;
}
