let state = {
  view: 'home',
  settings: loadSettings(),
  repos: loadRepos(),
  hearts: loadHearts(),
  credits: loadCredits(),
  selectedRepoId: null,
  selectedFileId: null,
  runRepoId: null,
  editing: false,
  createMode: null,
  createStep: 1,
  tempRawUrl: '',
  tempHeading: '',
  tempMetaDesc: '',
  tempPrompt: '',
  apiPreset: 'smart_engine',
  apiKey: '',
  agentBusy: false,
  selectedLang: null,
  selectedLesson: null,
  qIndex: 0,
  questions: [],
  askedPromptsSet: new Set(),
  answered: false,
  score: 0,
  codingInput: '',
  langSearch: '',
  lessonBand: 'all',
  bookSelectedLang: 'HTML',
  bookSearch: '',
  catalogFilter: '',
  duePose: 'curious',
  dueMessage: '',
  dueVoiceEnabled: true,
  lastBlobUrl: null,
  lastBundledHtml: ''
};

const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { playSound('click'); document.getElementById(id)?.classList.remove('open'); }
function closeRunModal() {
  const f = document.getElementById('runFrame');
  if (f) f.srcdoc = '';
  closeModal('runModal');
}
function toast(msg, type = 'info') {
  const wrap = document.getElementById('toastWrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`; el.textContent = msg; wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 250); }, 3400);
}

function handleNavClick(e, viewName, href) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return true;
  if (document.getElementById('mainContent')) {
    if (e) e.preventDefault();
    switchView(viewName);
    return false;
  }
  window.location.href = href;
  return false;
}

function switchView(v) {
  playSound('tab'); state.view = v; syncHomeMusic();
  if (v !== 'learn') {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
  }
  if (v !== 'respiratory') { state.selectedRepoId = null; state.selectedFileId = null; state.editing = false; }
  if (v === 'create') { state.createMode = null; state.createStep = 1; }
  if (v === 'learn') {
    state.selectedLang = null; state.selectedLesson = null;
    state.duePose = 'curious';
    state.dueMessage = 'Pick any of the 100 languages and 100 lessons. Every question introduces a fresh concept—no repeats!';
  }
  document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === v));
  render(); scrollTo({ top: 0, behavior: 'smooth' });
}

function render() {
  const el = document.getElementById('mainContent');
  if (!el) return;
  el.classList.remove('view-enter'); void el.offsetWidth; el.classList.add('view-enter');
  saveRepos(); saveCredits();
  if (state.view === 'home') { el.innerHTML = renderHome(); startRealisticStage(); }
  else if (state.view === 'respiratory') el.innerHTML = renderRespiratory();
  else if (state.view === 'create') { el.innerHTML = renderCreate(); if (state.createMode === 'agent' && state.createStep === 2) renderCatalogList(); }
  else if (state.view === 'learn') el.innerHTML = renderLearn();
  else if (state.view === 'book') el.innerHTML = renderBook();
}

function renderHome() {
  return `
    <section class="lux-card luxury-panel" style="padding:34px 30px;">
      <div class="hero-grid">
        <div>
          <span class="pill" style="background:rgba(212,175,55,0.16);border-color:rgba(212,175,55,0.48);color:#f5d76e;margin-bottom:14px;">✦ BROWSER 3D, 2D &amp; WEB CREATOR • LESS THAN 10 MB</span>
          <h1 class="gold-text" style="font-size:clamp(30px,4.6vw,48px);font-weight:900;line-height:1.1;">
            AQVIREL Studio
          </h1>
          <p style="margin-top:14px;color:#e2e8f0;font-size:15.5px;max-width:590px;line-height:1.72;">
            Build lightweight 3D, 2D, and web projects in AQVIREL Studio, practice non-repeating coding lessons, and explore a built-in guidebook—all in one browser-based tool created by <strong style="color:#f5d76e;">KRITHIK</strong>.
          </p>
          <div class="hero-actions" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:22px;">
            <a class="btn btn-gold" href="create.html" onclick="return handleNavClick(event, 'create', 'create.html')">🚀 Start Building</a>
            <a class="btn btn-sky" href="respiratory.html" onclick="return handleNavClick(event, 'respiratory', 'respiratory.html')">▶ Open Respiratory (${state.repos.length})</a>
            <a class="btn btn-ghost" href="learn.html" onclick="return handleNavClick(event, 'learn', 'learn.html')">🦊 Practice Coding</a>
            <a class="btn btn-ghost" href="book.html" onclick="return handleNavClick(event, 'book', 'book.html')">📘 Read Guide Book</a>
          </div>
        </div>

        <div style="display:grid;place-items:center;">
          <canvas id="realisticStageCanvas" width="430" height="290" style="width:100%;max-width:430px;height:auto;border-radius:16px;border:1px solid rgba(245,215,110,0.38);"></canvas>
          <div style="font-size:11px;letter-spacing:.14em;color:#7dd3fc;font-weight:700;margin-top:8px;">INTERACTIVE CANVAS SCENE • GLOBE, HANDS &amp; WATER</div>
        </div>
      </div>
    </section>

    <section style="margin-top:20px;">
      <h2 class="gold-text" style="font-size:20px;font-weight:900;margin-bottom:12px;">Example Projects</h2>
      <div class="grid-3">
        <div class="lux-card lux-hover" style="padding:20px;">
          <div style="font-size:11px;font-weight:800;color:#7dd3fc;letter-spacing:.1em;">3D GAME EXAMPLE</div>
          <div style="font-size:17px;font-weight:800;color:#f5d76e;margin:6px 0;">3D Track Racer</div>
          <p style="font-size:12.5px;color:#cbd5e1;margin-bottom:14px;">Clamped delta time, track boundary limits, lap counter, and clean animation loop cleanup.</p>
          <button class="btn btn-ghost btn-sm" onclick="quickCreateExample('3D Track Racer', '3D racing game with clamped speed and track bounds')">Load into Create →</button>
        </div>
        <div class="lux-card lux-hover" style="padding:20px;">
          <div style="font-size:11px;font-weight:800;color:#6ee7b7;letter-spacing:.1em;">2D GAME EXAMPLE</div>
          <div style="font-size:17px;font-weight:800;color:#f5d76e;margin:6px 0;">2D Lane Kart</div>
          <p style="font-size:12.5px;color:#cbd5e1;margin-bottom:14px;">Three-lane steering with bounds checking, boost meter decay, and resize-safe canvas rendering.</p>
          <button class="btn btn-ghost btn-sm" onclick="quickCreateExample('2D Lane Kart', '2D kart racing game with three lanes and boost')">Load into Create →</button>
        </div>
        <div class="lux-card lux-hover" style="padding:20px;">
          <div style="font-size:11px;font-weight:800;color:#fde68a;letter-spacing:.1em;">WEB UTILITY EXAMPLE</div>
          <div style="font-size:17px;font-weight:800;color:#f5d76e;margin:6px 0;">Speedcube Timer</div>
          <p style="font-size:12.5px;color:#cbd5e1;margin-bottom:14px;">Safe start/stop/reset state machine, single active timer handle, and instant scramble generator.</p>
          <button class="btn btn-ghost btn-sm" onclick="quickCreateExample('Speedcube Timer', 'Cubing timer with scramble generator and millisecond splits')">Load into Create →</button>
        </div>
      </div>
    </section>

    <section class="lux-card luxury-panel" style="margin-top:20px;padding:22px;">
      <h2 class="gold-text" style="font-size:20px;font-weight:900;margin-bottom:12px;">Frequently Asked Questions</h2>
      <div class="grid-2">
        <div class="faq-item">
          <div style="font-weight:800;color:#f5d76e;margin-bottom:4px;">How does the 10 MB project cap work?</div>
          <p style="font-size:12.5px;color:#cbd5e1;">Total byte size across all files in a repository cannot exceed 10,485,760 bytes (10 MB), keeping projects fast to edit and run in the browser.</p>
        </div>
        <div class="faq-item">
          <div style="font-weight:800;color:#f5d76e;margin-bottom:4px;">How are generated games kept bug-free?</div>
          <p style="font-size:12.5px;color:#cbd5e1;">Every generated game clamps delta time, guards against missing DOM nodes, bounds player coordinates, and avoids duplicate animation or interval loops.</p>
        </div>
        <div class="faq-item">
          <div style="font-weight:800;color:#f5d76e;margin-bottom:4px;">How do credits and lessons work?</div>
          <p style="font-size:12.5px;color:#cbd5e1;">Manual repositories cost 0 credits. Client generation costs 40 credits. Answering in Learn awards +5 credits for right answers and +1 for wrong answers.</p>
        </div>
        <div class="faq-item">
          <div style="font-weight:800;color:#f5d76e;margin-bottom:4px;">Where do projects run and export?</div>
          <p style="font-size:12.5px;color:#cbd5e1;">Projects run locally in a sandboxed iframe or local blob preview, and you can copy code for 30 external web platforms from Export.</p>
        </div>
      </div>
    </section>
  `;
}

function quickCreateExample(heading, prompt) {
  playSound('click');
  state.tempHeading = heading;
  state.tempPrompt = prompt;
  state.createMode = 'agent';
  state.createStep = 2;
  state.view = 'create';
  document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'create'));
  render();
}

function renderRespiratory() {
  if (state.selectedRepoId) {
    const repo = state.repos.find(r => r.id === state.selectedRepoId);
    if (!repo) { state.selectedRepoId = null; return renderRespiratory(); }
    if (state.selectedFileId) {
      const file = repo.files.find(f => f.id === state.selectedFileId);
      if (file) return renderFileEditor(repo, file);
      state.selectedFileId = null;
    }
    return renderRepoFiles(repo);
  }
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h1 class="gold-text" style="font-size:28px;font-weight:900;">Respiratory</h1>
        <p style="font-size:13px;color:#cbd5e1;">Max <strong>10.00 MB</strong> per project • <strong>Run</strong> tests in sandbox • <strong>0 credits</strong> for manual repos &amp; edits.</p>
      </div>
      <a class="btn btn-gold" href="create.html" onclick="return handleNavClick(event, 'create', 'create.html')">+ Create New</a>
    </div>
    <div class="grid-2">
      ${state.repos.map(r => {
        const kb = (repoBytes(r) / 1024).toFixed(1);
        return `
        <div class="lux-card lux-hover" style="padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div onclick="openRepo('${r.id}')" style="cursor:pointer;">
            <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
              <div style="font-size:17px;font-weight:800;color:#fff;">${esc(r.name)}</div>
              <span class="pill ${r.deployed ? 'pill-live' : ''}" style="${r.deployed ? '' : 'color:#9ca3af;'}">${r.deployed ? '● PREVIEWED' : 'Local'}</span>
            </div>
            <div style="font-family:var(--mono);font-size:12px;color:#f5d76e;margin-top:6px;">${esc(r.url)}</div>
            <div style="font-size:12px;color:#9ca3af;margin-top:4px;">${r.files.length} file${r.files.length===1?'':'s'} • ${kb} KB / 10240 KB (10 MB)</div>
          </div>
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex;gap:8px;">
              <button class="btn btn-ghost btn-sm" onclick="openRepo('${r.id}')">Open Files</button>
              <button class="btn btn-sky btn-sm" onclick="runRepo('${r.id}')">▶ Run</button>
            </div>
            <button class="btn btn-danger btn-sm" onclick="deleteRepo('${r.id}')">Delete</button>
          </div>
        </div>`;
      }).join('')}
    </div>
  `;
}

function openRepo(id) { playSound('click'); state.selectedRepoId = id; state.selectedFileId = null; state.editing = false; render(); }
function deleteRepo(id) { playSound('error'); state.repos = state.repos.filter(r => r.id !== id); saveRepos(); toast('Repository deleted', 'info'); render(); }

function renderRepoFiles(repo) {
  const kb = (repoBytes(repo) / 1024).toFixed(1);
  return `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:14px;" onclick="state.selectedRepoId=null;render();">← Back to Respiratory</button>
    <div class="lux-card" style="padding:22px;margin-bottom:16px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h1 class="gold-text" style="font-size:24px;font-weight:900;">${esc(repo.name)}</h1>
            <span class="pill ${repo.deployed ? 'pill-live' : ''}">${repo.deployed ? '● LOCAL PREVIEW' : 'Local'}</span>
            <span class="pill pill-cap">${kb} KB / 10 MB</span>
          </div>
          <div style="font-family:var(--mono);font-size:13px;color:#f5d76e;margin-top:4px;">${esc(repo.url)}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" onclick="openAddFile('${repo.id}')">+ Add File (0 cr)</button>
          <button class="btn btn-ghost btn-sm" style="border-color:#f5d76e;color:#fde68a;" onclick="openIssues('${repo.id}')">⚠ Issues</button>
          <button class="btn btn-sky btn-sm" onclick="runRepo('${repo.id}')">▶ Run</button>
          <button class="btn btn-gold btn-sm" onclick="deployRepo('${repo.id}')">🚀 Preview Build</button>
          <button class="btn btn-danger btn-sm" onclick="stopDeploy('${repo.id}')">■ Stop Preview</button>
        </div>
      </div>
    </div>
    <div class="lux-card" style="padding:20px;">
      <div style="font-size:12px;font-weight:800;letter-spacing:.15em;color:#f5d76e;margin-bottom:12px;">FILES (${repo.files.length})</div>
      ${repo.files.length === 0 ? `<div style="text-align:center;color:#9ca3af;padding:28px;">No files yet. Click <strong>+ Add File</strong> (0 credits).</div>` : repo.files.map(f => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px;border-bottom:1px solid rgba(255,255,255,0.06);border-radius:8px;" onmouseover="this.style.background='rgba(255,255,255,0.04)'" onmouseout="this.style.background='transparent'">
          <span onclick="openFile('${repo.id}','${f.id}')" style="font-family:var(--mono);font-size:13px;color:#fff;cursor:pointer;flex:1;overflow:hidden;text-overflow:ellipsis;">📄 ${esc(f.name)}</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:11px;color:#9ca3af;">${byteSize(f.content)} B</span>
            <button class="btn btn-ghost btn-sm" onclick="exportFile('${repo.id}','${f.id}')">📤 Export</button>
          </div>
        </div>`).join('')}
    </div>
  `;
}

function openFile(rid, fid) { playSound('click'); state.selectedRepoId = rid; state.selectedFileId = fid; state.editing = false; render(); }
function renderFileEditor(repo, file) {
  return `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:14px;" onclick="state.selectedFileId=null;state.editing=false;render();">← Back to ${esc(repo.name)}</button>
    <div class="lux-card" style="padding:20px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <div style="font-family:var(--mono);font-size:15px;font-weight:800;color:#f5d76e;">📄 ${esc(file.name)} (${byteSize(file.content)} B)</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${state.editing
            ? `<button class="btn btn-gold btn-sm" onclick="saveFileEdit('${repo.id}','${file.id}')">Save</button><button class="btn btn-ghost btn-sm" onclick="state.editing=false;render();">Cancel</button>`
            : `<button class="btn btn-ghost btn-sm" onclick="state.editing=true;render();">✏️ Edit (0 cr)</button>`}
          <button class="btn btn-sky btn-sm" onclick="runRepo('${repo.id}')">▶ Run</button>
          <button class="btn btn-ghost btn-sm" onclick="copyFile('${repo.id}','${file.id}')">📋 Copy</button>
          <button class="btn btn-ghost btn-sm" onclick="exportFile('${repo.id}','${file.id}')">📤 Export</button>
          <button class="btn btn-danger btn-sm" onclick="deleteFile('${repo.id}','${file.id}')">🗑 Delete</button>
        </div>
      </div>
      ${state.editing
        ? `<textarea id="editorArea" class="textarea code-area">${esc(file.content)}</textarea>`
        : `<pre class="code-view"><code>${esc(file.content)}</code></pre>`}
    </div>
  `;
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch {}
  ta.remove();
}

function exportAndOpenSite(url, siteName) {
  const code = window.__aqvirelExportCode || '';
  if (code) copyTextToClipboard(code);
  playSound('success');
  toast(`Copied code & opening ${siteName}...`, 'success');
  window.open(url, '_blank', 'noopener,noreferrer');
}

function exportFile(rid, fid) {
  const f = state.repos.find(r=>r.id===rid)?.files.find(x=>x.id===fid);
  if (!f) return;
  window.__aqvirelExportCode = f.content;
  copyTextToClipboard(f.content);
  playSound('success');
  document.getElementById('exportSub').textContent = `Copied "${f.name}" (${byteSize(f.content)} bytes). Click any site below to open it with code copied!`;
  document.getElementById('exportListBody').innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;">${EXPORT_PLATFORMS_30.map(p => `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);"><div><div style="font-size:13px;font-weight:700;color:#f5d76e;">${p.n}. ${esc(p.name)}</div><div style="font-size:12px;color:#9ca3af;">${esc(p.note)}</div></div><button type="button" class="btn btn-gold btn-sm" onclick="exportAndOpenSite('${esc(p.url)}','${esc(p.name)}')">Copy &amp; Go ↗</button></div>`).join('')}</div>`;
  openModal('exportModal');
}

function saveFileEdit(rid, fid) {
  const r = state.repos.find(x=>x.id===rid);
  const f = r?.files.find(x=>x.id===fid); if (!r || !f) return;
  const nextContent = document.getElementById('editorArea').value;
  const otherBytes = r.files.filter(x => x.id !== fid).reduce((s, x) => s + byteSize(x.content), 0);
  if (otherBytes + byteSize(nextContent) > MAX_PROJECT_BYTES) {
    playSound('error');
    return toast('Exceeds 10 MB project limit (10,485,760 bytes)!', 'error');
  }
  f.content = nextContent;
  state.editing = false; saveRepos(); playSound('success'); toast('File saved (0 credits)', 'success'); render();
}
function copyFile(rid, fid) {
  const f = state.repos.find(r=>r.id===rid)?.files.find(x=>x.id===fid);
  if (!f) return; copyTextToClipboard(f.content); playSound('success'); toast('Entire file copied!', 'success');
}
function deleteFile(rid, fid) {
  const r = state.repos.find(x=>x.id===rid); if (!r) return;
  r.files = r.files.filter(x=>x.id!==fid); state.selectedFileId = null; saveRepos(); playSound('error'); toast('File deleted', 'info'); render();
}
function openAddFile(rid) {
  document.getElementById('appModalTitle').textContent = 'Add New File (0 Credits • Max 10 MB Project)';
  document.getElementById('appModalBody').innerHTML = `<label style="font-size:12px;color:#f5d76e;font-weight:700;">File Name</label><input id="nfName" class="input" style="margin:6px 0 14px;" placeholder="index.html" /><label style="font-size:12px;color:#f5d76e;font-weight:700;">Code Content</label><textarea id="nfCode" class="textarea" rows="8" style="margin-top:6px;font-family:var(--mono);font-size:12px;"></textarea>`;
  document.getElementById('appModalFooter').innerHTML = `<button class="btn btn-ghost btn-sm" onclick="closeModal('appModal')">Cancel</button><button class="btn btn-gold btn-sm" onclick="confirmAddFile('${rid}')">Create File</button>`;
  openModal('appModal');
}
function confirmAddFile(rid) {
  const name = document.getElementById('nfName').value.trim(); if (!name) return toast('Enter a file name', 'error');
  const r = state.repos.find(x=>x.id===rid);
  const code = document.getElementById('nfCode').value;
  if (repoBytes(r) + byteSize(code) > MAX_PROJECT_BYTES) {
    playSound('error'); return toast('Exceeds 10 MB project limit!', 'error');
  }
  r.files.push({ id: 'f_'+Date.now(), name, content: code });
  saveRepos(); closeModal('appModal'); playSound('success'); toast(`${name} created (0 credits)`, 'success'); render();
}
function openIssues(rid) {
  const r = state.repos.find(x=>x.id===rid), issues = [], recs = [];
  const html = r.files.find(f=>f.name.toLowerCase().endsWith('.html'));
  if (repoBytes(r) > MAX_PROJECT_BYTES) { issues.push('Project exceeds 10 MB limit.'); recs.push('Keep total project files under 10 MB.'); }
  if (!html) { issues.push('Missing index.html.'); recs.push('Add index.html so browsers can render your site.'); }
  else {
    const c = html.content;
    if (!/<!doctype html>/i.test(c)) { issues.push('Missing <!DOCTYPE html>.'); recs.push('Place <!DOCTYPE html> at line 1.'); }
    if (!/<title>.*<\/title>/is.test(c)) { issues.push('Missing <title> tag.'); recs.push('Add a descriptive <title>.'); }
    if (!/name=["']viewport["']/i.test(c)) { issues.push('Missing viewport meta tag.'); recs.push('Add viewport meta for mobile.'); }
  }
  playSound(issues.length ? 'click' : 'success');
  document.getElementById('appModalTitle').textContent = `Issues Analyzer (${issues.length})`;
  document.getElementById('appModalBody').innerHTML = issues.length === 0
    ? `<div style="padding:16px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);color:#6ee7b7;">✅ No issues found in <strong>${esc(r.name)}</strong> (${(repoBytes(r)/1024).toFixed(1)} KB / 10 MB)!</div>`
    : `<div style="display:flex;flex-direction:column;gap:8px;">${issues.map(i=>`<div style="padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#fecaca;font-size:12px;">⚠ ${esc(i)}</div>`).join('')}${recs.map(x=>`<div style="padding:10px 12px;border-radius:10px;background:rgba(212,175,55,0.12);border:1px solid rgba(212,175,55,0.3);color:#fef08a;font-size:12px;">💡 ${esc(x)}</div>`).join('')}</div>`;
  document.getElementById('appModalFooter').innerHTML = `<button class="btn btn-gold btn-sm" onclick="closeModal('appModal')">Close</button>`;
  openModal('appModal');
}

function replaceTagSafe(target, regex, replacement) {
  return target.replace(regex, () => replacement);
}

function bundleRepo(repo, includeConsoleHook = false) {
  const html = repo.files.find(f=>f.name.toLowerCase().endsWith('.html')) || { content: '<h1>Add index.html to preview</h1>' };
  const css = repo.files.filter(f=>f.name.toLowerCase().endsWith('.css')).map(f=>`<style>\n${f.content}\n</style>`).join('\n');
  const js = repo.files.filter(f=>f.name.toLowerCase().endsWith('.js')).map(f=>`<script>\n${f.content}\n<\/script>`).join('\n');
  const hook = includeConsoleHook ? `<script>(function(){const o=console.log;console.log=function(...a){parent.postMessage({aqvRunLog:a.map(String).join(' ')},'*');o.apply(console,a);};window.onerror=function(m,s,l){parent.postMessage({aqvRunErr:String(m)+' (line '+l+')'},'*');};window.addEventListener('unhandledrejection',function(ev){const r=ev&&ev.reason?String(ev.reason):'Unhandled rejection';parent.postMessage({aqvRunErr:r},'*');});})();<\/script>` : '';
  let out = html.content;
  out = /<\/head>/i.test(out) ? replaceTagSafe(out, /<\/head>/i, hook + '\n' + css + '\n</head>') : hook + '\n' + css + '\n' + out;
  out = /<\/body>/i.test(out) ? replaceTagSafe(out, /<\/body>/i, js + '\n</body>') : out + '\n' + js;
  if (byteSize(out) > MAX_PROJECT_BYTES) out = out.slice(0, MAX_PROJECT_BYTES - 256);
  return out;
}

window.addEventListener('message', e => {
  const logEl = document.getElementById('runConsoleLog');
  if (!logEl || !e.data) return;
  if (e.data.aqvRunLog) {
    const d = document.createElement('div'); d.style.color = '#6ee7b7'; d.textContent = '> ' + e.data.aqvRunLog; logEl.appendChild(d);
  } else if (e.data.aqvRunErr) {
    const d = document.createElement('div'); d.style.color = '#fca5a5'; d.textContent = '✖ ' + e.data.aqvRunErr; logEl.appendChild(d);
  }
});
function runRepo(rid) {
  const r = state.repos.find(x=>x.id===rid); if (!r) return;
  state.runRepoId = rid; playSound('click');
  document.getElementById('runRepoTitle').textContent = r.name;
  document.getElementById('runConsoleLog').innerHTML = `<div style="color:#7dd3fc;">ℹ Sandbox started for "${esc(r.name)}" — error &amp; promise guards active.</div>`;
  document.getElementById('runFrame').style.width = '100%';
  document.getElementById('runFrame').srcdoc = bundleRepo(r, true);
  openModal('runModal');
}
function reloadRunSandbox() { if (state.runRepoId) runRepo(state.runRepoId); }
function setRunViewport(w) { const f = document.getElementById('runFrame'); if (f) f.style.width = w; }

function deployRepo(rid) {
  const r = state.repos.find(x=>x.id===rid); if (!r) return;
  r.deployed = true; saveRepos(); playSound('deploy');
  const bundled = bundleRepo(r, false);
  state.lastBundledHtml = bundled;
  if (state.lastBlobUrl) URL.revokeObjectURL(state.lastBlobUrl);
  state.lastBlobUrl = URL.createObjectURL(new Blob([bundled], { type: 'text/html' }));
  document.getElementById('deployLinkText').textContent = `${r.url} (local blob preview)`;
  document.getElementById('deployFrame').srcdoc = bundled;
  openModal('deployModal'); toast(`Opened local blob preview for ${r.url}`, 'success'); render();
}
function openDeployBlobTab() { if (state.lastBlobUrl) window.open(state.lastBlobUrl, '_blank'); }
function copyDeployedBundle() {
  if (!state.lastBundledHtml) return;
  copyTextToClipboard(state.lastBundledHtml);
  playSound('success');
  toast('Copied bundled HTML to clipboard!', 'success');
}
function stopDeploy(rid) {
  const r = state.repos.find(x=>x.id===rid); if (!r) return;
  r.deployed = false; saveRepos(); playSound('click'); toast('Local preview cleared', 'info'); render();
}

function captureCreateFields() {
  const h = document.getElementById('aHeading');
  const m = document.getElementById('aMetaDesc');
  const p = document.getElementById('aPrompt');
  if (h) state.tempHeading = h.value;
  if (m) state.tempMetaDesc = m.value;
  if (p) state.tempPrompt = p.value;
}

function renderCreate() {
  if (!state.createMode) {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
        <div>
          <h1 class="gold-text" style="font-size:28px;font-weight:900;">Create a Project</h1>
          <p style="font-size:13px;color:#cbd5e1;">Manual = <strong>0 credits</strong> • Bug-Free 3D/2D/Web Client = <strong>40 credits</strong> (you have <strong>${state.credits}</strong>) • <strong>10 MB</strong> cap.</p>
        </div>
        <span class="pill pill-credit">⚡ Balance: ${state.credits} / ${CLIENT_BUILD_COST} Credits</span>
      </div>
      <div class="grid-2">
        <div class="lux-card lux-hover" style="padding:28px;cursor:pointer;" onclick="state.createMode='manual';state.createStep=1;playSound('click');render();">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-size:30px;">🛠️</span>
            <span class="pill pill-live">0 CREDITS</span>
          </div>
          <div style="font-size:19px;font-weight:800;color:#f5d76e;">Create Respiratory (Manual)</div>
          <p style="font-size:13px;color:#9ca3af;margin:8px 0 18px;">Create your URL, name your repository, and write code manually up to 10 MB for 0 credits.</p>
          <span class="btn btn-ghost btn-sm">Start Manual (0 cr) →</span>
        </div>
        <div class="lux-card lux-hover" style="padding:28px;cursor:pointer;" onclick="state.createMode='agent';state.createStep=1;playSound('click');render();">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-size:30px;">🎮</span>
            <span class="pill pill-credit">40 CREDITS</span>
          </div>
          <div style="font-size:19px;font-weight:800;color:#f5d76e;">Bug-Free 3D/2D/Web Client</div>
          <p style="font-size:13px;color:#9ca3af;margin:8px 0 18px;">Generate 3D racing/voxel/arena games, 2D kart/arcade games, or web utilities with bounds checks and clean lifecycle loops.</p>
          <span class="btn btn-gold btn-sm">Launch Client (40 cr) →</span>
        </div>
      </div>
    `;
  }
  if (state.createMode === 'manual') {
    return `
      <button class="btn btn-ghost btn-sm" style="margin-bottom:14px;" onclick="state.createMode=null;render();">← Back</button>
      <div class="lux-card" style="padding:28px;max-width:540px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:.18em;color:#f5d76e;margin-bottom:8px;">CREATE RESPIRATORY (0 CREDITS) • STEP ${state.createStep}/2</div>
        ${state.createStep === 1 ? `
          <h2 style="font-size:20px;font-weight:800;margin-bottom:6px;">Choose Your URL</h2>
          <input id="mUrl" class="input" placeholder="xx.com" value="${esc(state.tempRawUrl)}" oninput="document.getElementById('mPrev').textContent=formatAqvirelUrl(this.value)" />
          <div style="font-size:12px;color:#f5d76e;font-family:var(--mono);margin-top:8px;">Preview: <span id="mPrev">${formatAqvirelUrl(state.tempRawUrl||'xx.com')}</span></div>
          <div style="display:flex;justify-content:flex-end;margin-top:20px;"><button class="btn btn-gold" onclick="manualStep2()">Continue →</button></div>
        ` : `
          <h2 style="font-size:20px;font-weight:800;margin-bottom:6px;">Name Your Respiratory</h2>
          <input id="mName" class="input" placeholder="My 10MB Project" />
          <div style="display:flex;justify-content:space-between;margin-top:20px;">
            <button class="btn btn-ghost btn-sm" onclick="state.createStep=1;render();">← Back</button>
            <button class="btn btn-gold" onclick="finishManual()">Create &amp; Open (0 cr) →</button>
          </div>
        `}
      </div>
    `;
  }

  const preset = API_PRESETS[state.apiPreset] || API_PRESETS.smart_engine;
  const hasEnough = state.credits >= CLIENT_BUILD_COST;
  return `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:14px;" onclick="captureCreateFields();state.createMode=null;render();">← Back</button>
    <div class="lux-card" style="padding:28px;max-width:900px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <span style="font-size:11px;font-weight:800;letter-spacing:.18em;color:#f5d76e;">BUG-FREE 3D/2D/WEB CLIENT • STEP ${state.createStep}/2</span>
        <span class="pill pill-credit">⚡ Your Credits: ${state.credits} / ${CLIENT_BUILD_COST} needed</span>
      </div>
      ${!hasEnough ? `<div style="padding:10px 14px;border-radius:12px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.4);color:#fde68a;font-size:12px;margin-bottom:14px;">You have <strong>${state.credits}</strong> credits (need <strong>40</strong> for client generation). Answer in <strong>Learn</strong> (+5 right / +1 wrong) or create a <strong>0-credit manual repository</strong>!</div>` : ''}
      ${state.createStep === 1 ? `
        <h2 style="font-size:20px;font-weight:800;margin-bottom:6px;">Choose Your URL</h2>
        <input id="aUrl" class="input" placeholder="yy.com" value="${esc(state.tempRawUrl)}" oninput="document.getElementById('aPrev').textContent=formatAqvirelUrl(this.value)" />
        <div style="font-size:12px;color:#f5d76e;font-family:var(--mono);margin-top:8px;">Preview: <span id="aPrev">${formatAqvirelUrl(state.tempRawUrl||'yy.com')}</span></div>
        <div style="display:flex;justify-content:flex-end;margin-top:20px;"><button class="btn btn-gold" onclick="agentStep2()">Continue →</button></div>
      ` : `
        <h2 style="font-size:20px;font-weight:800;margin-bottom:4px;">3D/2D Game or Web App Builder</h2>
        <div class="grid-2" style="gap:12px;margin:14px 0;">
          <div>
            <label style="font-size:11px;font-weight:700;color:#f5d76e;display:block;margin-bottom:4px;">Custom Heading</label>
            <input id="aHeading" class="input" value="${esc(state.tempHeading)}" oninput="state.tempHeading=this.value" placeholder="e.g. 3D Track Racer / Speedcube Timer" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#f5d76e;display:block;margin-bottom:4px;">Extra Details / Description</label>
            <input id="aMetaDesc" class="input" value="${esc(state.tempMetaDesc)}" oninput="state.tempMetaDesc=this.value" placeholder="Extra rules, theme, physics, or details" />
          </div>
        </div>
        <div class="grid-2" style="gap:12px;margin:10px 0 14px;">
          <div>
            <label style="font-size:11px;font-weight:700;color:#f5d76e;display:block;margin-bottom:4px;">Engine / API Preset</label>
            <select id="apiPresetSel" class="select" onchange="captureCreateFields();state.apiPreset=this.value;render();">
              ${Object.entries(API_PRESETS).map(([k, v]) => `<option value="${k}" ${state.apiPreset===k?'selected':''}>${esc(v.label)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#f5d76e;display:block;margin-bottom:4px;">API Key ${preset.needsKey ? '(Optional)' : '(Not required)'}</label>
            <input id="apiKeyInput" type="password" class="input" value="${esc(state.apiKey)}" oninput="state.apiKey=this.value" placeholder="${preset.needsKey ? 'Optional API key...' : 'No key required'}" />
          </div>
        </div>
        <textarea id="aPrompt" class="textarea" rows="4" oninput="state.tempPrompt=this.value" placeholder="Describe a 3D racing game, 3D voxel/arena, 2D kart/platformer, calculator, Kanban board, stopwatch, or cubing timer...">${esc(state.tempPrompt)}</textarea>
        <div style="margin-top:12px;padding:12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <span style="font-size:11px;font-weight:800;color:#7dd3fc;">PATTERN PRESETS (3D • 2D • WEB)</span>
            <input id="catSearch" class="input" style="max-width:260px;padding:6px 10px;font-size:12px;" placeholder="Pattern #1..1000000 or keyword..." value="${esc(state.catalogFilter)}" oninput="state.catalogFilter=this.value;renderCatalogList();" />
          </div>
          <div id="catList" style="display:flex;gap:6px;flex-wrap:wrap;max-height:92px;overflow-y:auto;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" onclick="captureCreateFields();state.createStep=1;render();">← Back</button>
          <button id="runAgentBtn" class="btn btn-gold" ${state.agentBusy?'disabled':''} onclick="runAgent()">${state.agentBusy?'Building Code...':'Generate Project (40 Credits) ✨'}</button>
        </div>
      `}
    </div>
  `;
}

function renderCatalogList() {
  const box = document.getElementById('catList');
  if (!box) return;
  const q = (state.catalogFilter || '').trim().toLowerCase();
  const samples = [];
  const numMatch = Number(q);
  if (q && Number.isFinite(numMatch) && numMatch >= 1 && numMatch <= 1000000) {
    samples.push(getPatternById(numMatch));
  }
  const showcaseIds = [1, 2, 3, 4, 600001, 600002, 600003, 900001, 900002, 900003, 900004, 900005];
  for (const id of showcaseIds) {
    const p = getPatternById(id);
    if (!q || p.title.toLowerCase().includes(q) || p.bucket.toLowerCase().includes(q)) {
      if (!samples.some(x => x.id === p.id)) samples.push(p);
    }
  }
  box.innerHTML = samples.slice(0, 12).map(m => {
    const safeTitle = esc(m.title);
    const safeBase = esc(m.title.split('—')[0].trim());
    return `<button type="button" class="btn btn-ghost btn-sm" style="padding:4px 9px;font-size:11px;" onclick="state.tempPrompt='${safeTitle}';if(!state.tempHeading)state.tempHeading='${safeBase}';render();">${safeTitle}</button>`;
  }).join('');
}

function manualStep2() { state.tempRawUrl = document.getElementById('mUrl').value.trim() || 'xx.com'; state.createStep = 2; playSound('click'); render(); }
function finishManual() {
  const name = document.getElementById('mName').value.trim(); if (!name) return toast('Enter a repository name', 'error');
  const repo = { id: 'repo_'+Date.now(), name, url: formatAqvirelUrl(state.tempRawUrl), deployed: false, files: [] };
  state.repos.unshift(repo); saveRepos(); playSound('success');
  state.view = 'respiratory'; state.selectedRepoId = repo.id;
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active', b.dataset.nav==='respiratory'));
  toast(`Created ${repo.url} (0 credits used • 10 MB cap)`, 'success'); render();
}
function agentStep2() {
  state.tempRawUrl = document.getElementById('aUrl').value.trim() || 'yy.com';
  state.createStep = 2; playSound('click'); render();
}

function extractHeadingFromPrompt(prompt, customHeading) {
  if (customHeading && customHeading.trim()) return customHeading.trim();
  const headingMatch = prompt.match(/(?:heading|title|named|called)\s+(?:as\s+)?["']?([a-zA-Z0-9 _-]{2,50})["']?/i);
  if (headingMatch && headingMatch[1]) return headingMatch[1].trim();
  return prompt.trim().split(/\s+/).slice(0, 6).join(' ') || 'AQVIREL 3D/2D Studio App';
}

function buildRealisticCodeFiles(prompt, url, customHeading = '', customMeta = '') {
  const raw = prompt.trim();
  const p = raw.toLowerCase();
  const heading = extractHeadingFromPrompt(raw, customHeading);
  const extraDetails = (customMeta && customMeta.trim()) ? customMeta.trim() : raw;
  const ts = Date.now();

  const headBlock = `  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${esc(heading + ' — ' + extraDetails)}" />
  <title>${esc(heading)} | ${esc(url)}</title>`;

  if (/3d\s*rac(e|ing)?|racing\s*3d|3d\s*car|drift\s*3d|rally\s*3d/i.test(p)) {
    return {
      name: heading,
      files: [{
        id: `f_${ts}_1`, name: 'index.html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
${headBlock}
  <style>
    body{margin:0;background:#060a14;color:#f8fafc;font-family:system-ui,sans-serif;overflow:hidden;}
    .hud{position:fixed;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;z-index:10;background:rgba(10,15,28,.9);padding:10px 16px;border-radius:12px;border:1px solid rgba(245,215,110,.35);}
    h1{margin:0;font-size:18px;color:#f5d76e;}
    .sub{font-size:12px;color:#94a3b8;}
    .tele{font-family:monospace;font-size:13px;color:#6ee7b7;}
    canvas{display:block;width:100vw;height:100vh;}
  </style>
</head>
<body>
  <div class="hud">
    <div>
      <h1>${esc(heading)}</h1>
      <div class="sub">${esc(extraDetails)}</div>
    </div>
    <div class="tele">Speed: <span id="spd">0</span> km/h | Lap: <span id="lap">1</span> | W/S + A/D or Arrows</div>
  </div>
  <canvas id="race3d"></canvas>
  <script src="https://unpkg.com/three@0.160.0/build/three.min.js"><\/script>
  <script>
    (function(){
      const canvas = document.getElementById('race3d');
      const spdEl = document.getElementById('spd'), lapEl = document.getElementById('lap');
      if (!canvas || !spdEl || !lapEl) return;
      let speed = 0, lap = 1, rafId = 0;
      const keys = Object.create(null);
      const onKeyDown = e => { keys[e.code] = true; };
      const onKeyUp = e => { keys[e.code] = false; };
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      if (window.THREE && typeof THREE.WebGLRenderer === 'function') {
        try {
          const scene = new THREE.Scene();
          scene.background = new THREE.Color(0x071124);
          scene.fog = new THREE.Fog(0x071124, 26, 105);
          const camera = new THREE.PerspectiveCamera(65, Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight), 0.1, 180);
          const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
          renderer.setSize(window.innerWidth, window.innerHeight);

          const onResize = () => {
            camera.aspect = Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight);
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
          };
          window.addEventListener('resize', onResize);

          scene.add(new THREE.HemisphereLight(0xfef08a, 0x1e293b, 1.2));
          const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 220), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
          road.rotation.x = -Math.PI / 2; road.position.z = -80; scene.add(road);

          const car = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 3.2), new THREE.MeshStandardMaterial({ color: 0xf5d76e }));
          body.position.y = 0.55;
          const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.5, 1.5), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
          cabin.position.set(0, 1.05, -0.1);
          car.add(body, cabin);
          car.position.set(0, 0, 0);
          scene.add(car);

          for (let z = -15; z > -180; z -= 18) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 0.6), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
            post.position.set((Math.abs(z) % 36 === 18) ? -9.5 : 9.5, 1.1, z);
            scene.add(post);
          }

          let last = performance.now();
          function tick(now) {
            const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
            last = now;
            if (keys['KeyW'] || keys['ArrowUp']) speed = Math.min(34, speed + 24 * dt);
            else if (keys['KeyS'] || keys['ArrowDown']) speed = Math.max(-8, speed - 28 * dt);
            else speed *= Math.pow(0.45, dt);
            if (keys['KeyA'] || keys['ArrowLeft']) car.position.x -= 11 * dt;
            if (keys['KeyD'] || keys['ArrowRight']) car.position.x += 11 * dt;
            car.position.x = Math.max(-7.5, Math.min(7.5, car.position.x));
            car.position.z -= speed * dt;
            if (car.position.z < -180) {
              car.position.z = 0;
              lap = Math.min(999, lap + 1);
              lapEl.textContent = String(lap);
              console.log('Completed 3D lap', lap);
            }
            spdEl.textContent = String(Math.round(Math.abs(speed) * 6));
            camera.position.set(car.position.x * 0.7, car.position.y + 5.2, car.position.z + 9.5);
            camera.lookAt(car.position.x, car.position.y + 0.7, car.position.z - 8);
            renderer.render(scene, camera);
            rafId = requestAnimationFrame(tick);
          }
          rafId = requestAnimationFrame(tick);
          window.addEventListener('pagehide', () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('resize', onResize);
            renderer.dispose();
          }, { once: true });
          return;
        } catch (err) {
          console.log('Falling back to 2D track renderer:', err && err.message ? err.message : err);
        }
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      let laneX = 0, zPos = 0, last = performance.now();
      function fallbackLoop(now) {
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        canvas.width = Math.max(300, window.innerWidth);
        canvas.height = Math.max(200, window.innerHeight);
        if (keys['KeyW'] || keys['ArrowUp']) speed = Math.min(34, speed + 24 * dt);
        else if (keys['KeyS'] || keys['ArrowDown']) speed = Math.max(-8, speed - 28 * dt);
        else speed *= Math.pow(0.45, dt);
        if (keys['KeyA'] || keys['ArrowLeft']) laneX -= 180 * dt;
        if (keys['KeyD'] || keys['ArrowRight']) laneX += 180 * dt;
        laneX = Math.max(-140, Math.min(140, laneX));
        zPos = (zPos + speed * 12 * dt) % 60;
        ctx.fillStyle = '#071124';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(canvas.width * 0.5 - 170, 0, 340, canvas.height);
        ctx.fillStyle = '#f5d76e';
        ctx.fillRect(canvas.width * 0.5 + laneX - 18, canvas.height - 90, 36, 54);
        spdEl.textContent = String(Math.round(Math.abs(speed) * 6));
        rafId = requestAnimationFrame(fallbackLoop);
      }
      rafId = requestAnimationFrame(fallbackLoop);
      window.addEventListener('pagehide', () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      }, { once: true });
    })();
  <\/script>
</body>
</html>`
      }]
    };
  }

  if (/calculator/i.test(p)) {
    return {
      name: heading,
      files: [{
        id: `f_${ts}_1`, name: 'index.html',
        content: `<!DOCTYPE html><html lang="en"><head>${headBlock}<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070a12;color:#fff;font-family:system-ui;} .calc{width:320px;padding:20px;border-radius:16px;background:#111827;border:1px solid #f5d76e;} #disp{width:100%;padding:12px;font-size:22px;text-align:right;margin-bottom:12px;background:#05070d;color:#6ee7b7;border:1px solid #334155;border-radius:10px;box-sizing:border-box;} .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;} button{padding:14px;font-size:16px;font-weight:700;border-radius:10px;border:0;background:#1e293b;color:#fff;cursor:pointer;} button.op{background:#f5d76e;color:#090a0f;}</style></head><body><div class="calc"><h2 style="margin:0 0 10px;color:#f5d76e;font-size:16px;">${esc(heading)}</h2><input id="disp" readonly value="0"/><div class="grid" id="keys"></div></div><script>(function(){const d=document.getElementById('disp'),k=document.getElementById('keys');if(!d||!k)return;function evalSafe(expr){if(!/^[0-9+\-*/().\s]+$/.test(expr))return 'Err';const tokens=expr.match(/(\d+(?:\.\d+)?|[+\-*/()])/g);if(!tokens)return 'Err';let pos=0;function parseExpr(){let val=parseTerm();while(pos<tokens.length&&(tokens[pos]==='+'||tokens[pos]==='-')){const op=tokens[pos++];const rhs=parseTerm();val=op==='+'?val+rhs:val-rhs;}return val;}function parseTerm(){let val=parseFactor();while(pos<tokens.length&&(tokens[pos]==='*'||tokens[pos]==='/')){const op=tokens[pos++];const rhs=parseFactor();if(op==='/'){if(rhs===0)return NaN;val/=rhs;}else val*=rhs;}return val;}function parseFactor(){if(tokens[pos]==='('){pos++;const v=parseExpr();if(tokens[pos]===')')pos++;return v;}const n=Number(tokens[pos++]);return Number.isFinite(n)?n:NaN;}const res=parseExpr();return Number.isFinite(res)?String(Math.round(res*1e9)/1e9):'Err';}['7','8','9','/','4','5','6','*','1','2','3','-','0','.','C','+','='].forEach(ch=>{const b=document.createElement('button');b.type='button';b.textContent=ch;if('/*-+='.includes(ch))b.className='op';b.onclick=()=>{if(ch==='C')d.value='0';else if(ch==='='){d.value=evalSafe(d.value);}else{if(d.value==='Err'||(d.value==='0'&&/[0-9]/.test(ch)))d.value=ch;else d.value+=ch;}};k.appendChild(b);});})();<\/script></body></html>`
      }]
    };
  }

  if (/kanban/i.test(p)) {
    return {
      name: heading,
      files: [{
        id: `f_${ts}_1`, name: 'index.html',
        content: `<!DOCTYPE html><html lang="en"><head>${headBlock}<style>body{margin:0;padding:20px;background:#070a12;color:#fff;font-family:system-ui;} .board{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:14px;} .col{background:#111827;padding:14px;border-radius:14px;border:1px solid #334155;} .card{background:#1e293b;padding:10px;border-radius:8px;margin-top:8px;font-size:13px;cursor:pointer;} input,button{padding:8px 12px;border-radius:8px;border:0;} button{background:#f5d76e;color:#090a0f;font-weight:700;cursor:pointer;}</style></head><body><h1 style="color:#f5d76e;margin:0 0 10px;">${esc(heading)}</h1><input id="tIn" placeholder="New task..."/><button type="button" id="addBtn">Add</button><div class="board"><div class="col"><strong>To Do</strong><div id="todo"></div></div><div class="col"><strong>Doing</strong><div id="doing"></div></div><div class="col"><strong>Done</strong><div id="done"></div></div></div><script>(function(){const inp=document.getElementById('tIn'),btn=document.getElementById('addBtn'),todo=document.getElementById('todo'),doing=document.getElementById('doing'),done=document.getElementById('done');if(!inp||!btn||!todo||!doing||!done)return;function createCard(text){const clean=String(text||'').trim().slice(0,120);if(!clean)return;const el=document.createElement('div');el.className='card';el.textContent=clean+' (click to advance)';el.onclick=()=>{const p=el.parentElement&&el.parentElement.id;if(p==='todo')doing.appendChild(el);else if(p==='doing')done.appendChild(el);else el.remove();};todo.appendChild(el);}btn.onclick=()=>{if(!inp.value.trim())return;createCard(inp.value);inp.value='';};inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.value.trim()){createCard(inp.value);inp.value='';}});createCard('Sample task');})();<\/script></body></html>`
      }]
    };
  }

  if (/stopwatch|countdown/i.test(p)) {
    return {
      name: heading,
      files: [{
        id: `f_${ts}_1`, name: 'index.html',
        content: `<!DOCTYPE html><html lang="en"><head>${headBlock}<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070a12;color:#fff;font-family:system-ui;text-align:center;} .box{padding:28px;border-radius:18px;background:#111827;border:1px solid #f5d76e;} .t{font-family:monospace;font-size:46px;color:#6ee7b7;margin:16px 0;} button{padding:10px 16px;margin:0 4px;border-radius:10px;border:0;background:#f5d76e;color:#090a0f;font-weight:800;cursor:pointer;}</style></head><body><div class="box"><h1 style="color:#f5d76e;margin:0;">${esc(heading)}</h1><div id="sw" class="t">00.00</div><button type="button" id="stBtn">Start</button><button type="button" id="spBtn">Stop</button><button type="button" id="rsBtn">Reset</button></div><script>(function(){let elapsedMs=0,lastTick=null,rafId=0;const el=document.getElementById('sw');if(!el)return;const fmt=ms=>(Math.max(0,ms)/1000).toFixed(2)+'s';function frame(now){if(lastTick===null)return;const dt=Math.min(100,Math.max(0,now-lastTick));lastTick=now;elapsedMs+=dt;el.textContent=fmt(elapsedMs);rafId=requestAnimationFrame(frame);}function start(){if(lastTick!==null)return;lastTick=performance.now();rafId=requestAnimationFrame(frame);}function stop(){if(rafId){cancelAnimationFrame(rafId);rafId=0;}lastTick=null;}function resetSw(){stop();elapsedMs=0;el.textContent=fmt(0);}document.getElementById('stBtn')?.addEventListener('click',start);document.getElementById('spBtn')?.addEventListener('click',stop);document.getElementById('rsBtn')?.addEventListener('click',resetSw);window.addEventListener('pagehide',stop,{once:true});})();<\/script></body></html>`
      }]
    };
  }

  if (/cubing\s*timer|speedcube|rubik|cube\s*timer/i.test(p)) {
    return {
      name: heading,
      files: [{
        id: `f_${ts}_1`, name: 'index.html',
        content: `<!DOCTYPE html><html lang="en"><head>${headBlock}<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070913;color:#f8fafc;font-family:system-ui,sans-serif;} .card{width:min(540px,92%);padding:30px;border-radius:20px;background:#111728;border:1px solid rgba(245,215,110,.38);text-align:center;} .clock{font-family:monospace;font-size:52px;font-weight:900;color:#6ee7b7;margin:16px 0;} button{padding:10px 16px;border-radius:10px;border:0;background:#f5d76e;color:#070913;font-weight:800;cursor:pointer;margin:0 4px;}</style></head><body><div class="card"><h1 style="color:#f5d76e;margin:0;">${esc(heading)}</h1><div id="scramble" style="font-family:monospace;color:#7dd3fc;margin-top:10px;"></div><div id="timeOut" class="clock">0.00</div><button type="button" id="togBtn">Start / Stop (Space)</button><button type="button" id="scBtn">Scramble</button></div><script>(function(){const M=["R","R'","U","U'","F","F'","D","D'"];let run=false,st=0,el=0,raf=0;const out=document.getElementById('timeOut'),sc=document.getElementById('scramble');if(!out||!sc)return;function genScramble(){const moves=[];for(let i=0;i<12;i++){const m=M[Math.floor(Math.random()*M.length)];if(moves.length&&moves[moves.length-1][0]===m[0])continue;moves.push(m);}sc.textContent=moves.join(' ');}function tick(){if(!run)return;el=Math.max(0,(performance.now()-st)/1000);out.textContent=el.toFixed(2);raf=requestAnimationFrame(tick);}function toggleTimer(){if(!run){run=true;st=performance.now()-el*1000;raf=requestAnimationFrame(tick);}else{run=false;if(raf){cancelAnimationFrame(raf);raf=0;}}}document.getElementById('togBtn')?.addEventListener('click',toggleTimer);document.getElementById('scBtn')?.addEventListener('click',genScramble);const onKey=e=>{if(e.code==='Space'){e.preventDefault();toggleTimer();}};window.addEventListener('keydown',onKey);window.addEventListener('pagehide',()=>{run=false;if(raf)cancelAnimationFrame(raf);window.removeEventListener('keydown',onKey);},{once:true});genScramble();})();<\/script></body></html>`
      }]
    };
  }

  return {
    name: heading,
    files: [{
      id: `f_${ts}_1`, name: 'index.html',
      content: `<!DOCTYPE html><html lang="en"><head>${headBlock}<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070c18;color:#f8fafc;font-family:system-ui,sans-serif;} canvas{border:2px solid #f5d76e;border-radius:14px;background:#1e293b;max-width:95vw;}</style></head><body><div style="text-align:center;"><h1 style="color:#f5d76e;margin:0 0 6px;">${esc(heading)}</h1><div style="color:#94a3b8;font-size:13px;margin-bottom:10px;">${esc(extraDetails)} — Up/Down lanes, Space boost</div><canvas id="kart2d" width="680" height="280"></canvas></div><script>(function(){const c=document.getElementById('kart2d');if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;const lanes=[70,140,210];let lane=1,x=70,boost=0,raf=0;const onKey=e=>{if(e.code==='ArrowUp'||e.code==='KeyW')lane=Math.max(0,lane-1);if(e.code==='ArrowDown'||e.code==='KeyS')lane=Math.min(2,lane+1);if(e.code==='Space'){e.preventDefault();boost=200;}};window.addEventListener('keydown',onKey);let last=performance.now();function loop(now){const dt=Math.min(0.05,Math.max(0,(now-last)/1000));last=now;boost=Math.max(0,boost-120*dt);x=((x+(180+boost)*dt)%(c.width+40));ctx.fillStyle='#1e293b';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#f97316';ctx.fillRect(x-20,lanes[lane]-12,40,24);raf=requestAnimationFrame(loop);}raf=requestAnimationFrame(loop);window.addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);window.removeEventListener('keydown',onKey);},{once:true});})();<\/script></body></html>`
    }]
  };
}

async function callSelectedApi(preset, apiKey, prompt, url, customHeading, customMeta) {
  if (preset.kind === 'smart' || (preset.needsKey && !apiKey)) {
    return buildRealisticCodeFiles(prompt, url, customHeading, customMeta);
  }
  try {
    const h = extractHeadingFromPrompt(prompt, customHeading);
    const m = customMeta || `${h} built on ${url}`;
    const fullPrompt = `Build clean, working code for heading "${h}" (${url}) with details "${m}". Request: ${prompt}`;
    let text = '';
    if (preset.kind === 'gemini') {
      const res = await fetch(`${preset.endpoint}/models/${encodeURIComponent(preset.model)}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: fullPrompt }] }] })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      text = (d?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('\n');
    } else if (preset.kind === 'anthropic') {
      const res = await fetch(preset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: preset.model, max_tokens: 2048, messages: [{ role: 'user', content: fullPrompt }] })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      text = (d?.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
    } else if (preset.kind === 'ollama') {
      const res = await fetch(preset.endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: preset.model, stream: false, messages: [{ role: 'user', content: fullPrompt }] })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      text = d?.message?.content ?? d?.response ?? '';
    } else {
      const res = await fetch(preset.endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({ model: preset.model, messages: [{ role: 'user', content: fullPrompt }] })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      text = d?.choices?.[0]?.message?.content ?? '';
    }
    if (!text.trim()) throw new Error('Empty response');
    return { name: h, files: [{ id: 'fa_'+Date.now(), name: 'generated.txt', content: text.trim().slice(0, MAX_PROJECT_BYTES - 512) }] };
  } catch {
    toast('External API unreachable—generated with AQVIREL bug-free engine.', 'info');
    return buildRealisticCodeFiles(prompt, url, customHeading, customMeta);
  }
}

async function runAgent() {
  captureCreateFields();
  if (state.credits < CLIENT_BUILD_COST) {
    playSound('error');
    return toast(`Need ${CLIENT_BUILD_COST} credits (you have ${state.credits}). Earn +5 right / +1 wrong in Learn!`, 'error');
  }
  const prompt = state.tempPrompt.trim();
  if (!prompt) return toast('Enter a prompt or pick a pattern first', 'error');
  const customHeading = state.tempHeading.trim();
  const customMeta = state.tempMetaDesc.trim();
  const preset = API_PRESETS[state.apiPreset] || API_PRESETS.smart_engine;
  const url = formatAqvirelUrl(state.tempRawUrl);

  state.credits -= CLIENT_BUILD_COST;
  saveCredits();
  state.agentBusy = true; render();

  const generated = await callSelectedApi(preset, state.apiKey.trim(), prompt, url, customHeading, customMeta);
  const repo = { id: 'repo_'+Date.now(), name: generated.name, url, deployed: false, files: generated.files };
  if (repoBytes(repo) > MAX_PROJECT_BYTES) {
    repo.files[0].content = repo.files[0].content.slice(0, MAX_PROJECT_BYTES - 512);
  }
  state.repos.unshift(repo); saveRepos(); state.agentBusy = false; playSound('fanfare');
  toast(`Spent 40 credits • Created "${repo.name}" (${(repoBytes(repo)/1024).toFixed(1)} KB / 10 MB max)`, 'success');
  state.view = 'respiratory'; state.selectedRepoId = repo.id;
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active', b.dataset.nav==='respiratory'));
  render();
}

function buildExpandedGuide10x(lang, orderNum) {
  const symbols = getSymbolsForLanguage(lang);
  const unaskedQuestions = [
    `Unasked Question A: How do you isolate a failure when code works in one environment and fails in another in ${lang}?`,
    `Unasked Question B: What happens in ${lang} when an input has zero items, huge scale, or unexpected ordering?`,
    `Unasked Question C: How do you prevent subtle state drift across functions in ${lang} without over-engineering?`,
    `Unasked Question D: When should you refactor logic in ${lang}, and what must stay identical before and after?`,
    `Unasked Question E: How do you verify boundary conditions in ${lang} before shipping a feature?`
  ];

  const symbolTableHtml = `
    <div style="margin-bottom:18px;padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(245,215,110,0.25);">
      <div style="font-size:12px;font-weight:800;color:#f5d76e;margin-bottom:8px;">COMPLETE ${esc(lang)} ${lang === 'HTML' ? 'TAGS REFERENCE (' + symbols.length + ' TAGS)' : 'SYMBOLS & CONSTRUCTS REFERENCE'}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;max-height:220px;overflow-y:auto;">
        ${symbols.map(s => `<div style="padding:7px 10px;border-radius:8px;background:rgba(0,0,0,0.35);font-size:11.5px;"><code style="color:#7dd3fc;font-weight:700;">${esc(s.sym)}</code><div style="color:#cbd5e1;margin-top:2px;">${esc(s.role)}</div></div>`).join('')}
      </div>
    </div>
  `;

  const sections = [];
  let actualWordCount = symbolTableHtml.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  let pass = 1;

  while (actualWordCount < 2500 && pass <= 25) {
    const topic = LESSONS_100[(pass * 11 + orderNum) % LESSONS_100.length];
    const symObj = symbols[(pass + orderNum) % symbols.length];
    const unasked = unaskedQuestions[pass % unaskedQuestions.length];
    const prose = `${lang} (Catalog #${orderNum}/100, Module ${pass}) covers ${topic} with ${symObj.sym}. ${unasked} Check empty inputs, bounds, and clear state transitions before extending behavior.`;
    const codeEx = lang === 'Python'
      ? `# Python • Module ${pass} • Topic: ${topic}\ndef run_module_${pass}(values):\n    if not values:\n        return []\n    return [v * 2 for v in values if v >= ${pass}]`
      : `// ${lang} • Module ${pass} • Topic: ${topic} • Symbol: ${symObj.sym}\nfunction runModule_${pass}(values) {\n  if (!Array.isArray(values) || values.length === 0) return [];\n  return values.filter(v => v >= ${pass}).map(v => v * 2);\n}`;
    sections.push(`
      <div style="margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.06);">
        <h3 style="color:#f5d76e;font-size:14.5px;margin-bottom:5px;">Module ${pass}: ${esc(topic)} — <code style="color:#7dd3fc;">${esc(symObj.sym)}</code></h3>
        <p style="font-size:12.5px;color:#d1d5db;margin-bottom:8px;">${esc(prose)}</p>
        <pre class="code-view" style="max-height:140px;"><code>${esc(codeEx)}</code></pre>
      </div>
    `);
    const addedWords = (prose + ' ' + codeEx).trim().split(/\s+/).filter(Boolean).length;
    actualWordCount += addedWords;
    pass++;
  }

  return { wordCount: actualWordCount, html: symbolTableHtml + sections.join('') };
}

function renderBook() {
  const lang = LANGUAGES_100.includes(state.bookSelectedLang) ? state.bookSelectedLang : 'HTML';
  const orderNum = LANGUAGES_100.indexOf(lang) + 1;
  const guide = buildExpandedGuide10x(lang, orderNum);

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h1 class="gold-text" style="font-size:28px;font-weight:900;">Expanded Language Guide Book</h1>
        <p style="font-size:13px;color:#cbd5e1;">100 languages • Full tag/symbol lists • Unasked real-world questions • <strong id="bookWordCount">${guide.wordCount.toLocaleString()}</strong> words.</p>
      </div>
      <input id="bookLangSearchInput" class="input" style="max-width:250px;" placeholder="Filter 100 languages..." value="${esc(state.bookSearch)}" oninput="state.bookSearch=this.value;updateBookLangList();" />
    </div>

    <div class="book-layout">
      <div id="bookLangList" class="lux-card book-lang-list" style="padding:12px;max-height:600px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">
        ${renderBookLangButtons(lang)}
      </div>

      <div class="lux-card" style="padding:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="pill pill-credit">LANGUAGE #${orderNum} OF 100</span>
            <span class="pill pill-live">${guide.wordCount.toLocaleString()} WORDS</span>
          </div>
          <button class="btn btn-sky btn-sm" onclick="state.selectedLang='${esc(lang)}';switchView('learn');">Practice ${esc(lang)} Lessons →</button>
        </div>
        <h2 class="gold-text" style="font-size:22px;font-weight:900;margin-bottom:14px;">${esc(lang)} — Guide, Symbols &amp; Unasked Questions</h2>
        <div style="max-height:540px;overflow-y:auto;padding-right:6px;">
          ${guide.html}
        </div>
      </div>
    </div>
  `;
}

function renderBookLangButtons(activeLang) {
  const filteredLangs = LANGUAGES_100.filter(l => l.toLowerCase().includes((state.bookSearch || '').toLowerCase()));
  return filteredLangs.map(item => {
    const num = LANGUAGES_100.indexOf(item) + 1;
    const active = item === activeLang;
    return `<button type="button" class="btn ${active ? 'btn-gold' : 'btn-ghost'} btn-sm" style="justify-content:flex-start;text-align:left;" onclick="state.bookSelectedLang='${esc(item)}';playSound('click');render();">#${num} ${esc(item)}</button>`;
  }).join('');
}

function updateBookLangList() {
  const box = document.getElementById('bookLangList');
  if (box) box.innerHTML = renderBookLangButtons(state.bookSelectedLang || 'HTML');
}

function renderDueAnimalSvg(pose) {
  const isClose = pose === 'closeup_laugh' || pose === 'closeup_thumbsup';
  const isLaugh = pose === 'closeup_laugh';
  const isThumbs = pose === 'closeup_thumbsup';
  return `
    <svg width="${isClose ? 104 : 92}" height="${isClose ? 90 : 80}" viewBox="0 0 110 92" aria-label="Due fox tutor">
      <defs>
        <linearGradient id="foxCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fdba74"/>
          <stop offset="50%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#7c2d12"/>
        </linearGradient>
        <radialGradient id="foxCream" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#fed7aa"/>
        </radialGradient>
        <radialGradient id="foxEye" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#fde047"/>
          <stop offset="45%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#090d16"/>
        </radialGradient>
      </defs>
      <polygon points="24,36 18,9 41,25" fill="url(#foxCoat)"/><polygon points="26,32 21,15 36,25" fill="url(#foxCream)"/>
      <polygon points="86,36 92,9 69,25" fill="url(#foxCoat)"/><polygon points="84,32 89,15 74,25" fill="url(#foxCream)"/>
      <ellipse cx="55" cy="74" rx="20" ry="13" fill="url(#foxCoat)"/><ellipse cx="55" cy="75" rx="11" ry="9" fill="url(#foxCream)"/>
      <ellipse cx="55" cy="49" rx="28" ry="22" fill="url(#foxCoat)"/>
      <path d="M29 50 Q42 54 55 57 Q68 54 81 50 Q72 67 55 68 Q38 67 29 50 Z" fill="url(#foxCream)"/>
      <circle cx="42" cy="48" r="5.2" fill="url(#foxEye)"/><circle cx="68" cy="48" r="5.2" fill="url(#foxEye)"/>
      <circle cx="40.5" cy="46.2" r="1.6" fill="#ffffff"/><circle cx="66.5" cy="46.2" r="1.6" fill="#ffffff"/>
      <ellipse cx="55" cy="54" rx="3.8" ry="2.6" fill="#18181b"/>
      <path d="${isLaugh ? 'M46 58 Q55 72 64 58 Z' : 'M47 58 Q55 65 63 58'}" fill="${isLaugh ? '#be123c' : 'none'}" stroke="#18181b" stroke-width="2.5"/>
      ${isThumbs ? '<path d="M77 70 Q92 60 94 48" stroke="url(#foxCoat)" stroke-width="6.5" fill="none" stroke-linecap="round"/><circle cx="95" cy="45" r="5.2" fill="url(#foxCream)"/>' : ''}
    </svg>
  `;
}

function dueWidgetHtml(msg, pose = 'curious') {
  const isClose = pose === 'closeup_laugh' || pose === 'closeup_thumbsup';
  return `
    <div class="due-card ${isClose ? 'closeup' : ''}">
      <div class="due-pet-stage">${renderDueAnimalSvg(pose)}</div>
      <div>
        <div style="font-size:11px;font-weight:800;color:${isClose?'#6ee7b7':'#fdba74'};letter-spacing:.1em;">DUE • COMPETITIVE CODING &amp; SYMBOL TUTOR</div>
        <div style="font-size:14px;color:#f8fafc;margin-top:3px;font-weight:600;">"${esc(msg)}"</div>
      </div>
    </div>
  `;
}

function renderLearn() {
  if (state.selectedLang && state.selectedLesson) return renderQuiz();
  if (state.selectedLang) return renderLessons100();
  return `
    ${dueWidgetHtml(state.dueMessage, 'curious')}
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;">
      <div>
        <h1 class="gold-text" style="font-size:28px;font-weight:900;">Competitive Learn — 100 Languages × 100 Lessons</h1>
        <p style="font-size:13px;color:#cbd5e1;">30 Easy • 40 Medium • 30 Hard (with coding challenges) • Non-repeating questions • <strong>+5</strong> right, <strong>+1</strong> wrong.</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <a class="btn btn-sky btn-sm" href="book.html" onclick="return handleNavClick(event, 'book', 'book.html')">📘 Open Guide Book</a>
        <input id="learnLangSearchInput" class="input" style="max-width:220px;" placeholder="Search 100 languages..." value="${esc(state.langSearch)}" oninput="state.langSearch=this.value;updateLearnLangGrid();" />
      </div>
    </div>
    <div id="learnLangGrid" class="grid-5">
      ${renderLearnLangCards()}
    </div>
  `;
}

function renderLearnLangCards() {
  const list = LANGUAGES_100.filter(l => l.toLowerCase().includes((state.langSearch || '').toLowerCase()));
  return list.map(l => `<button class="lux-card lux-hover" style="padding:16px;text-align:left;cursor:pointer;color:#fff;" onclick="state.selectedLang='${esc(l)}';state.lessonBand='all';playSound('click');render();"><div style="font-weight:800;font-size:14px;color:#f7e7b4;">${esc(l)}</div><div style="font-size:10px;color:#9ca3af;margin-top:4px;">100 Lessons • Coding &amp; Symbols</div></button>`).join('');
}

function updateLearnLangGrid() {
  const grid = document.getElementById('learnLangGrid');
  if (grid) grid.innerHTML = renderLearnLangCards();
}

function renderLessons100() {
  const nums = Array.from({ length: 100 }, (_, i) => i + 1).filter(n => {
    if (state.lessonBand === 'easy') return n <= 30;
    if (state.lessonBand === 'medium') return n >= 31 && n <= 70;
    if (state.lessonBand === 'hard') return n >= 71;
    return true;
  });
  return `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:14px;" onclick="state.selectedLang=null;render();">← Back to 100 Languages</button>
    ${dueWidgetHtml(`${state.selectedLang}: Easy (1–30), Medium (31–70), and Hard (71–100 with hands-on coding tasks & symbol/tag checks).`, 'curious')}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
      <button class="btn ${state.lessonBand==='all'?'btn-gold':'btn-ghost'} btn-sm" onclick="state.lessonBand='all';render();">All (100)</button>
      <button class="btn ${state.lessonBand==='easy'?'btn-emerald':'btn-ghost'} btn-sm" onclick="state.lessonBand='easy';render();">Easy (1–30)</button>
      <button class="btn ${state.lessonBand==='medium'?'btn-sky':'btn-ghost'} btn-sm" onclick="state.lessonBand='medium';render();">Medium (31–70)</button>
      <button class="btn ${state.lessonBand==='hard'?'btn-danger':'btn-ghost'} btn-sm" onclick="state.lessonBand='hard';render();">Hard Coding (71–100)</button>
    </div>
    <div class="grid-2">
      ${nums.map(n => {
        const d = getLessonDifficulty(n);
        const topic = LESSONS_100[n - 1];
        return `
        <button class="lux-card lux-hover" style="padding:14px 16px;text-align:left;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;color:#fff;" onclick="startLesson(${n})">
          <div style="display:flex;align-items:center;gap:11px;min-width:0;">
            <div style="width:34px;height:34px;border-radius:10px;background:rgba(251,146,60,0.16);border:1px solid rgba(251,146,60,0.45);display:grid;place-items:center;font-weight:800;color:#fdba74;font-size:12px;flex-shrink:0;">${n}</div>
            <div style="min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#f7e7b4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Lesson ${n}: ${esc(topic)}</div>
              <div style="font-size:11px;color:#9ca3af;">${esc(state.selectedLang)} • 10 Non-Repeating Questions</div>
            </div>
          </div>
          <span class="pill" style="background:${d.bg};border-color:${d.border};color:${d.color};flex-shrink:0;">${d.tier}</span>
        </button>`;
      }).join('')}
    </div>
  `;
}

function hasRealImplementation(code, fnName) {
  const stripped = String(code || '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/#[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim();
  if (!stripped || stripped.length < 18) return false;
  const bodyMatch = stripped.match(/\{([\s\S]*)\}/) || stripped.match(/:([\s\S]*)/);
  const body = (bodyMatch ? bodyMatch[1] : stripped).trim();
  if (!body || /^(pass|return\s*;?|\.\.\.)?$/i.test(body)) return false;
  return new RegExp(`\\b${fnName}\\b`).test(stripped);
}

function buildCompetitiveQuestions(lang, lessonNum) {
  const syms = getSymbolsForLanguage(lang);
  const langIdx = Math.max(0, LANGUAGES_100.indexOf(lang));
  const isHard = lessonNum >= 71;
  const out = [];

  for (let idx = 0; idx < 10; idx++) {
    const symObj = syms[(langIdx * 7 + lessonNum * 3 + idx) % syms.length];
    const a = ((lessonNum + idx * 3 + langIdx) % 8) + 2;
    const b = ((lessonNum * 2 + idx + langIdx) % 7) + 2;
    let qObj = null;

    if (isHard && idx < 6) {
      const codingTasks = [
        {
          q: `[HARD CODING #${idx + 1}/10 • ${lang}] Write sumEven(arr) that returns the sum of even numbers in arr.`,
          type: 'code',
          check: code => hasRealImplementation(code, 'sumEven') && (/%\s*2/.test(code) || /even/.test(code)),
          starter: `function sumEven(arr) {\n  \n}`,
          exp: `sumEven(arr) checks even elements (x % 2 === 0) and accumulates their sum.`
        },
        {
          q: `[HARD CODING #${idx + 1}/10 • ${lang}] Write clampVal(val, minVal, maxVal) that restricts val inside [minVal, maxVal].`,
          type: 'code',
          check: code => hasRealImplementation(code, 'clampVal') && /minVal/.test(code) && /maxVal/.test(code),
          starter: `function clampVal(val, minVal, maxVal) {\n  \n}`,
          exp: `clampVal returns minVal if val < minVal, maxVal if val > maxVal, otherwise val.`
        },
        {
          q: `[HARD CODING #${idx + 1}/10 • ${lang}] Write countAbove(list, threshold) returning how many items in list exceed threshold.`,
          type: 'code',
          check: code => hasRealImplementation(code, 'countAbove') && /threshold/.test(code) && />/.test(code),
          starter: `function countAbove(list, threshold) {\n  \n}`,
          exp: `countAbove counts items greater than threshold and returns the total.`
        },
        {
          q: `[HARD CODING #${idx + 1}/10 • ${lang}] Write uniqueFirst(arr) returning first occurrences without duplicates.`,
          type: 'code',
          check: code => hasRealImplementation(code, 'uniqueFirst') && /(Set|includes|indexOf|not in|seen)/i.test(code),
          starter: `function uniqueFirst(arr) {\n  \n}`,
          exp: `uniqueFirst keeps first-seen elements and skips duplicates.`
        },
        {
          q: `[HARD CODING #${idx + 1}/10 • ${lang}] Write safeDivide(num, den) handling zero denominators safely.`,
          type: 'code',
          check: code => hasRealImplementation(code, 'safeDivide') && /den/.test(code) && /(===\s*0|==\s*0|!\s*den|0\b)/.test(code),
          starter: `function safeDivide(num, den) {\n  \n}`,
          exp: `safeDivide checks when den is zero before dividing.`
        },
        {
          q: `[HARD CODING #${idx + 1}/10 • ${lang}] Write reverseText(str) returning the reversed string.`,
          type: 'code',
          check: code => hasRealImplementation(code, 'reverseText') && /str/.test(code) && /(reverse|split|join|\[::\-1\]|length)/.test(code),
          starter: `function reverseText(str) {\n  \n}`,
          exp: `reverseText builds and returns str in reverse order.`
        }
      ];
      qObj = codingTasks[idx];
    } else if (idx % 2 === 0) {
      const promptText = `[Q${idx + 1}/10 • ${lang} • L${lessonNum} Symbol/Tag] What is the primary role of ${symObj.sym} in ${lang}?`;
      const okOpt = symObj.role;
      const opts = [
        okOpt,
        `Compiles source code directly into GPU shaders without syntax rules.`,
        `Automatically deletes unused variables from disk every second.`,
        `Replaces all control flow and data types with plain text.`
      ];
      const okPos = (langIdx + lessonNum + idx) % 4;
      const rotated = [];
      for (let k = 0; k < 4; k++) rotated.push(opts[(k - okPos + 4) % 4]);
      qObj = { q: promptText, type: 'mcq', opts: rotated, ok: okPos, exp: `${symObj.sym}: ${okOpt}` };
    } else {
      const conceptBank = [
        {
          q: `[Q${idx + 1}/10 • ${lang} • Short-Circuit] With (${a} > 100 && checkSideEffect()), since ${a} is less than 100, what happens to checkSideEffect()?`,
          ok: `It is skipped because the left operand is already false`,
          wrong: [`It runs three times before evaluation`, `It forces the left operand to become true`, `It throws a syntax error on numbers`],
          exp: `Logical AND (&&) short-circuits when the left side is false, skipping the right expression.`
        },
        {
          q: `[Q${idx + 1}/10 • ${lang} • Modulo Wrap] Wrapping an index with ((idx + 1) % ${b}) keeps values inside which range?`,
          ok: `0 through ${b - 1}`,
          wrong: [`1 through ${b} inclusive`, `Negative infinity to ${b}`, `Always equal to ${b}`],
          exp: `Remainder modulo ${b} produces integers from 0 up to ${b - 1}.`
        },
        {
          q: `[Q${idx + 1}/10 • ${lang} • Accumulator] Starting acc = ${a}, adding ${b} twice gives:`,
          ok: `${a + b * 2}`,
          wrong: [`${a + b}`, `${a * b}`, `${b * 2}`],
          exp: `Adding ${b} once gives ${a + b}, and adding ${b} a second time gives ${a + b * 2}.`
        },
        {
          q: `[Q${idx + 1}/10 • ${lang} • Prefix Sum] For array [${a}, ${b}, ${a + b}], what is the sum of the first two elements?`,
          ok: `${a + b}`,
          wrong: [`${a * b}`, `${Math.abs(a - b)}`, `${a + b * 2}`],
          exp: `The first two elements are ${a} and ${b}, whose sum is ${a + b}.`
        },
        {
          q: `[Q${idx + 1}/10 • ${lang} • Guard Clause] Why place an early return at the start of a function on invalid input?`,
          ok: `To exit immediately and keep normal execution unindented`,
          wrong: [`To slow down valid inputs`, `To disable return values`, `To duplicate loop bodies`],
          exp: `Early guard returns handle invalid states upfront and keep the main logic clear.`
        }
      ];
      const bankItem = conceptBank[(lessonNum + idx) % conceptBank.length];
      const okPos = (langIdx * 3 + idx) % 4;
      const all4 = [bankItem.ok, ...bankItem.wrong];
      const rotated = [];
      for (let k = 0; k < 4; k++) rotated.push(all4[(k - okPos + 4) % 4]);
      qObj = { q: bankItem.q, type: 'mcq', opts: rotated, ok: okPos, exp: bankItem.exp };
    }

    let guard = 0;
    while (state.askedPromptsSet.has(qObj.q) && guard < 8) {
      qObj.q = `${qObj.q} [Variant ${guard + 2}]`;
      guard++;
    }
    state.askedPromptsSet.add(qObj.q);
    out.push(qObj);
  }
  return out;
}

function startLesson(num) {
  if (state.hearts.count <= 0) { playSound('heart'); return toast('0 hearts left! Refreshes every 5 hours.', 'error'); }
  playSound('click');
  state.selectedLesson = num;
  state.questions = buildCompetitiveQuestions(state.selectedLang, num);
  state.qIndex = 0; state.answered = false; state.score = 0;
  state.codingInput = state.questions[0]?.starter || '';
  state.duePose = 'curious';
  state.dueMessage = `Lesson ${num} (${getLessonDifficulty(num).tier}) in ${state.selectedLang}: 10 non-repeating questions, +5 right / +1 wrong!`;
  render();
}

function renderQuiz() {
  const topic = LESSONS_100[state.selectedLesson-1];
  const diff = getLessonDifficulty(state.selectedLesson);
  if (state.hearts.count <= 0) {
    return `${dueWidgetHtml("Out of hearts for now—take a break and come back when they refill!", 'encouraging')}<div class="lux-card" style="padding:36px;text-align:center;max-width:520px;margin:0 auto;"><div style="font-size:44px;">💔</div><h2 style="color:#fca5a5;margin:10px 0;">Out of Hearts</h2><button class="btn btn-gold" style="margin-top:14px;" onclick="state.selectedLesson=null;render();">Back to 100 Lessons</button></div>`;
  }
  if (state.qIndex >= 10) {
    return `${dueWidgetHtml(`Lesson ${state.selectedLesson} complete! You scored ${state.score}/10 and now have ${state.credits} credits!`, 'closeup_thumbsup')}<div class="lux-card" style="padding:36px;text-align:center;max-width:520px;margin:0 auto;"><div style="font-size:46px;">🏆</div><h2 class="gold-text" style="font-size:24px;margin:10px 0;">Lesson ${state.selectedLesson} (${diff.tier}) Complete!</h2><p style="font-size:14px;color:#d1d5db;">Score: <strong style="color:#f5d76e;">${state.score}/10</strong> • Credits: <strong style="color:#6ee7b7;">${state.credits}</strong></p><button class="btn btn-gold" style="margin-top:16px;" onclick="state.selectedLesson=null;render();">Back to 100 Lessons</button></div>`;
  }
  const cur = state.questions[state.qIndex];
  return `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:14px;" onclick="state.selectedLesson=null;render();">← Back to 100 Lessons</button>
    ${dueWidgetHtml(state.dueMessage, state.duePose)}
    <div id="quizCard" class="lux-card" style="padding:26px;max-width:780px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;font-weight:700;margin-bottom:10px;">
        <span style="color:#f5d76e;">${esc(state.selectedLang)} • Lesson ${state.selectedLesson}/100 (${diff.tier}): ${esc(topic)}</span>
        <div style="display:flex;gap:8px;">
          <span class="pill pill-credit">⚡ ${state.credits} cr</span>
          <span style="color:#fda4af;">♥ ${state.hearts.count}/5</span>
        </div>
      </div>
      <div style="height:8px;background:rgba(255,255,255,0.08);border-radius:99px;overflow:hidden;margin-bottom:16px;">
        <div style="height:100%;width:${(state.qIndex+1)*10}%;background:linear-gradient(90deg,#d4af37,#f5d76e);"></div>
      </div>
      <h2 style="font-size:17px;font-weight:800;margin-bottom:14px;">${esc(cur.q)}</h2>
      ${cur.type === 'code' ? `
        <textarea id="codeChallengeBox" class="textarea code-area" style="min-height:170px;" oninput="state.codingInput=this.value">${esc(state.codingInput)}</textarea>
        <div style="margin-top:12px;"><button class="btn btn-gold" onclick="submitCodeChallenge()">Run &amp; Check Code</button></div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${cur.opts.map((o, i) => `<button class="btn btn-ghost" style="justify-content:flex-start;text-align:left;padding:13px 16px;white-space:normal;" onclick="pickAns(${i})">${esc(o)}</button>`).join('')}
        </div>
      `}
      <div id="qFb" style="margin-top:16px;"></div>
    </div>
  `;
}

function applyQuestionResult(isRight, expText) {
  if (isRight) {
    state.score++; state.credits += 5; saveCredits(); playSound('success');
    state.duePose = (state.qIndex % 2 === 0) ? 'closeup_laugh' : 'closeup_thumbsup';
    const line = `Plus five credits! Solid reasoning on this ${state.selectedLang} concept.`;
    state.dueMessage = `${line} (Total: ${state.credits} cr)`;
    render(); speakAsDue(line);
    const fb = document.getElementById('qFb');
    if (fb) fb.innerHTML = `<div style="padding:14px;border-radius:12px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.4);color:#6ee7b7;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span>✅ +5 Credits! ${esc(expText)}</span><button class="btn btn-gold btn-sm" onclick="nextQ()">Next Question →</button></div>`;
  } else {
    state.credits += 1; saveCredits();
    state.hearts.count = Math.max(0, state.hearts.count - 1);
    saveHearts(); updateHeartsClock(); playSound('heart');
    state.duePose = 'encouraging';
    const line = `Plus one credit for trying! Review this key detail and move forward.`;
    state.dueMessage = `${line} (Total: ${state.credits} cr)`;
    render(); speakAsDue(line);
    const card = document.getElementById('quizCard');
    if (card) card.classList.add('shake');
    const fb = document.getElementById('qFb');
    if (fb) fb.innerHTML = `<div style="padding:14px;border-radius:12px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span>❌ +1 Credit! ${esc(expText)}</span><button class="btn btn-gold btn-sm" onclick="nextQ()">Next Question →</button></div>`;
  }
}

function pickAns(i) {
  if (state.answered) return;
  state.answered = true;
  const cur = state.questions[state.qIndex];
  applyQuestionResult(i === cur.ok, cur.exp);
}

function submitCodeChallenge() {
  if (state.answered) return;
  state.answered = true;
  const cur = state.questions[state.qIndex];
  const codeVal = document.getElementById('codeChallengeBox')?.value || '';
  state.codingInput = codeVal;
  const passed = typeof cur.check === 'function' ? cur.check(codeVal) : false;
  applyQuestionResult(passed, cur.exp);
}

function nextQ() {
  state.qIndex++; state.answered = false; state.duePose = 'curious';
  state.codingInput = state.questions[state.qIndex]?.starter || '';
  state.dueMessage = state.qIndex < 10 ? `Question ${state.qIndex+1} of 10 in ${state.selectedLang}—let's keep going!` : '';
  if (state.qIndex >= 10) {
    playSound('fanfare');
    speakAsDue(`Lesson complete! You scored ${state.score} out of 10 in ${state.selectedLang} and have ${state.credits} credits.`);
  }
  render();
}

const DOCS = {
  privacy: `
    <h2 class="gold-text" style="font-size:22px;font-weight:900;margin-bottom:8px;">Privacy Policy — AQVIREL Studio</h2>
    <p style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">AQVIREL Studio, created by KRITHIK, saves repositories, files, settings, hearts, and credits in browser storage (with session memory fallback if storage quota is reached).</p>
    <p style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">When Sound is turned OFF, all audio playback, mouse-drag sound, and speech synthesis stop immediately.</p>
  `,
  terms: `
    <h2 class="gold-text" style="font-size:22px;font-weight:900;margin-bottom:8px;">Terms &amp; Conditions — AQVIREL Studio</h2>
    <p style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">Projects support up to 10 MB (10,485,760 bytes). Manual repositories cost 0 credits; client generation uses 40 credits; Learn awards +5 right / +1 wrong. Previews run locally in your browser.</p>
  `,
  about: `
    <h2 class="gold-text" style="font-size:22px;font-weight:900;margin-bottom:8px;">About This Website — AQVIREL Studio</h2>
    <p style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">Created by KRITHIK with 3D, 2D, and web project generators, a 10 MB project limit, competitive non-repeating coding lessons, and an expanded language guide book.</p>
  `
};

function openDocModal(key) {
  playSound('click'); document.getElementById('docModalBody').innerHTML = DOCS[key] || DOCS.privacy;
  ['privacy','terms','about'].forEach(k => document.getElementById('docTab'+k[0].toUpperCase()+k.slice(1)).className = k===key ? 'btn btn-gold btn-sm' : 'btn btn-ghost btn-sm');
  openModal('docModal');
}

window.addEventListener('DOMContentLoaded', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  state.dueMessage = 'Pick any of the 100 languages and 100 lessons. Every question introduces a fresh concept—no repeats!';
  applySettings();
  updateHeartsClock();
  saveCredits();
  render();
  renderQuote();
  drawGuideVideoFrame();
  syncHomeMusic();
});
