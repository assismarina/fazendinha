/* Fazendinha - telas do aplicativo. O servidor é o Codigo.gs, na Planilha Google. */
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const app = $('#app'), caixa = $('#caixa');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TRACOS = {
  som: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', sim: '<path d="M4 13l5 5L20 6"/>', nao: '<path d="M6 6l12 12M18 6L6 18"/>',
  volta: '<path d="M20 12H4M11 5l-7 7 7 7"/>', vai: '<path d="M4 12h16M13 5l7 7-7 7"/>', esq: '<path d="M15 5l-7 7 7 7"/>', dir: '<path d="M9 5l7 7-7 7"/>',
  mic: '<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/>', para: '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
  foto: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', desfaz: '<path d="M9 5L4 10l5 5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>',
  dia: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8.5 15.5l2.5 2 4.5-4"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  gente: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>', envia: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', toca: '<path d="M7 4l13 8-13 8z"/>', lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TRACOS[n]}</svg>`;
const fig = n => `<svg class="fig" viewBox="0 0 32 32" aria-hidden="true">${FIGURAS[n] || FIGURAS.estrela}</svg>`;
const img = t => `<div class="img">${t.foto ? `<img data-arq="${esc(t.foto)}" alt="">` : fig(t.figura)}${t.selo ? `<b class="selo">${esc(t.selo)}</b>` : ''}</div>`;
const espera = ms => new Promise(r => setTimeout(r, ms));
const dois = n => String(n).padStart(2, '0');
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'], CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const utc = s => new Date(s + 'T12:00:00Z'), soma = (s, n) => new Date(+utc(s) + n * 864e5).toISOString().slice(0, 10);
const nomeDia = s => DIAS[utc(s).getUTCDay()], br = s => s.slice(8) + '/' + s.slice(5, 7);
const novoEnvio = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const dizer = (m, ms = 3500) => { const a = $('#aviso'); a.textContent = m; a.hidden = false; clearTimeout(dizer.t); dizer.t = setTimeout(() => a.hidden = true, ms); };

/* ---------- guardar no aparelho (funciona sem internet) ---------- */
const memoria = new Map();
let bancoP;
const banco = () => bancoP ||= new Promise(ok => {
  if (window.DEMO) return ok(null);
  try { const r = indexedDB.open('fazendinha', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); }
});
async function kv(chave, valor) {
  const b = await banco();
  if (!b) { if (valor !== undefined) memoria.set(chave, valor); return memoria.get(chave); }
  return new Promise((ok, erro) => {
    const s = b.transaction('kv', valor === undefined ? 'readonly' : 'readwrite').objectStore('kv');
    const r = valor === undefined ? s.get(chave) : s.put(valor, chave);
    r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
  });
}

/* ---------- servidor ---------- */
const url = new URLSearchParams(location.search);
let acesso = { s: url.get('s'), p: url.get('p') };
try { if (acesso.s && acesso.p) localStorage.acesso = JSON.stringify(acesso); else acesso = JSON.parse(localStorage.acesso || '{}'); } catch { /* sem armazenamento */ }

async function servidor(acao, dados) {
  if (window.DEMO) return DEMO.chamar(acao, dados);
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 60000);
  let r;
  try {
    const resp = await fetch(`https://script.google.com/macros/s/${encodeURIComponent(acesso.s)}/exec`, { method: 'POST', body: JSON.stringify({ chave: acesso.p, acao, dados }), signal: ctl.signal });
    r = await resp.json();
  } catch { const e = new Error('Sem internet. Tente de novo.'); e.rede = true; throw e; } finally { clearTimeout(t); }
  if (!r.ok) throw new Error(r.erro);
  return r.resultado;
}

const arquivos = new Map();
const pegaArquivo = id => {
  if (!arquivos.has(id)) arquivos.set(id, (async () => {
    const g = await kv('arq:' + id).catch(() => null);
    if (g) return g;
    const d = await servidor('arquivo', { id });
    if (eu?.papel !== 'adm') kv('arq:' + id, d).catch(() => {});
    return d;
  })().catch(e => { arquivos.delete(id); throw e; }));
  return arquivos.get(id);
};
const carregaFotos = (e = document) => $$('img[data-arq]:not([src])', e).forEach(i => pegaArquivo(i.dataset.arq).then(d => i.src = d, () => {}));

/* fila: o que o prestador marca fica guardado e vai para o servidor quando houver internet */
let fila = [], enviando = false;
let mandados = {}; // envio -> arquivos já guardados no servidor
async function mandar(acao, dados) {
  const envio = novoEnvio();
  fila.push({ acao, dados: { ...dados, envio } });
  try { await kv('fila', fila); } catch { dizer('O celular está sem espaço.'); }
  despacha();
  return envio;
}
/* Apagar foto ou áudio: se ainda não saiu do celular, tira da fila; se já saiu, pede ao servidor */
function apagaEnvio(envio, tipo) {
  const i = fila.findIndex(f => f.dados.envio === envio);
  if (i > 0 || (i === 0 && !enviando)) {
    delete fila[i].dados[tipo];
    if (fila[i].acao === 'avisar') fila.splice(i, 1);
    kv('fila', fila).catch(() => {}); nuvem();
  } else mandar('apagarAnexo', { alvo: envio, tipo });
}
async function despacha() {
  if (enviando) return;
  enviando = true; nuvem();
  try {
    while (fila.length) {
      const { acao, dados } = fila[0];
      try {
        if (acao === 'apagarAnexo') { const id = mandados[dados.alvo]?.[dados.tipo]; if (id) await servidor(acao, { id }); }
        else { const r = await servidor(acao, dados); if (r && (r.foto || r.audio)) { mandados[dados.envio] = r; kv('mandados', mandados).catch(() => {}); } }
      }
      catch (e) { if (e.rede) break; dizer('Não consegui mandar: ' + e.message); }
      fila.shift(); await kv('fila', fila).catch(() => {});
    }
  } finally { enviando = false; nuvem(); }
}
const nuvem = () => { const n = $('#nuvem'); if (n) n.innerHTML = fila.length ? (enviando ? 'Mandando…' : `${fila.length} guardado${fila.length > 1 ? 's' : ''} no celular. Vai sozinho quando tiver internet.`) : `${ic('sim')} Tudo enviado`; };
setInterval(() => fila.length && despacha(), 20000);
addEventListener('online', despacha);

/* ---------- voz ---------- */
let tocando;
function cala() { try { speechSynthesis.cancel(); } catch { /* sem voz */ } if (tocando) { tocando.pause(); tocando = null; } }
function fala(texto) {
  cala();
  if (!window.speechSynthesis || !texto) return;
  const f = new SpeechSynthesisUtterance(texto), v = speechSynthesis.getVoices();
  f.lang = 'pt-BR'; f.rate = .92;
  f.voice = v.find(x => /pt[-_]BR/i.test(x.lang)) || v.find(x => /^pt/i.test(x.lang)) || null;
  speechSynthesis.speak(f);
}
async function toca(id) { cala(); const a = tocando = new Audio(await pegaArquivo(id)); await a.play(); }
const falaTarefa = t => t.audio ? toca(t.audio).catch(() => fala(t.nome + '. ' + t.detalhe)) : fala(t.nome + '. ' + t.detalhe);

/* ---------- foto e áudio ---------- */
function escolheFoto(naHora) {
  return new Promise(ok => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (naHora) i.capture = 'environment';
    i.onchange = async () => { try { ok(i.files[0] ? await encolhe(i.files[0]) : null); } catch { dizer('Não consegui abrir essa foto.'); ok(null); } };
    i.oncancel = () => ok(null); i.style.display = 'none'; document.body.append(i); i.click(); setTimeout(() => i.remove(), 120000);
  });
}
async function encolhe(arq) {
  const u = URL.createObjectURL(arq), m = new Image(); m.src = u; await m.decode();
  const k = Math.min(1, 1100 / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement('canvas');
  c.width = m.naturalWidth * k; c.height = m.naturalHeight * k; c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  return c.toDataURL('image/jpeg', .72);
}
const lerBlob = b => new Promise((ok, e) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = e; f.readAsDataURL(b); });
/* WAV leve: toca em qualquer celular, Android ou iPhone */
async function paraWav(blob) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), b = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close();
    const tx = 12000, off = new OfflineAudioContext(1, Math.max(1, Math.ceil(b.duration * tx)), tx), f = off.createBufferSource();
    f.buffer = b; f.connect(off.destination); f.start();
    const s = (await off.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + s.length * 2));
    const w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + s.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, tx, true); v.setUint32(28, tx * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, s.length * 2, true);
    s.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    return await lerBlob(new Blob([v], { type: 'audio/wav' }));
  } catch { return lerBlob(blob); }
}
/* Botão de gravar: um toque começa, outro toque termina */
let gravador = null;
function botaoGravar(b, rotulo, pronto) {
  const cara = (i, t) => b.innerHTML = ic(i) + `<span>${t}</span>`;
  cara('mic', rotulo);
  b.onclick = async () => {
    if (gravador) { gravador.stop(); return; }
    cala();
    let st;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { dizer(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere o microfone para este aplicativo.' : 'Não achei o microfone deste aparelho.', 6000); return; }
    if (gravador || !b.isConnected) { st.getTracks().forEach(t => t.stop()); return; }
    const pedacos = [], g = gravador = new MediaRecorder(st); let seg = 0;
    const rel = setInterval(() => { cara('para', `Parar ${dois(Math.floor(++seg / 60))}:${dois(seg % 60)}`); if (seg >= 90) g.stop(); }, 1000);
    g.ondataavailable = e => pedacos.push(e.data);
    g.onstop = async () => {
      clearInterval(rel); st.getTracks().forEach(t => t.stop()); gravador = null; b.classList.remove('gravando');
      if (g.descarta) return;
      b.disabled = true; cara('mic', 'Guardando…');
      const d = await paraWav(new Blob(pedacos, { type: g.mimeType }));
      b.disabled = false; cara('mic', rotulo); pronto(d);
    };
    g.start(); b.classList.add('gravando'); cara('para', 'Parar 00:00');
  };
}
const largaGravacao = () => { if (gravador) { gravador.descarta = true; gravador.stop(); } };

/* ==================== PRESTADOR ==================== */
let eu, dia, naTarefa = false;
const MOTIVOS = [['chuva', 'Choveu'], ['relogio', 'Não deu tempo'], ['chave', 'Quebrou'], ['caixa', 'Faltou material'], ['duvida', 'Não entendi'], ['fala', 'Outro motivo']];
const CENA = '<svg class="cena" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="300" cy="104" r="34" fill="#ffc93c"/><path d="M0 128Q80 88 170 118T400 104V170H0z" fill="#8cc084"/><path d="M0 146Q110 112 220 138T400 130V170H0z" fill="#4f9a5b"/><path d="M-10 160Q150 134 410 156V172H-10z" fill="#1f5c3a"/><g transform="translate(150 88)"><path d="M0 40V14L19 0l19 14v26z" fill="#b8372a"/><path d="M-4 16L19-3l23 19-3 4L19 3.500-1 20z" fill="#5b1d16"/><path d="M12 40V22h14v18z" fill="#fff"/><path d="M12 22l14 18M26 22L12 40" stroke="#b8372a" stroke-width="2"/></g></svg>';

function telaDia() {
  naTarefa = false; cala(); largaGravacao();
  const l = dia.tarefas, resp = l.filter(t => t.status !== 'falta').length, h = new Date().getHours(), oi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const bloco = (nome, f, ts) => ts.length ? `<h2 class="turno"><span>${fig(f)}</span>${nome}</h2><div class="grade">${ts.map(t => `<button class="cartao ${t.status}" data-t="${esc(t.id)}" aria-label="${esc(t.nome)}${t.status === 'feito' ? ', feito' : t.status === 'nao' ? ', não deu' : ''}">${t.status === 'falta' ? '' : `<span class="marca">${ic(t.status === 'feito' ? 'sim' : 'nao')}</span>`}${img(t)}<span>${esc(t.nome)}</span></button>`).join('')}</div>` : '';
  app.innerHTML = `<header class="topo">${CENA}<div><div><h1>${oi}, ${esc(dia.eu.nome)}</h1><p>${nomeDia(dia.hoje)}, dia ${Number(dia.hoje.slice(8))}</p></div><button class="redondo" id="ouve" aria-label="Ouvir">${ic('som')}</button></div></header>` +
    (dia.folga || !l.length ? `<div class="vazio"><div class="img">${fig('sol')}</div>${dia.folga ? 'Hoje é sua folga. Bom descanso!' : 'Hoje não tem tarefa.'}</div>` :
      `<div class="passo"><span>${resp} de ${l.length}</span><span class="pontos">${l.map(t => `<i class="${t.status}"></i>`).join('')}</span></div>` +
      (resp === l.length ? `<div class="vazio" style="padding-bottom:0"><div class="img">${fig('festa')}</div>Acabou por hoje. Obrigado!</div>` : '') +
      bloco('De manhã', 'sol', l.filter(t => t.turno === 'manha')) + bloco('Durante o dia', 'relogio', l.filter(t => t.turno !== 'manha'))) +
    `<button class="recado" id="recado">${ic('mic')} Falar com ${esc(dia.administradora)}</button><p class="nuvem" id="nuvem"></p>`;
  const falta = l.length - resp;
  $('#ouve').onclick = () => fala(`${oi}, ${dia.eu.nome}. Hoje é ${nomeDia(dia.hoje)}. ` + (dia.folga ? 'Hoje é sua folga.' : !l.length ? 'Hoje não tem tarefa.' : falta ? `${falta === 1 ? 'Falta uma tarefa' : `Faltam ${falta} tarefas`}: ${l.filter(t => t.status === 'falta').map(t => t.nome).join('. ')}. Toque na figura para começar.` : 'Você já acabou tudo. Obrigado!'));
  $$('.cartao').forEach(b => b.onclick = () => telaTarefa(b.dataset.t));
  $('#recado').onclick = telaRecado;
  carregaFotos(); nuvem();
}

function tela(html, voltar) { naTarefa = true; largaGravacao(); app.innerHTML = `<section class="tela">${html}</section>`; scrollTo(0, 0); const v = $('#volta'); if (v) v.onclick = voltar || telaDia; carregaFotos(); }
const barra = (ouvir = 1) => `<div class="barra"><button class="voltar" id="volta" aria-label="Voltar">${ic('volta')}</button>${ouvir ? `<button class="ouvir" id="ouve">${ic('som')} Ouvir</button>` : ''}</div>`;
const grande = t => `<div class="grande">${t.foto ? `<img data-arq="${esc(t.foto)}" alt="">` : fig(t.figura)}${t.selo ? `<b class="selo">${esc(t.selo)}</b>` : ''}</div>`;

function telaTarefa(id) {
  const t = dia.tarefas.find(x => x.id === id), ps = String(t.passos || '').split('\n').filter(Boolean), respondida = t.status !== 'falta';
  tela(`${barra()}${grande(t)}<h2>${esc(t.nome)}</h2>${t.detalhe ? `<p class="det">${esc(t.detalhe)}</p>` : ''}${ps.length ? `<ol class="passos">${ps.map((p, i) => `<li><button data-p="${i}"><b>${i + 1}</b><span>${esc(p)}</span></button></li>`).join('')}</ol>` : ''}` +
    (respondida ? `<div class="fim"><div class="botao larga ${t.status === 'feito' ? 'verde' : 'verm'}">${ic(t.status === 'feito' ? 'sim' : 'nao')} ${t.status === 'feito' ? 'Já está feito' : 'Não deu'}</div><button class="botao larga claro" id="desfaz">${ic('desfaz')} Marquei errado</button></div>` :
      `<div class="dois"><button class="botao verde" id="sim">${ic('sim')}Feito</button><button class="botao verm" id="nao">${ic('nao')}Não deu</button></div>`));
  $('#ouve').onclick = () => falaTarefa(t);
  $$('[data-p]').forEach(b => b.onclick = () => fala(ps[b.dataset.p]));
  if (respondida) { $('#desfaz').onclick = () => { guarda(t, { status: 'falta', motivo: '', numero: '' }); mandar('desfazer', { data: dia.hoje, tarefa: t.id }); telaTarefa(id); }; return; }
  falaTarefa(t);
  $('#sim').onclick = () => t.pedeNumero ? telaNumero(t) : t.pedeFoto ? telaPedeFoto(t, {}) : feito(t, {});
  $('#nao').onclick = () => telaMotivo(t);
}
function guarda(t, x) { Object.assign(t, x); kv('dia', dia).catch(() => {}); }
const agora = () => dois(new Date().getHours()) + ':' + dois(new Date().getMinutes());

function telaNumero(t) {
  let n = 0;
  tela(`${barra()}${grande(t)}<h2>Quantos ${esc(t.unidade || '')}?</h2><div class="conta"><button id="menos" aria-label="Menos">${ic('menos')}</button><output id="n">0</output><button id="mais" aria-label="Mais">${ic('mais')}</button></div><div class="fim"><button class="botao larga verde" id="vai">${ic('sim')} Pronto</button></div>`, () => telaTarefa(t.id));
  const muda = d => { n = Math.max(0, n + d); $('#n').textContent = n; fala(String(n)); };
  $('#menos').onclick = () => muda(-1); $('#mais').onclick = () => muda(1);
  $('#ouve').onclick = () => fala(`Quantos ${t.unidade}? Toque no mais até chegar no número. Depois toque em pronto.`); $('#ouve').click();
  $('#vai').onclick = () => t.pedeFoto ? telaPedeFoto(t, { numero: String(n) }) : feito(t, { numero: String(n) });
}
function telaPedeFoto(t, x) {
  tela(`${barra()}${grande({ figura: t.figura, selo: t.selo })}<h2>Tire uma foto de como ficou</h2><div class="fim"><button class="botao azul" id="foto">${ic('foto')} Tirar foto</button><button class="botao larga claro" id="sem">Não consigo tirar foto</button></div>`, () => telaTarefa(t.id));
  $('#ouve').onclick = () => fala('Tire uma foto de como ficou. Toque no botão azul da câmera.'); $('#ouve').click();
  $('#foto').onclick = async () => { const f = await escolheFoto(true); if (f) feito(t, { ...x, foto: f }); };
  $('#sem').onclick = () => feito(t, { ...x, motivo: 'não conseguiu tirar foto' });
}
function feito(t, x) {
  guarda(t, { status: 'feito', numero: x.numero ?? '' });
  mandar('marcar', { data: dia.hoje, tarefa: t.id, status: 'feito', hora: agora(), ...x });
  telaPronto(t, 'feito', x.foto);
}
function telaMotivo(t) {
  tela(`${barra()}<h2>Por que não deu?</h2><div class="motivos">${MOTIVOS.map(([f, n]) => `<button data-m="${n}"><div class="img">${fig(f)}</div>${n}</button>`).join('')}</div>`, () => telaTarefa(t.id));
  $('#ouve').onclick = () => fala('Por que não deu? ' + MOTIVOS.map(m => m[1]).join('. ') + '.'); fala('Por que não deu? Toque na figura.');
  $$('[data-m]').forEach(b => b.onclick = () => {
    guarda(t, { status: 'nao', motivo: b.dataset.m });
    mandar('marcar', { data: dia.hoje, tarefa: t.id, status: 'nao', hora: agora(), motivo: b.dataset.m });
    telaPronto(t, 'nao', null, b.dataset.m);
  });
}
/* A resposta já está guardada aqui; foto e áudio são um extra. */
function mostraAnexo(tipo, dado, envio) {
  $('#anexo').innerHTML = (tipo === 'foto' ? `<img class="mini" src="${dado}" alt="Foto enviada">` : `<audio controls src="${dado}"></audio>`) + `<button class="botao larga claro" id="apagaA" style="min-height:64px;margin-top:10px;font-size:20px;color:#94180c">${ic('lixo')} Apagar ${tipo === 'foto' ? 'foto' : 'áudio'}</button>`;
  $('#apagaA').onclick = async () => { cala(); $('#anexo').innerHTML = ''; apagaEnvio(await envio, tipo); fala('Apagado'); dizer(tipo === 'foto' ? 'Foto apagada' : 'Áudio apagado'); };
}
function telaPronto(t, status, foto, motivo) {
  const ok = status === 'feito', prox = dia.tarefas.find(x => x.status === 'falta');
  const extra = x => mandar('marcar', { data: dia.hoje, tarefa: t.id, status, hora: agora(), ...x });
  tela(`${barra(0)}<div class="ok ${ok ? '' : 'x'}">${ic(ok ? 'sim' : 'nao')}</div><h2>${ok ? 'Muito bem!' : esc(motivo)}</h2><p class="det">${ok ? 'Quer mandar foto ou áudio?' : 'Grave um áudio explicando.'}</p><div id="anexo">${foto ? `<img class="mini" src="${foto}" alt="Foto enviada">` : ''}</div>
    <div class="dois" style="position:static;margin:0"><button class="botao azul" id="foto">${ic('foto')} Foto</button><button class="botao azul" id="mic"></button></div>
    <div class="fim"><button class="botao larga verde" id="vai">${prox ? `${ic('vai')} Próxima tarefa` : `${ic('sim')} Terminar`}</button></div>`);
  fala(ok ? 'Muito bem!' : motivo + '. Se quiser, grave um áudio explicando.');
  $('#foto').onclick = async () => { const f = await escolheFoto(true); if (!f) return; mostraAnexo('foto', f, extra({ foto: f })); dizer('Foto enviada'); };
  botaoGravar($('#mic'), 'Áudio', d => { mostraAnexo('audio', d, extra({ audio: d })); dizer('Áudio enviado'); });
  $('#vai').onclick = () => prox ? telaTarefa(prox.id) : telaDia();
}
function telaRecado() {
  tela(`${barra()}<div class="grande">${fig('fala')}</div><h2>Falar com ${esc(dia.administradora)}</h2><p class="det">Algum problema? Bicho doente? Acabou a ração?</p><div id="anexo"></div><div class="dois"><button class="botao azul" id="foto">${ic('foto')} Foto</button><button class="botao azul" id="mic"></button></div>`);
  $('#ouve').onclick = () => fala(`Para falar com ${dia.administradora}, toque no microfone, fale, e toque de novo para parar.`); $('#ouve').click();
  $('#foto').onclick = async () => { const f = await escolheFoto(true); if (f) { mostraAnexo('foto', f, mandar('avisar', { foto: f })); dizer('Foto enviada'); } };
  botaoGravar($('#mic'), 'Áudio', d => { mostraAnexo('audio', d, mandar('avisar', { audio: d })); dizer('Recado enviado'); });
}
async function buscaDia() {
  const r = await servidor('abrir');
  // o que ainda está na fila vale mais do que o que veio do servidor
  fila.forEach(f => { const t = r.tarefas?.find(x => x.id === f.dados.tarefa); if (t && f.dados.data === r.hoje) { if (f.acao === 'marcar') { t.status = f.dados.status; if (f.dados.motivo) t.motivo = f.dados.motivo; } if (f.acao === 'desfazer') t.status = 'falta'; } });
  return r;
}
const hojeAqui = () => { const d = new Date(); return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`; };

/* ==================== ADMINISTRADORA ==================== */
let p, aba = 'dia', data, filtro = 'rotina', quem = '', pedido = 0;
const EST = { feito: 'Feita', nao: 'Não feita', falta: 'Falta', sem: 'Sem resposta', folga: 'Folga' };
const pessoa = id => p.equipe.find(x => x.id === id), prest = () => p.equipe.filter(x => x.papel !== 'adm');
/* prestadores primeiro, depois as administradoras */
const todos = () => [...prest(), ...p.equipe.filter(x => x.papel === 'adm')], rotulo = x => x.nome + (x.id === eu.id ? ' (eu)' : x.papel === 'adm' ? ' (administradora)' : '');
const opPessoas = (sel, vazio) => (vazio ? `<option value="">${vazio}</option>` : '') + todos().map(x => `<option value="${esc(x.id)}" ${x.id === sel ? 'selected' : ''}>${esc(rotulo(x))}</option>`).join('');
const quando = t => t.repete === 'semana' ? (t.dias === '1,2,3,4,5,6' ? 'Segunda a sábado' : t.dias === '0,1,2,3,4,5,6' ? 'Todo dia' : t.dias.split(',').map(d => CURTO[d]).join(', ')) :
  t.repete === 'cada' ? `A cada ${t.cada} dias` : t.repete === 'mes' ? `Dia ${t.diaMes}` + (t.meses ? ' de ' + t.meses.split(',').map(m => MESES[m - 1]).join(' e ') : ' de cada mês') : t.repete === 'uma' ? `Só em ${br(t.data)}` : 'Guardada, sem dia marcado';

async function painel(d = data) {
  const n = ++pedido, r = await servidor('painel', { data: d });
  if (n !== pedido) return;
  p = r; data = r.data; desenha();
}
async function faz(acao, dados, ok) {
  const bts = $$('button', caixa); bts.forEach(b => b.disabled = true);
  try { const r = await servidor(acao, dados); if (caixa.open) caixa.close(); await painel(); if (ok) dizer(ok); return r ?? true; }
  catch (e) { bts.forEach(b => b.disabled = false); dizer(e.message, 5000); return false; }
}
const seguro = f => f().catch(e => dizer(e.message, 5000));

function desenha() {
  largaGravacao();
  app.innerHTML = `<div class="adm">${{ dia: vDia, tarefas: vTarefas, equipe: vEquipe, resumo: vResumo }[aba]()}</div>
    <nav class="menu"><div>${[['dia', 'dia', 'Dia'], ['tarefas', 'lista', 'Tarefas'], ['equipe', 'gente', 'Equipe'], ['resumo', 'envia', 'Resumo']].map(([k, i, n]) => `<button data-aba="${k}" ${aba === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('')}</div></nav>`;
  $$('[data-aba]').forEach(b => b.onclick = () => { aba = b.dataset.aba; desenha(); scrollTo(0, 0); });
  ({ dia: lDia, tarefas: lTarefas, equipe: lEquipe, resumo: lResumo })[aba]();
  $$('[data-som]').forEach(b => b.onclick = () => seguro(() => toca(b.dataset.som)));
  $$('[data-del]').forEach(b => b.onclick = () => {
    const f = b.dataset.tipo === 'foto';
    abreCaixa(`<h2>Apagar ${f ? 'esta foto' : 'este áudio'}?</h2><p>A resposta da tarefa continua marcada.</p><div class="acoes"><button class="bt perigo cheio" id="sm">${ic('lixo')} Apagar</button><button class="bt cheio" data-fecha>Cancelar</button></div>`);
    $('#sm').onclick = () => faz('apagarAnexo', { id: b.dataset.del }, f ? 'Foto apagada' : 'Áudio apagado');
  });
  $$('[data-ver]').forEach(b => b.onclick = () => abreCaixa(`<h2>Foto</h2><img data-arq="${esc(b.dataset.ver)}" alt="Foto enviada" style="width:100%;border-radius:14px;margin-top:10px"><div class="acoes"><button class="bt cheio" data-fecha>Fechar</button></div>`));
  carregaFotos();
}
const cabDia = titulo => `<header class="cab"><h1>${titulo}</h1><div class="dia"><button id="ant" aria-label="Dia anterior">${ic('esq')}</button><strong>${data === p.hoje ? 'Hoje, ' : ''}${nomeDia(data)}, ${br(data)}</strong><button id="seg" aria-label="Próximo dia">${ic('dir')}</button></div></header>`;
const ligaDia = () => { $('#ant').onclick = () => seguro(() => painel(soma(data, -1))); $('#seg').onclick = () => seguro(() => painel(soma(data, 1))); };

/* Cada pessoa fica recolhida; só as minhas (e as sem pessoa) começam abertas. O celular lembra a escolha. */
let abertos = {};
try { abertos = JSON.parse(localStorage.abertos || '{}'); } catch { /* sem armazenamento */ }
const aberto = x => abertos[x.id] ?? (!x.id || x.id === eu.id);

function vDia() {
  const c = s => p.lista.filter(t => s.includes(t.status)).length;
  const eus = p.equipe.filter(x => x.id === eu.id), outros = todos().filter(x => x.id !== eu.id);
  const grupos = [...eus, ...outros, { id: '', nome: 'Sem pessoa definida' }].map(x => ({ x, l: p.lista.filter(t => x.id ? t.pessoa === x.id : !pessoa(t.pessoa)) })).filter(g => g.l.length || (g.x.id && g.x.papel !== 'adm'));
  const anexo = (id, tipo) => `<button class="bt" data-${tipo === 'foto' ? 'ver' : 'som'}="${esc(id)}">${tipo === 'foto' ? ic('foto') + ' Ver foto' : ic('toca') + ' Ouvir'}</button><button class="bt perigo" data-del="${esc(id)}" data-tipo="${tipo}" aria-label="Apagar ${tipo === 'foto' ? 'foto' : 'áudio'}">${ic('lixo')}</button>`;
  const linha = t => `<li><div class="lin" style="flex-wrap:nowrap"><button class="item" data-t="${esc(t.id)}">${img(t)}<div><strong>${esc(t.nome)}</strong><small>${[t.motivo && (t.status === 'nao' ? 'Motivo: ' : '') + t.motivo, t.numero !== '' && t.numero + ' ' + t.unidade, t.hora && 'às ' + t.hora].filter(Boolean).map(esc).join(' · ') || (t.turno === 'manha' ? 'De manhã' : 'Durante o dia')}</small></div>${t.pessoa === eu.id && t.status === 'falta' && data <= p.hoje ? '' : `<span class="est ${t.status}">${EST[t.status]}</span>`}</button>${t.pessoa === eu.id && t.status === 'falta' && data <= p.hoje ? `<button class="bt p" data-fiz="${esc(t.id)}">${ic('sim')} Feito</button>` : ''}</div>
    ${t.fotos.length || t.audios.length ? `<div class="anexos">${t.audios.map(a => anexo(a, 'audio')).join('')}${t.fotos.map(a => anexo(a, 'foto')).join('')}</div>` : ''}</li>`;
  const ordem = { nao: 0, sem: 1, falta: 2, folga: 2, feito: 3 };
  return cabDia(esc(p.config.fazenda)) + `<div class="nums"><div class="s"><b>${c(['feito'])}</b>feitas</div><div class="n"><b>${c(['nao'])}</b>não feitas</div><div><b>${c(['falta', 'sem', 'folga'])}</b>${data < p.hoje ? 'sem resposta' : 'faltam'}</div></div>` +
    (p.avisos.length ? `<section class="sec"><h2>Recados</h2><ul class="lista">${p.avisos.map(a => `<li><div class="item"><div class="img">${fig('fala')}</div><div><strong>${esc(a.pessoaNome)}</strong><small>${br(a.data)} às ${esc(a.hora)}</small></div>${a.visto === 'sim' ? '' : `<button class="bt" data-visto="${esc(a.id)}">Resolvido</button>`}</div><div class="anexos">${a.audio ? anexo(a.audio, 'audio') : ''}${a.foto ? anexo(a.foto, 'foto') : ''}</div></li>`).join('')}</ul></section>` : '') +
    grupos.map(({ x, l }) => {
      const n = e => l.filter(t => e.includes(t.status)).length, f = n(['feito']), nao = n(['nao']), sem = n(['sem']), som = l.some(t => t.audios.length), ab = aberto(x);
      return `<section class="sec" style="padding-top:12px"><div style="border:2px solid var(--linha);border-radius:18px;padding:4px 14px 12px"><button data-abre="${esc(x.id)}" aria-expanded="${ab}" style="width:100%;text-align:left;padding:10px 0 0;min-height:64px"><span style="display:flex;align-items:center;gap:12px">${x.figura ? `<span style="width:40px;height:40px;flex:none">${fig(x.figura)}</span>` : ''}<span style="flex:1"><b style="display:block;font-size:20px;line-height:1.2">${x.id === eu.id ? 'Minhas tarefas' : esc(x.nome)}</b><small>${l.length ? `${f} de ${l.length} feitas` : 'Nenhuma tarefa neste dia'}</small></span>${som ? `<span class="est" aria-label="Tem áudio">${ic('mic').replace('class="ic"', 'class="ic" style="width:20px;height:20px;display:block"')}</span>` : ''}${nao ? `<span class="est nao">${nao} não deu</span>` : ''}${sem ? `<span class="est sem">${sem} sem resposta</span>` : ''}${p.folgas.includes(x.id) ? '<span class="est">Folga</span>' : ''}<span data-seta style="flex:none;display:flex;transform:rotate(${ab ? -90 : 90}deg)">${ic('dir')}</span></span>${l.length ? `<span class="trilho"><i style="width:${f / l.length * 100}%"></i><i style="width:${nao / l.length * 100}%"></i></span>` : ''}</button>
        <div data-dentro ${ab ? '' : 'hidden'}><ul class="lista">${[...l].sort((a, b) => ordem[a.status] - ordem[b.status]).map(linha).join('')}</ul>${x.id && data >= p.hoje ? `<button class="bt cheio" data-pes="${esc(x.id)}" style="margin-top:12px">${p.folgas.includes(x.id) ? 'Está de folga. Mudar' : 'Dar folga ou passar tarefas'}</button>` : ''}</div></div></section>`; }).join('') +
    (data >= p.hoje ? `<div class="sec"><button class="bt p cheio" id="nova">${ic('mais')} Nova tarefa para este dia</button></div>` : '');
}
function lDia() {
  ligaDia();
  const n = $('#nova'); if (n) n.onclick = () => formTarefa({ repete: 'uma', data });
  $$('[data-abre]').forEach(b => b.onclick = () => {
    const ab = b.getAttribute('aria-expanded') !== 'true';
    abertos[b.dataset.abre] = ab; try { localStorage.abertos = JSON.stringify(abertos); } catch { /* sem armazenamento */ }
    b.setAttribute('aria-expanded', ab); b.nextElementSibling.hidden = !ab; $('[data-seta]', b).style.transform = `rotate(${ab ? -90 : 90}deg)`;
  });
  $$('[data-fiz]').forEach(b => b.onclick = () => {
    const t = p.lista.find(x => x.id === b.dataset.fiz);
    if (t.pedeNumero) return acoesTarefa(t);
    b.disabled = true; faz('marcar', { data, tarefa: t.id, status: 'feito', pessoa: t.pessoa }, 'Marcada como feita').then(ok => { if (!ok) b.disabled = false; });
  });
  $$('[data-visto]').forEach(b => b.onclick = () => faz('avisoVisto', { id: b.dataset.visto }));
  $$('.item[data-t]').forEach(b => b.onclick = () => acoesTarefa(p.lista.find(t => t.id === b.dataset.t)));
  $$('[data-pes]').forEach(b => b.onclick = () => {
    const x = pessoa(b.dataset.pes), f = p.folgas.includes(x.id);
    abreCaixa(`<h2>${esc(x.nome)}, ${br(data)}</h2><div class="acoes"><button class="bt cheio" id="fol">${f ? 'Tirar a folga' : 'Dar folga neste dia'}</button></div>
      <label class="campo"><span>Passar as tarefas que faltam para</span><select id="para">${todos().filter(o => o.id !== x.id).map(o => `<option value="${esc(o.id)}">${esc(rotulo(o))}</option>`).join('')}</select></label>
      <div class="acoes"><button class="bt p cheio" id="passa">Passar todas</button><button class="bt cheio" data-fecha>Fechar</button></div>`);
    $('#fol').onclick = () => faz('folga', { data, pessoa: x.id, sim: !f }, f ? 'Folga retirada' : 'Folga marcada');
    $('#passa').onclick = () => $('#para').value ? faz('passarTudo', { data, de: x.id, para: $('#para').value }, 'Tarefas passadas') : dizer('Cadastre outra pessoa na Equipe.');
  });
}
function acoesTarefa(t) {
  const aberta = ['falta', 'folga'].includes(t.status), x = p.tarefas.find(y => y.id === t.id);
  const amanha = soma(p.hoje, 1), sug = utc(amanha).getUTCDay() === 0 ? soma(amanha, 1) : amanha;
  abreCaixa(`<h2>${esc(t.nome)}</h2><p>${esc(t.detalhe)}</p>` +
    (aberta && data >= p.hoje ? `<label class="campo"><span>Quem faz neste dia</span><select id="para">${opPessoas(t.pessoa, 'Sem pessoa definida')}</select></label><div class="acoes"><button class="bt p cheio" id="passa">Trocar só neste dia</button><button class="bt cheio" id="tira">Tirar só deste dia</button></div>` : '') +
    (data <= p.hoje && t.status !== 'feito' && t.pessoa ? `${t.pedeNumero ? `<label class="campo"><span>Quantidade (${esc(t.unidade)})</span><input type="number" id="qt" min="0" inputmode="numeric"></label>` : ''}<div class="acoes"><button class="bt cheio" id="marca">${ic('sim')} Marcar como feita</button></div>` : '') +
    (data <= p.hoje && aberta && t.pessoa ? `<label class="campo"><span>Não deu para fazer? Motivo</span><select id="mot">${MOTIVOS.map(m => `<option>${m[1]}</option>`).join('')}</select></label><div class="acoes"><button class="bt cheio" id="naod">${ic('nao')} Marcar como não feita</button></div>` : '') +
    (data === p.hoje && ['feito', 'nao'].includes(t.status) ? `<div class="acoes"><button class="bt cheio" id="desm">${ic('desfaz')} Desmarcar</button></div>` : '') +
    (x ? `<label class="campo"><span>Fazer também em outro dia</span><input type="date" id="outro" value="${sug}" min="${p.hoje}"></label><div class="acoes"><button class="bt cheio" id="ag">Marcar nesse dia</button><button class="bt cheio" id="ed">Mudar a tarefa</button></div>` : '') +
    `<div class="acoes"><button class="bt cheio" data-fecha>Fechar</button></div>`);
  const l = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  l('passa', () => faz('ajustar', { data, tipo: 'passar', tarefa: t.id, pessoa: $('#para').value }, 'Pessoa trocada neste dia'));
  l('tira', () => faz('ajustar', { data, tipo: 'tirar', tarefa: t.id }, 'Tarefa tirada deste dia'));
  l('marca', () => faz('marcar', { data, tarefa: t.id, status: 'feito', pessoa: t.pessoa, numero: $('#qt')?.value }, 'Marcada como feita'));
  l('naod', () => faz('marcar', { data, tarefa: t.id, status: 'nao', pessoa: t.pessoa, motivo: $('#mot').value }, 'Marcada como não feita'));
  l('desm', () => faz('desfazer', { data, tarefa: t.id }, 'Desmarcada'));
  l('ag', () => faz('agendar', { tarefa: t.id, data: $('#outro').value, pessoa: t.pessoa }, 'Marcada para ' + br($('#outro').value || p.hoje)));
  l('ed', () => { caixa.close(); formTarefa(x); });
}

function vTarefas() {
  const grupo = { rotina: t => ['semana', 'cada', 'mes'].includes(t.repete), uma: t => t.repete === 'uma' && t.data >= p.hoje, guardada: t => t.repete === 'guardada' }[filtro];
  const l = p.tarefas.filter(grupo).filter(t => !quem || t.pessoa === quem).sort((a, b) => filtro === 'uma' ? (a.data < b.data ? -1 : 1) : a.ordem - b.ordem);
  return `<header class="cab"><h1>Tarefas</h1></header><div class="aba">${[['rotina', 'Rotina'], ['uma', 'Com dia marcado'], ['guardada', 'Guardadas']].map(([k, n]) => `<button data-f="${k}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div>
    <div class="sec"><button class="bt p cheio" id="nova">${ic('mais')} Nova tarefa</button><label class="campo"><span>Mostrar tarefas de</span><select id="quem">${opPessoas(quem, 'Todos')}</select></label>
    ${filtro === 'guardada' ? '<p style="margin-top:14px;color:var(--cinza)">Serviços de vez em quando. Toque para escolher o dia e quem faz.</p>' : ''}
    <ul class="lista" style="margin-top:8px">${l.map(t => `<li><button class="item" data-t="${esc(t.id)}">${img(t)}<div><strong>${esc(t.nome)}</strong><small>${esc(quando(t))}${filtro === 'guardada' ? '' : ' · ' + esc(pessoa(t.pessoa)?.nome || 'sem pessoa')}</small></div>${ic('dir')}</button></li>`).join('') || '<li>Nenhuma tarefa aqui.</li>'}</ul></div>`;
}
function lTarefas() {
  $$('[data-f]').forEach(b => b.onclick = () => { filtro = b.dataset.f; desenha(); });
  $('#quem').onchange = e => { quem = e.target.value; desenha(); };
  $('#nova').onclick = () => formTarefa({ repete: filtro === 'rotina' ? 'semana' : filtro, data: p.hoje });
  $$('.item[data-t]').forEach(b => b.onclick = () => {
    const t = p.tarefas.find(x => x.id === b.dataset.t);
    if (t.repete !== 'guardada') return formTarefa(t);
    abreCaixa(`<h2>${esc(t.nome)}</h2><p>${esc(t.detalhe)}</p><label class="campo"><span>Que dia</span><input type="date" id="outro" value="${p.hoje}" min="${p.hoje}"></label><label class="campo"><span>Quem faz</span><select id="para">${opPessoas(t.pessoa)}</select></label><div class="acoes"><button class="bt p cheio" id="ag">Marcar</button><button class="bt cheio" id="ed">Mudar a tarefa</button><button class="bt cheio" data-fecha>Fechar</button></div>`);
    $('#ag').onclick = () => faz('agendar', { tarefa: t.id, data: $('#outro').value, pessoa: $('#para').value }, 'Tarefa marcada');
    $('#ed').onclick = () => { caixa.close(); formTarefa(t); };
  });
}
function formTarefa(o) {
  const t = { nome: '', detalhe: '', passos: '', figura: 'estrela', selo: '', foto: '', audio: '', pessoa: prest()[0]?.id || '', turno: 'dia', repete: 'semana', dias: '', cada: '3', inicio: p.hoje, diaMes: '1', meses: '', data, pedeFoto: '', pedeNumero: '', unidade: '', ...o };
  let novaFoto = null, novoAudio = null, tirarFoto = false, tirarAudio = false, figura = t.figura;
  const ck = (n, v, r, on, tipo = 'checkbox') => `<label><input type="${tipo}" name="${n}" value="${v}" ${on ? 'checked' : ''}><span>${r}</span></label>`;
  largaGravacao();
  app.innerHTML = `<header class="cab"><h1>${t.id ? 'Mudar tarefa' : 'Nova tarefa'}</h1></header><form class="sec" id="f" style="padding-bottom:40px">
    <label class="campo" style="margin-top:0"><span>Nome da tarefa</span><input id="nome" maxlength="80" value="${esc(t.nome)}" placeholder="Ex.: Podar a mangueira" autocomplete="off"></label>
    <label class="campo"><span>O que é para fazer</span><small>O celular lê este texto em voz alta. Frases curtas.</small><textarea id="detalhe" maxlength="600">${esc(t.detalhe)}</textarea></label>
    <label class="campo"><span>Quem faz</span><select id="pessoa">${opPessoas(t.pessoa, 'Escolher depois')}</select></label>
    <label class="campo"><span>Quando</span><select id="repete">${[['uma', 'Um dia só'], ['semana', 'Toda semana'], ['cada', 'De tantos em tantos dias'], ['mes', 'Todo mês'], ['guardada', 'Guardar sem dia marcado']].map(([v, n]) => `<option value="${v}" ${t.repete === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <div data-q="uma"><label class="campo"><span>Data</span><input type="date" id="data" value="${esc(t.data || data)}"></label></div>
    <fieldset data-q="semana"><legend>Dias da semana</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => ck('dias', d, CURTO[d], String(t.dias).split(',').includes(String(d)))).join('')}</div></fieldset>
    <div data-q="cada"><label class="campo"><span>Repetir a cada quantos dias</span><input type="number" id="cada" min="1" max="365" value="${esc(t.cada || 3)}"></label><label class="campo"><span>Começando em</span><input type="date" id="inicio" value="${esc(t.inicio || p.hoje)}"></label></div>
    <div data-q="mes"><label class="campo"><span>Dia do mês</span><input type="number" id="diaMes" min="1" max="31" value="${esc(t.diaMes || 1)}"><small>Se cair no domingo, aparece na segunda.</small></label><fieldset><legend>Só nestes meses (vazio é todo mês)</legend><div class="chips">${MESES.map((m, i) => ck('meses', i + 1, m, String(t.meses).split(',').includes(String(i + 1)))).join('')}</div></fieldset></div>
    <fieldset><legend>Horário</legend><div class="chips">${ck('turno', 'manha', 'De manhã', t.turno === 'manha', 'radio')}${ck('turno', 'dia', 'Durante o dia', t.turno !== 'manha', 'radio')}</div></fieldset>
    <fieldset><legend>Figura</legend><div class="figs">${Object.keys(FIGURAS).map(k => `<button type="button" data-fig="${k}" aria-label="${k}" aria-pressed="${k === figura}">${fig(k)}</button>`).join('')}</div></fieldset>
    <label class="campo"><span>Número em cima da figura</span><small>Para não confundir lugares parecidos, como canil 1, 2 e 3.</small><input id="selo" maxlength="2" value="${esc(t.selo)}" autocomplete="off"></label>
    <div class="campo"><span>Foto do lugar ou do bicho</span><small>A foto de verdade ajuda mais que a figura para quem não lê.</small><div id="pf"></div><div class="chips"><button type="button" class="bt" id="bf">${ic('foto')} Escolher foto</button><button type="button" class="bt perigo" id="xf">${ic('lixo')} Apagar foto</button></div></div>
    <div class="campo"><span>Explicação com a sua voz</span><small>Se gravar, o celular toca a sua voz em vez da voz automática.</small><div id="pa"></div><div class="chips"><button type="button" class="bt" id="ba"></button><button type="button" class="bt perigo" id="xa">${ic('lixo')} Apagar áudio</button></div></div>
    <label class="campo"><span>Passo a passo</span><small>Opcional. Um passo em cada linha.</small><textarea id="passos" maxlength="3000">${esc(t.passos)}</textarea></label>
    <fieldset><legend>Na hora de marcar feito, pedir</legend><div class="chips">${ck('pf', '1', 'Foto', t.pedeFoto)}${ck('pn', '1', 'Quantidade', t.pedeNumero)}</div></fieldset>
    <label class="campo" id="cu"><span>Quantidade de quê</span><input id="unidade" maxlength="30" value="${esc(t.unidade)}" placeholder="Ex.: ovos" autocomplete="off"></label>
    <div class="acoes" style="margin-top:28px"><button class="bt p cheio" id="salva">Salvar</button><button type="button" class="bt cheio" id="sai">Cancelar</button>${t.id ? '<button type="button" class="bt perigo cheio" id="apaga">Apagar tarefa</button>' : ''}</div></form>`;
  scrollTo(0, 0);
  const v = id => $('#' + id).value.trim(), marcados = n => $$(`[name=${n}]:checked`).map(e => e.value).join(',');
  const ajeita = () => { $$('[data-q]').forEach(e => e.hidden = e.dataset.q !== $('#repete').value); $('#cu').hidden = !marcados('pn'); };
  $('#repete').onchange = $('[name=pn]').onchange = ajeita; ajeita();
  $$('[data-fig]').forEach(b => b.onclick = () => { figura = b.dataset.fig; $$('[data-fig]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  const mostra = () => {
    const tf = novaFoto || (t.foto && !tirarFoto), ta = novoAudio || (t.audio && !tirarAudio);
    $('#pf').innerHTML = novaFoto ? `<img class="mini" src="${novaFoto}" alt="">` : tf ? `<img class="mini" data-arq="${esc(t.foto)}" alt="">` : ''; $('#xf').hidden = !tf;
    $('#pa').innerHTML = novoAudio ? `<audio controls src="${novoAudio}"></audio>` : ta ? `<button type="button" class="bt" id="tocaA">${ic('toca')} Ouvir gravação</button>` : ''; $('#xa').hidden = !ta;
    if ($('#tocaA')) $('#tocaA').onclick = () => seguro(() => toca(t.audio));
    carregaFotos();
  };
  mostra();
  $('#bf').onclick = async () => { const f = await escolheFoto(false); if (f) { novaFoto = f; mostra(); } };
  $('#xf').onclick = () => { novaFoto = null; tirarFoto = true; mostra(); dizer(t.foto ? 'Foto apagada. Toque em Salvar para confirmar.' : 'Foto apagada'); };
  botaoGravar($('#ba'), 'Gravar', d => { novoAudio = d; mostra(); });
  $('#xa').onclick = () => { cala(); novoAudio = null; tirarAudio = true; mostra(); dizer(t.audio ? 'Áudio apagado. Toque em Salvar para confirmar.' : 'Áudio apagado'); };
  $('#sai').onclick = desenha;
  if (t.id) $('#apaga').onclick = () => { abreCaixa(`<h2>Apagar “${esc(t.nome)}”?</h2><p>Ela deixa de aparecer. O que já foi feito continua no histórico.</p><div class="acoes"><button class="bt perigo cheio" id="sm">Apagar</button><button class="bt cheio" data-fecha>Cancelar</button></div>`); $('#sm').onclick = () => faz('apagarTarefa', { id: t.id }, 'Tarefa apagada'); };
  $('#f').onsubmit = async e => {
    e.preventDefault(); if (gravador) return dizer('Termine a gravação primeiro.');
    const b = $('#salva'); b.disabled = true; b.textContent = 'Salvando…';
    const ok = await faz('salvarTarefa', { id: t.id, nome: v('nome'), detalhe: v('detalhe'), passos: v('passos'), figura, selo: v('selo'), pessoa: v('pessoa'), turno: marcados('turno'), repete: v('repete'), dias: marcados('dias'), cada: v('cada'), inicio: v('inicio'), diaMes: v('diaMes'), meses: marcados('meses'), data: v('data'),
      pedeFoto: marcados('pf') ? 'sim' : '', pedeNumero: marcados('pn') ? 'sim' : '', unidade: v('unidade'), novaFoto, novoAudio, tirarFoto, tirarAudio }, 'Tarefa salva');
    if (!ok && b.isConnected) { b.disabled = false; b.textContent = 'Salvar'; }
  };
}

const linkDe = x => p.config.servidor && p.config.pagina ? `${p.config.pagina}?s=${p.config.servidor}&p=${x.chave}` : '';
function vEquipe() {
  return `<header class="cab"><h1>Equipe</h1></header><div class="sec"><p style="color:var(--cinza)">Cada pessoa tem um link só dela. É só abrir no celular, sem senha.</p><ul class="lista" style="margin-top:8px">${p.equipe.map(x => { const l = linkDe(x);
    return `<li><button class="item" data-p="${esc(x.id)}"><div class="img" style="flex:none">${fig(x.figura)}</div><div><strong>${esc(x.nome)}</strong><small>${x.papel === 'adm' ? 'Administradora, também pode ter tarefas' : 'Recebe tarefas'}</small></div>${ic('dir')}</button>${l ? `<div class="anexos"><a class="bt zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Oi, ' + x.nome + '! Este é o seu link do aplicativo da Fazendinha: ' + l)}">Mandar link no WhatsApp</a><button class="bt" data-copia="${esc(l)}">Copiar</button></div>` : ''}</li>`; }).join('')}</ul><button class="bt p cheio" id="nova" style="margin-top:18px">${ic('mais')} Nova pessoa</button></div>`;
}
function lEquipe() {
  $$('[data-copia]').forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.copia).then(() => dizer('Link copiado'), () => dizer('Não consegui copiar.')));
  const form = x => {
    let f = x.figura || 'pessoa';
    abreCaixa(`<h2>${x.id ? 'Mudar pessoa' : 'Nova pessoa'}</h2><label class="campo"><span>Nome</span><input id="np" maxlength="40" value="${esc(x.nome || '')}" autocomplete="off"></label><fieldset><legend>Figura</legend><div class="figs">${['homem', 'mulher', 'pessoa', 'flor', 'cavalo', 'vaca', 'galinha', 'estrela'].map(k => `<button type="button" data-fig="${k}" aria-label="${k}" aria-pressed="${k === f}">${fig(k)}</button>`).join('')}</div></fieldset>
      ${x.id ? '' : '<label class="campo"><span>Tipo</span><select id="pp"><option value="prestador">Recebe tarefas</option><option value="adm">Administradora</option></select></label>'}
      <div class="acoes"><button class="bt p cheio" id="sp">Salvar</button>${x.id ? '<button class="bt cheio" id="nc">Trocar o link (perdeu o celular)</button><button class="bt perigo cheio" id="rp">Remover da equipe</button>' : ''}<button class="bt cheio" data-fecha>Cancelar</button></div>`);
    $$('[data-fig]', caixa).forEach(b => b.onclick = () => { f = b.dataset.fig; $$('[data-fig]', caixa).forEach(y => y.setAttribute('aria-pressed', y === b)); });
    const manda = (e, m) => faz('salvarPessoa', { id: x.id, nome: $('#np').value, figura: f, papel: $('#pp')?.value, ...e }, m);
    $('#sp').onclick = () => manda({}, 'Salvo');
    if (x.id) { $('#nc').onclick = () => x.id === eu.id ? dizer('Peça para a outra administradora trocar o seu.') : manda({ novaChave: true }, 'Link novo criado. O antigo parou de funcionar.'); $('#rp').onclick = () => manda({ ativa: 'nao' }, 'Pessoa removida'); }
  };
  $$('[data-p]').forEach(b => b.onclick = () => form(pessoa(b.dataset.p)));
  $('#nova').onclick = () => form({});
}

function vResumo() {
  const nm = Object.entries(p.numerosDoMes), sm = Object.entries(p.semana);
  return cabDia('Resumo do dia') + `<div class="sec"><div class="acoes" style="margin-top:0"><a class="bt zap cheio" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(p.texto)}">Mandar no WhatsApp</a><button class="bt cheio" id="mail">Mandar por e-mail agora</button></div><div class="texto">${esc(p.texto).replace(/\*([^*\n]+)\*/g, '<b>$1</b>')}</div></div>
    ${sm.length ? `<section class="sec"><h2>Últimos 7 dias</h2>${sm.map(([, s]) => { const t = s.feito + s.nao + s.sem; return `<p style="margin-top:12px"><b>${esc(s.nome || 'Sem pessoa')}</b>: ${s.feito} feitas, ${s.nao} não feitas, ${s.sem} sem resposta</p><div class="trilho"><i style="width:${s.feito / t * 100}%"></i><i style="width:${s.nao / t * 100}%"></i></div>`; }).join('')}</section>` : ''}
    ${nm.length ? `<section class="sec"><h2>No mês, até este dia</h2>${nm.map(([u, n]) => `<p style="font-size:34px;font-weight:700">${n} ${esc(u)}</p>`).join('')}</section>` : ''}
    <section class="sec"><h2>Aviso automático no fim do dia</h2>
    <label class="campo"><span>WhatsApp de quem recebe</span><input id="zf" type="tel" inputmode="tel" value="${esc(p.config.zapFone)}" placeholder="31 99999-9999" autocomplete="off"></label>
    <label class="campo"><span>Código do WhatsApp</span><input id="zc" inputmode="numeric" maxlength="20" value="" placeholder="${p.config.zapPronto ? 'Já cadastrado' : 'Número que o robô mandou'}" autocomplete="off"><small>${p.config.zapPronto ? 'Já está cadastrado. Só preencha se receber um código novo.' : 'O jeito de conseguir o código está no guia de instalação.'}</small></label>
    <div class="acoes"><button class="bt cheio" id="tz">Salvar e mandar um teste no WhatsApp</button></div>
    <label class="campo"><span>E-mail com a lista completa</span><input id="emails" inputmode="email" value="${esc(p.config.emails)}" placeholder="nome@gmail.com" autocomplete="off"><small>Fica de reserva se o WhatsApp falhar. Para mais de um, separe com vírgula.</small></label><label class="campo"><span>Fechar o dia às</span><select id="hora">${[16, 17, 18, 19, 20, 21].map(h => `<option ${String(h) === p.config.hora ? 'selected' : ''} value="${h}">${h} horas</option>`).join('')}</select><small>O Google envia em algum momento dentro dessa hora.</small></label><div class="acoes"><button class="bt p cheio" id="sc">Salvar</button></div></section>`;
}
function lResumo() {
  ligaDia();
  $('#mail').onclick = () => faz('enviarResumo', { data }, 'E-mail enviado');
  const dados = () => ({ emails: $('#emails').value, hora: $('#hora').value, zapFone: $('#zf').value, zapCodigo: $('#zc').value });
  $('#sc').onclick = () => faz('salvarConfig', dados(), 'Salvo');
  $('#tz').onclick = async () => { if (await faz('salvarConfig', dados())) faz('testarZap', {}, 'Teste enviado. Olhe o WhatsApp.'); };
}
function abreCaixa(h) { cala(); caixa.innerHTML = h; $$('[data-fecha]', caixa).forEach(b => b.onclick = () => caixa.close()); if (!caixa.open) caixa.showModal(); carregaFotos(caixa); }
caixa.onclick = e => { if (e.target === caixa) caixa.close(); };

/* ==================== COMEÇO ==================== */
async function iniciar() {
  if (!window.DEMO && !(acesso.s && acesso.p)) { app.innerHTML = `<div class="vazio"><div class="img">${fig('telefone')}</div>Abra pelo link que você recebeu no WhatsApp.</div>`; return; }
  fila = (await kv('fila').catch(() => null)) || [];
  mandados = (await kv('mandados').catch(() => null)) || {};
  const velho = await kv('dia').catch(() => null);
  if (velho && velho.hoje === hojeAqui() && velho.chave === acesso.p && !window.DEMO) { dia = velho; eu = dia.eu; telaDia(); }
  try {
    const r = await buscaDia(); eu = r.eu;
    if (eu.papel === 'adm') { data = r.hoje; aba = 'dia'; await painel(); return; }
    if (naTarefa) return;
    dia = { ...r, chave: acesso.p }; kv('dia', dia).catch(() => {}); telaDia(); despacha();
    r.tarefas.forEach(t => { if (t.foto) pegaArquivo(t.foto).catch(() => {}); if (t.audio) pegaArquivo(t.audio).catch(() => {}); });
  } catch (e) {
    if (dia && e.rede) return nuvem();
    app.innerHTML = `<div class="vazio"><div class="img">${fig('duvida')}</div>${esc(e.message)}<br><br><button class="bt p" id="de">Tentar de novo</button></div>`; $('#de').onclick = iniciar;
  }
}
/* Ao voltar para o aplicativo, busca as tarefas novas */
async function refresca() {
  if (document.hidden || window.DEMO || !eu) return;
  try {
    if (eu.papel === 'adm') { if (aba === 'dia' && !caixa.open && !$('#f') && !gravador) await painel(); }
    else if (!naTarefa) { const r = await buscaDia(); if (!naTarefa) { dia = { ...r, chave: acesso.p }; kv('dia', dia).catch(() => {}); const y = scrollY; telaDia(); scrollTo(0, y); } }
  } catch { /* sem internet: fica como está */ }
}
document.addEventListener('visibilitychange', refresca);
setInterval(refresca, 180000);
window.addEventListener('trocarPessoa', () => { eu = dia = null; naTarefa = false; data = undefined; if (caixa.open) caixa.close(); iniciar(); });
if (!window.DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
iniciar();
}
