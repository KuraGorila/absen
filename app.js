/* ========================================================================
   Jadwal Cuci — Report Generator PWA
   Semua data disimpan di localStorage (per perangkat).
   ======================================================================== */

const STORAGE_KEY = 'jadwalCuciData_v1';
const DAY_NAMES = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];

const FIELD_SCHEMA = [
  { key:'cuci',      label:'Cuci' },
  { key:'rmesin',    label:'R.mesin', subKey:'pel', subLabel:'Pel' },
  { key:'kanan',     label:'Kanan' },
  { key:'kiri',      label:'Kiri' },
  { key:'belakang',  label:'Belakang' },
  { key:'mesin',     label:'Mesin', subKey:'silikon', subLabel:'Silikon' },
  { key:'cek',       label:'Cek (++)' },
  { key:'kertas',    label:'Kertas' },
  { key:'bagCeklis', label:'Bag ceklis kertas' },
  { key:'nyatet',    label:'Nyatet' },
  { key:'tangga',    label:'Tangga', subKey:'shampo', subLabel:'Shampo' },
];

function emptyDay(){
  return {
    libur:'', cuci:'', rmesin:'', pel:'', kanan:'', kiri:'', belakang:'',
    mesin:'', silikon:'', cek:'', kertas:'', bagCeklis:'', nyatet:'',
    tangga:'', shampo:'', siangText:'', nyapu:'', piket:'', vaccumSilikon:'',
    bonus:'', tugas:''
  };
}

function defaultData(){
  return {
    judul:'JADWAL CUCI',
    company1:'AUTO PLUS',
    company2:'CARWASH',
    startDate:'',
    diperhatikan:'Kerjakan tugas-tugasnya dengan baik.\nYang bagian silikon pas pulang selalu cuci.\nYang bagian nyatet tulisannya yang bagus.\nGanti jadwal wajib ijin dulu.',
    catatan:'Kalau ada yang tidak jelas bisa tanya di WA.',
    keterangan:'R.mesin = Ruang Mesin\nPel = Ngepel\nSilikon = Bagian Silikon\nShampo = Shampo Mobil\nNyatet = Nyatet\nNyapu = Nyapu Area\nPiket = Piket Kebersihan\nVaccum+silikon = Vacuum & Silikon',
    days: Array.from({length:7}, emptyDay)
  };
}

let state = loadData();
let activeDayIndex = 0;

function loadData(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return { ...defaultData(), ...JSON.parse(raw) };
  }catch(e){ console.error('Load error', e); }
  return defaultData();
}

function saveData(){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }catch(e){ console.error('Save error', e); showToast('Gagal menyimpan data'); }
}

function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2000);
}

/* ---------------- Date helpers ---------------- */
function formatDateLabel(dateStr, offsetDays){
  if(!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + offsetDays);
  const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  return `${d.getDate()} ${bulan[d.getMonth()]}`;
}
function formatRangeLabel(dateStr){
  if(!dateStr) return '';
  const start = new Date(dateStr + 'T00:00:00');
  const end = new Date(start); end.setDate(end.getDate()+6);
  const bulan = ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
  if(start.getMonth() === end.getMonth()){
    return `${start.getDate()}–${end.getDate()} ${bulan[start.getMonth()]} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${bulan[start.getMonth()]} – ${end.getDate()} ${bulan[end.getMonth()]} ${end.getFullYear()}`;
}

/* ---------------- Rendering: settings inputs ---------------- */
function bindSettingsInputs(){
  document.getElementById('settingJudul').value = state.judul;
  document.getElementById('settingCompany1').value = state.company1;
  document.getElementById('settingCompany2').value = state.company2;
  document.getElementById('settingStartDate').value = state.startDate;
  document.getElementById('settingDiperhatikan').value = state.diperhatikan;
  document.getElementById('settingCatatan').value = state.catatan;
  document.getElementById('settingKeterangan').value = state.keterangan;

  const bind = (id, key) => {
    document.getElementById(id).addEventListener('input', e=>{
      state[key] = e.target.value; saveData();
    });
  };
  bind('settingJudul','judul');
  bind('settingCompany1','company1');
  bind('settingCompany2','company2');
  bind('settingStartDate','startDate');
  bind('settingDiperhatikan','diperhatikan');
  bind('settingCatatan','catatan');
  bind('settingKeterangan','keterangan');
}

/* ---------------- Rendering: day tabs + form ---------------- */
function renderDayTabs(){
  const wrap = document.getElementById('dayTabs');
  wrap.innerHTML = '';
  DAY_NAMES.forEach((name, i)=>{
    const btn = document.createElement('button');
    btn.className = 'day-tab-btn' + (i===activeDayIndex ? ' active' : '');
    const dateLabel = formatDateLabel(state.startDate, i);
    btn.textContent = dateLabel ? `${name}, ${dateLabel}` : name;
    btn.addEventListener('click', ()=>{ activeDayIndex = i; renderDayTabs(); renderDayForm(); });
    wrap.appendChild(btn);
  });
}

function makeField(labelText, value, onChange){
  const label = document.createElement('label');
  label.textContent = labelText;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value || '';
  input.addEventListener('input', e=>onChange(e.target.value));
  label.appendChild(input);
  return label;
}

function renderDayForm(){
  const container = document.getElementById('dayFormContainer');
  container.innerHTML = '';
  const day = state.days[activeDayIndex];

  // Libur
  const b1 = document.createElement('div'); b1.className = 'field-block';
  b1.appendChild(makeField('Libur (nama-nama yang libur hari ini)', day.libur, v=>{ day.libur=v; saveData(); }));
  container.appendChild(b1);

  // Main schema fields
  const b2 = document.createElement('div'); b2.className = 'field-block';
  const h2 = document.createElement('h4'); h2.textContent = 'Tugas Pagi'; b2.appendChild(h2);
  FIELD_SCHEMA.forEach(f=>{
    const row = document.createElement('div'); row.className='field-row';
    row.appendChild(makeField(f.label, day[f.key], v=>{ day[f.key]=v; saveData(); }));
    if(f.subKey){
      row.appendChild(makeField(f.subLabel, day[f.subKey], v=>{ day[f.subKey]=v; saveData(); }));
    }
    b2.appendChild(row);
  });
  container.appendChild(b2);

  // Siang section
  const b3 = document.createElement('div'); b3.className = 'field-block';
  const h3 = document.createElement('h4'); h3.textContent = 'SIANG'; b3.appendChild(h3);
  b3.appendChild(makeField('Keterangan Siang (mis. "SEMUA MASUK PAGI" atau nama-nama + jam)', day.siangText, v=>{ day.siangText=v; saveData(); }));
  const rowNyapu = document.createElement('div'); rowNyapu.className='field-row';
  rowNyapu.appendChild(makeField('Nyapu', day.nyapu, v=>{ day.nyapu=v; saveData(); }));
  rowNyapu.appendChild(makeField('Piket', day.piket, v=>{ day.piket=v; saveData(); }));
  b3.appendChild(rowNyapu);
  b3.appendChild(makeField('Vaccum+silikon (+Nyiram)', day.vaccumSilikon, v=>{ day.vaccumSilikon=v; saveData(); }));
  b3.appendChild(makeField('Bonus (opsional, mis. akhir pekan)', day.bonus, v=>{ day.bonus=v; saveData(); }));
  container.appendChild(b3);

  // Tugas
  const b4 = document.createElement('div'); b4.className = 'field-block';
  const h4 = document.createElement('h4'); h4.textContent = 'Tugas Tambahan'; b4.appendChild(h4);
  b4.appendChild(makeField('Tugas (deskripsi bebas)', day.tugas, v=>{ day.tugas=v; saveData(); }));
  container.appendChild(b4);
}

/* ---------------- Report rendering ---------------- */
function buildReportHTML(){
  const root = document.getElementById('reportRoot');
  root.innerHTML = '';

  const header = document.createElement('div'); header.className='report-header';
  header.innerHTML = `
    <div>
      <p class="report-title">${escapeHtml(state.judul || 'JADWAL CUCI')}</p>
      <p class="report-subtitle">${escapeHtml(formatRangeLabel(state.startDate))}</p>
    </div>
    <div class="report-company">
      <div class="c1">${escapeHtml(state.company1 || '')}</div>
      <div class="c2">${escapeHtml(state.company2 || '')}</div>
    </div>`;
  root.appendChild(header);

  const grid = document.createElement('div'); grid.className='report-grid';

  state.days.forEach((day, i)=>{
    grid.appendChild(buildDayCard(day, DAY_NAMES[i], formatDateLabel(state.startDate, i)));
  });
  grid.appendChild(buildInfoCard());

  root.appendChild(grid);
}

function buildDayCard(day, dayName, dateLabel){
  const card = document.createElement('div'); card.className='day-card';

  const head = document.createElement('div'); head.className='day-head';
  head.innerHTML = `<span class="dname">${escapeHtml(dayName)}${dateLabel ? ', '+escapeHtml(dateLabel) : ''}</span>
    <span class="dlibur">${day.libur ? 'Libur: '+escapeHtml(day.libur) : ''}</span>`;
  card.appendChild(head);

  const table = document.createElement('table'); table.className='day-table';
  FIELD_SCHEMA.forEach(f=>{
    const tr = document.createElement('tr');
    if(f.subKey){
      tr.innerHTML = `<td class="label">${f.label}</td><td class="val">${escapeHtml(day[f.key])}</td>
        <td class="sub">${f.subLabel} <b>${escapeHtml(day[f.subKey])}</b></td>`;
    } else {
      tr.innerHTML = `<td class="label">${f.label}</td><td class="val" colspan="2">${escapeHtml(day[f.key])}</td>`;
    }
    table.appendChild(tr);
  });
  card.appendChild(table);

  const siang = document.createElement('div'); siang.className='siang-box';
  siang.innerHTML = `
    <div class="siang-row"><span class="lbl">SIANG</span><span class="val">${escapeHtml(day.siangText)}</span></div>
    <div class="siang-row"><span class="lbl">Nyapu</span><span class="val">${escapeHtml(day.nyapu)}${day.piket ? ' &nbsp;Piket <b>'+escapeHtml(day.piket)+'</b>' : ''}</span></div>
    <div class="siang-row"><span class="lbl">Vaccum+silikon</span><span class="val">${escapeHtml(day.vaccumSilikon)}</span></div>
    ${day.bonus ? `<div class="bonus-text">${escapeHtml(day.bonus)}</div>` : ''}
  `;
  card.appendChild(siang);

  if(day.tugas){
    const tugas = document.createElement('div'); tugas.className='tugas-text';
    tugas.innerHTML = `<b>Tugas:</b> ${escapeHtml(day.tugas)}`;
    card.appendChild(tugas);
  }

  return card;
}

function buildInfoCard(){
  const card = document.createElement('div'); card.className='info-card';
  const points = state.diperhatikan.split('\n').map(s=>s.trim()).filter(Boolean);
  const ol = points.map(p=>`<li>${escapeHtml(p)}</li>`).join('');
  const ket = state.keterangan.split('\n').map(s=>s.trim()).filter(Boolean).map(line=>{
    const idx = line.indexOf('=');
    if(idx === -1) return `<li>${escapeHtml(line)}</li>`;
    const k = line.slice(0,idx).trim(), v = line.slice(idx+1).trim();
    return `<li><b>${escapeHtml(k)}</b> = ${escapeHtml(v)}</li>`;
  }).join('');

  card.innerHTML = `
    <h3>DIPERHATIKAN</h3>
    <ol>${ol}</ol>
    ${state.catatan ? `<p class="note">${escapeHtml(state.catatan)}</p>` : ''}
    <h4>KETERANGAN</h4>
    <ul class="keterangan">${ket}</ul>
  `;
  return card;
}

function escapeHtml(str){
  if(str === undefined || str === null) return '';
  return String(str)
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;');
}

/* ---------------- View switching ---------------- */
function setView(view){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-'+view).classList.add('active');
  document.querySelectorAll('.tab-btn').forEach(b=>{
    b.classList.toggle('active', b.dataset.view === view);
  });
}

/* ---------------- PDF export ---------------- */
async function downloadPdf(){
  const el = document.getElementById('reportRoot');
  showToast('Membuat PDF…');
  try{
    const canvas = await html2canvas(el, { scale: 2, backgroundColor:'#ffffff', useCORS:true });
    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation:'landscape', unit:'pt', format:'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const ratio = Math.min(pageW / canvas.width, pageH / canvas.height);
    const w = canvas.width * ratio, h = canvas.height * ratio;
    const x = (pageW - w) / 2, y = (pageH - h) / 2;
    pdf.addImage(imgData, 'PNG', x, y, w, h);
    const filename = `Jadwal-Cuci-${state.startDate || 'report'}.pdf`;
    pdf.save(filename);
    showToast('PDF berhasil dibuat!');
  }catch(e){
    console.error(e);
    showToast('Gagal membuat PDF. Coba lagi.');
  }
}

/* ---------------- Init ---------------- */
function init(){
  bindSettingsInputs();
  renderDayTabs();
  renderDayForm();

  document.getElementById('settingStartDate').addEventListener('input', ()=>{
    renderDayTabs();
  });

  document.querySelectorAll('.tab-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>setView(btn.dataset.view));
  });

  document.getElementById('btnGenerate').addEventListener('click', ()=>{
    buildReportHTML();
    setView('preview');
  });
  document.getElementById('btnBackToInput').addEventListener('click', ()=>setView('input'));
  document.getElementById('btnDownloadPdf').addEventListener('click', downloadPdf);

  document.getElementById('btnReset').addEventListener('click', ()=>{
    if(confirm('Yakin ingin menghapus semua data dan mulai dari awal?')){
      localStorage.removeItem(STORAGE_KEY);
      state = defaultData();
      bindSettingsInputs();
      renderDayTabs();
      renderDayForm();
      showToast('Data direset');
    }
  });

  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('service-worker.js').catch(e=>console.warn('SW register failed', e));
  }
}

document.addEventListener('DOMContentLoaded', init);
