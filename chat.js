const apiBase = ''; // if backend is on same origin, leave empty or set full URL
const messages = document.getElementById('messages');
const msgIn = document.getElementById('msg');
const send = document.getElementById('send');
const teachBtn = document.getElementById('teachBtn');
const teachModal = document.getElementById('teachModal');
const teachSave = document.getElementById('teachSave');
const teachClose = document.getElementById('teachClose');
const teachPrompt = document.getElementById('teachPrompt');
const teachResponse = document.getElementById('teachResponse');
const teachTags = document.getElementById('teachTags');
const countSpan = document.getElementById('count');
const exportBtn = document.getElementById('exportBtn');
const importFile = document.getElementById('importFile');

function addMsg(text, cls){ const d=document.createElement('div'); d.className='msg '+cls; d.textContent=text; messages.appendChild(d); messages.scrollTop=messages.scrollHeight; }

async function refresh(){ try{ const r=await fetch(apiBase+'/api/stats'); const j=await r.json(); if(j.ok) countSpan.innerText=j.docs; document.getElementById('status').innerText='Server: OK'; }catch(e){ document.getElementById('status').innerText='Server: down'; } }
async function sendMessage(t){ if(!t) return; addMsg(t,'user'); msgIn.value=''; try{ const r=await fetch(apiBase+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:t})}); const j=await r.json(); addMsg(j.reply || 'Ei vastausta','bot'); }catch(e){ addMsg('Server error: '+e.message,'bot'); } }

send.onclick = ()=> sendMessage(msgIn.value);
msgIn.addEventListener('keydown',e=>{ if(e.key==='Enter') sendMessage(msgIn.value); });
teachBtn.onclick = ()=> teachModal.classList.remove('hidden');
teachClose.onclick = ()=> teachModal.classList.add('hidden');
teachSave.onclick = async ()=>{
  const p=teachPrompt.value.trim(), r=teachResponse.value.trim();
  const tags=(teachTags.value||'').split(',').map(s=>s.trim()).filter(Boolean);
  if(!p||!r) return alert('Fill prompt and response');
  const res = await fetch(apiBase+'/api/teach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:p,response:r,tags})});
  const j = await res.json();
  if(j.ok){ alert('Saved'); teachModal.classList.add('hidden'); teachPrompt.value=''; teachResponse.value=''; teachTags.value=''; refresh(); } else alert('Error: '+(j.error||'unknown'));
}

exportBtn.onclick = async ()=>{
  try{ const r = await fetch(apiBase+'/api/export'); const j = await r.json(); const blob = new Blob([JSON.stringify(j.data||[],null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='knowledge_export.json'; a.click(); }catch(e){ alert('Export failed: '+e.message); }
}
importFile.addEventListener('change', async e=>{
  const f=e.target.files[0]; if(!f) return; const txt=await f.text(); let data; try{ data=JSON.parse(txt); }catch(err){ return alert('Invalid JSON'); }
  const res = await fetch(apiBase+'/api/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data})});
  const j = await res.json(); if(j.ok) alert('Imported '+j.inserted+' docs'); refresh();
});

refresh();
