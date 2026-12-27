/* Fazendinha - telas do aplicativo. O servidor é o Codigo.gs, na Planilha Google. */
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const app = $('#app'), caixa = $('#caixa'), avisoEl = $('#aviso');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TRACOS = {
  som: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', sim: '<path d="M4 13l5 5L20 6"/>', nao: '<path d="M6 6l12 12M18 6L6 18"/>',
  volta: '<path d="M20 12H4M11 5l-7 7 7 7"/>', vai: '<path d="M4 12h16M13 5l7 7-7 7"/>', esq: '<path d="M15 5l-7 7 7 7"/>', dir: '<path d="M9 5l7 7-7 7"/>',
  mic: '<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/>', para: '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
  foto: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', desfaz: '<path d="M9 5L4 10l5 5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>',
  dia: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8.5 15.5l2.5 2 4.5-4"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  gente: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>', envia: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', gira: '<path d="M20 11a8 8 0 1 0-1.500 6"/><path d="M20.500 5v6h-6"/>', toca: '<path d="M7 4l13 8-13 8z"/>', busca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', carro: '<path d="M3 4h3l2.500 11h10L21 7H7"/><circle cx="9.500" cy="19.500" r="1.300"/><circle cx="17.500" cy="19.500" r="1.300"/>', agenda: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.500h.01M12 17.500h.01"/>', pontos: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'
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
/* o aviso vai para dentro da janela aberta; fora dela ele ficaria escondido atrás */
const dizer = (m, ms = 3500) => { const a = avisoEl; (caixa.open ? caixa : document.body).append(a); a.textContent = m; a.hidden = false; clearTimeout(dizer.t); dizer.t = setTimeout(() => a.hidden = true, ms); };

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
const longo = t => /d$/.test(t.tempo || '');
const MOTIVOS = [['chuva', 'Choveu'], ['relogio', 'Não deu tempo'], ['chave', 'Quebrou'], ['caixa', 'Faltou material'], ['duvida', 'Não entendi'], ['fala', 'Outro motivo']];
const CENA = '<svg class="cena" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="300" cy="104" r="34" fill="#ffc93c"/><path d="M0 128Q80 88 170 118T400 104V170H0z" fill="#8cc084"/><path d="M0 146Q110 112 220 138T400 130V170H0z" fill="#4f9a5b"/><path d="M-10 160Q150 134 410 156V172H-10z" fill="#1f5c3a"/><g transform="translate(150 88)"><path d="M0 40V14L19 0l19 14v26z" fill="#b8372a"/><path d="M-4 16L19-3l23 19-3 4L19 3.500-1 20z" fill="#5b1d16"/><path d="M12 40V22h14v18z" fill="#fff"/><path d="M12 22l14 18M26 22L12 40" stroke="#b8372a" stroke-width="2"/></g></svg>';

const RODAPE = '<footer class="rodape">© 2026 · Desenvolvido por Marina Assis</footer>';
function telaDia() {
  naTarefa = false; cala(); largaGravacao();
  const l = dia.tarefas, resp = l.filter(t => t.status !== 'falta').length, h = new Date().getHours(), oi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const bloco = (nome, f, ts) => ts.length ? `<h2 class="turno"><span>${fig(f)}</span>${nome}</h2><div class="grade">${ts.map(t => `<button class="cartao ${t.status}" data-t="${esc(t.id)}" aria-label="${esc(t.nome)}${{ feito: ', feito', nao: ', não deu', continua: ', continua' }[t.status] || ''}">${t.status === 'falta' ? '' : `<span class="marca">${ic({ feito: 'sim', continua: 'vai' }[t.status] || 'nao')}</span>`}${img(t)}<span>${esc(t.nome)}${t.diasN > 1 ? `<small style="display:block;font-weight:400">dia ${t.diaN} de ${t.diasN}</small>` : ''}</span></button>`).join('')}</div>` : '';
  app.innerHTML = `<header class="topo">${CENA}<div><div><h1>${oi}, ${esc(dia.eu.nome)}</h1><p>${nomeDia(dia.hoje)}, dia ${Number(dia.hoje.slice(8))}</p></div><button class="redondo" id="ouve" aria-label="Ouvir">${ic('som')}</button></div></header>` +
    (dia.folga || !l.length ? `<div class="vazio"><div class="img">${fig('sol')}</div>${dia.folga ? 'Hoje é sua folga. Bom descanso!' : 'Hoje não tem tarefa.'}</div>` :
      `<div class="passo"><span>${resp} de ${l.length}</span><span class="pontos">${l.map(t => `<i class="${t.status}"></i>`).join('')}</span></div>` +
      (resp === l.length ? `<div class="vazio" style="padding-bottom:0"><div class="img">${fig('festa')}</div>Acabou por hoje. Obrigado!</div>` : '') +
      bloco('De manhã', 'sol', l.filter(t => t.turno === 'manha')) + bloco('Durante o dia', 'relogio', l.filter(t => t.turno !== 'manha'))) +
    `<button class="recado" id="recado">${ic('mic')} Falar com ${esc(dia.administradora)}</button><button class="recado" id="falta" style="margin-top:0;background:#e8efe5">${ic('carro')} Falta comprar</button><p class="nuvem" id="nuvem"></p>${RODAPE}`;
  const falta = l.length - resp;
  $('#ouve').onclick = () => fala(`${oi}, ${dia.eu.nome}. Hoje é ${nomeDia(dia.hoje)}. ` + (dia.folga ? 'Hoje é sua folga.' : !l.length ? 'Hoje não tem tarefa.' : falta ? `${falta === 1 ? 'Falta uma tarefa' : `Faltam ${falta} tarefas`}: ${l.filter(t => t.status === 'falta').map(t => t.nome).join('. ')}. Toque na figura para começar.` : 'Você já acabou tudo. Obrigado!'));
  $$('.cartao').forEach(b => b.onclick = () => telaTarefa(b.dataset.t));
  $('#recado').onclick = () => telaRecado();
  $('#falta').onclick = () => telaRecado('compra');
  carregaFotos(); nuvem();
}

function tela(html, voltar) { naTarefa = true; largaGravacao(); app.innerHTML = `<section class="tela">${html}</section>`; scrollTo(0, 0); const v = $('#volta'); if (v) v.onclick = voltar || telaDia; carregaFotos(); }
const barra = (ouvir = 1) => `<div class="barra"><button class="voltar" id="volta" aria-label="Voltar">${ic('volta')}</button>${ouvir ? `<button class="ouvir" id="ouve">${ic('som')} Ouvir</button>` : ''}</div>`;
const grande = t => `<div class="grande">${t.foto ? `<img data-arq="${esc(t.foto)}" alt="">` : fig(t.figura)}${t.selo ? `<b class="selo">${esc(t.selo)}</b>` : ''}</div>`;

function telaTarefa(id) {
  const t = dia.tarefas.find(x => x.id === id), ps = String(t.passos || '').split('\n').filter(Boolean), respondida = t.status !== 'falta';
  tela(`${barra()}${grande(t)}<h2>${esc(t.nome)}</h2>${t.diasN > 1 ? `<p class="det"><b>Dia ${t.diaN} de ${t.diasN}</b></p>` : ''}${t.detalhe ? `<p class="det">${esc(t.detalhe)}</p>` : ''}${ps.length ? `<ol class="passos">${ps.map((p, i) => `<li><button data-p="${i}"><b>${i + 1}</b><span>${esc(p)}</span></button></li>`).join('')}</ol>` : ''}` +
    (respondida ? `<div class="fim"><div class="botao larga ${{ feito: 'verde', continua: 'azul' }[t.status] || 'verm'}">${ic({ feito: 'sim', continua: 'vai' }[t.status] || 'nao')} ${{ feito: 'Já está feito', continua: 'Continua' }[t.status] || 'Não deu'}</div><button class="botao larga claro" id="desfaz">${ic('desfaz')} Marquei errado</button></div>` :
      `<div class="dois">${longo(t) ? `<button class="botao larga azul" id="cont" style="grid-column:1/-1">${ic('vai')} Continua outro dia</button>` : ''}<button class="botao verde" id="sim">${ic('sim')}${longo(t) ? 'Terminei' : 'Feito'}</button><button class="botao verm" id="nao">${ic('nao')}Não deu</button></div>`));
  $('#ouve').onclick = () => falaTarefa(t);
  $$('[data-p]').forEach(b => b.onclick = () => fala(ps[b.dataset.p]));
  if (respondida) { $('#desfaz').onclick = () => { guarda(t, { status: 'falta', motivo: '', numero: '' }); mandar('desfazer', { data: dia.hoje, tarefa: t.id }); telaTarefa(id); }; return; }
  falaTarefa(t);
  $('#sim').onclick = () => t.pedeNumero ? telaNumero(t) : t.pedeFoto ? telaPedeFoto(t, {}) : feito(t, {});
  $('#nao').onclick = () => telaMotivo(t);
  if ($('#cont')) $('#cont').onclick = () => {
    guarda(t, { status: 'continua' });
    mandar('marcar', { data: dia.hoje, tarefa: t.id, status: 'continua', hora: agora() });
    telaPronto(t, 'continua');
  };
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
  const cont = status === 'continua', ok = status === 'feito' || cont, prox = dia.tarefas.find(x => x.status === 'falta');
  const extra = x => mandar('marcar', { data: dia.hoje, tarefa: t.id, status, hora: agora(), ...x });
  tela(`${barra(0)}<div class="ok ${ok ? '' : 'x'}"${cont ? ' style="background:var(--azul)"' : ''}>${ic(cont ? 'vai' : ok ? 'sim' : 'nao')}</div><h2>${cont ? 'Combinado, continua outro dia' : ok ? 'Muito bem!' : esc(motivo)}</h2><p class="det">${ok ? 'Quer mandar foto ou áudio?' : 'Grave um áudio explicando.'}</p><div id="anexo">${foto ? `<img class="mini" src="${foto}" alt="Foto enviada">` : ''}</div>
    <div class="dois" style="position:static;margin:0"><button class="botao azul" id="foto">${ic('foto')} Foto</button><button class="botao azul" id="mic"></button></div>
    <div class="fim"><button class="botao larga verde" id="vai">${prox ? `${ic('vai')} Próxima tarefa` : `${ic('sim')} Terminar`}</button></div>`);
  fala(cont ? 'Combinado. Continua outro dia.' : ok ? 'Muito bem!' : motivo + '. Se quiser, grave um áudio explicando.');
  $('#foto').onclick = async () => { const f = await escolheFoto(true); if (!f) return; mostraAnexo('foto', f, extra({ foto: f })); dizer('Foto enviada'); };
  botaoGravar($('#mic'), 'Áudio', d => { mostraAnexo('audio', d, extra({ audio: d })); dizer('Áudio enviado'); });
  $('#vai').onclick = () => prox ? telaTarefa(prox.id) : telaDia();
}
function telaRecado(tipo = '') {
  const c = tipo === 'compra';
  tela(`${barra()}<div class="grande">${fig(c ? 'carrinho' : 'fala')}</div><h2>${c ? 'Falta comprar' : 'Falar com ' + esc(dia.administradora)}</h2><p class="det">${c ? 'O que acabou? Fale ou tire uma foto.' : 'Algum problema? Bicho doente?'}</p><div id="anexo"></div><div class="dois"><button class="botao azul" id="foto">${ic('foto')} Foto</button><button class="botao azul" id="mic"></button></div>`);
  $('#ouve').onclick = () => fala(c ? 'O que acabou? Toque no microfone, fale, e toque de novo para parar. Ou tire uma foto.' : `Para falar com ${dia.administradora}, toque no microfone, fale, e toque de novo para parar.`); $('#ouve').click();
  $('#foto').onclick = async () => { const f = await escolheFoto(true); if (f) { mostraAnexo('foto', f, mandar('avisar', { foto: f, tipo })); dizer('Foto enviada'); } };
  botaoGravar($('#mic'), 'Áudio', d => { mostraAnexo('audio', d, mandar('avisar', { audio: d, tipo })); dizer('Recado enviado'); });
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
const EST = { feito: 'Feita', nao: 'Não feita', falta: 'Falta', sem: 'Sem resposta', folga: 'Folga', continua: 'Continua' };
const pessoa = id => p.equipe.find(x => x.id === id), prest = () => p.equipe.filter(x => x.papel !== 'adm');
/* prestadores primeiro, depois as administradoras */
const todos = () => [...prest(), ...p.equipe.filter(x => x.papel === 'adm')], rotulo = x => x.nome + (x.id === eu.id ? ' (eu)' : x.papel === 'adm' ? ' (administradora)' : '');
const opPessoas = (sel, vazio) => (vazio ? `<option value="">${vazio}</option>` : '') + todos().map(x => `<option value="${esc(x.id)}" ${x.id === sel ? 'selected' : ''}>${esc(rotulo(x))}</option>`).join('');

/* junta as tarefas da mesma figura, na ordem do dia (vacas primeiro): igual a porFigura_ no servidor */
function porFigura(l, tarefaDe = x => x) {
  const pos = {}, v = t => (t.turno === 'manha' ? 0 : 1e6) + (Number(t.ordem) || 999), c = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  [...p.tarefas, ...l.map(tarefaDe)].forEach(t => { pos[t.figura] = Math.min(v(t), pos[t.figura] ?? 1e9); });
  return [...l].sort((x, y) => { const a = tarefaDe(x), b = tarefaDe(y); return pos[a.figura] - pos[b.figura] || c(a.figura, b.figura) || v(a) - v(b) || c(a.nome, b.nome); });
}

/* ---------- datas: a mesma conta do servidor (venceEm_) ---------- */
const dow = d => utc(d).getUTCDay(), tem = (l, x) => String(l).split(',').includes(String(x));
const passaSegunda = t => ['cada', 'quinzena', 'mes', 'ano'].includes(t.repete) && !(t.repete === 'mes' && t.semanaMes) && (t.fds ? t.fds === 'segunda' : !(t.repete === 'cada' && Number(t.cada) < 7));
function certo(t, d) {
  if (t.repete === 'semana') return tem(t.dias, dow(d));
  if (t.repete === 'cada' || t.repete === 'quinzena') { const dif = t.inicio ? Math.round((utc(d) - utc(t.inicio)) / 864e5) : -1; return dif >= 0 && dif % (t.repete === 'quinzena' ? 14 : Number(t.cada) || 1) === 0; }
  if (t.repete === 'uma') return t.data === d;
  const ult = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate(), n = +d.slice(8);
  if (t.repete === 'ano') return !!t.data && t.data.slice(5, 7) === d.slice(5, 7) && d >= t.data && n === Math.min(+t.data.slice(8), ult);
  if (t.repete !== 'mes') return false;
  if (!t.semanaMes) return (!t.meses || tem(t.meses, +d.slice(5, 7))) && n === Math.min(Number(t.diaMes) || 1, ult);
  const seg = soma(d, -((dow(d) + 6) % 7));
  if (!tem(t.dias, dow(d)) || (t.meses && !tem(t.meses, +seg.slice(5, 7)))) return false;
  return t.semanaMes === 'U' ? soma(seg, 7).slice(0, 7) !== seg.slice(0, 7) : Math.ceil(+seg.slice(8) / 7) === Number(t.semanaMes);
}
function cai(t, d) {
  const s = passaSegunda(t), w = dow(d);
  return certo(t, d) ? !(s && (w === 0 || w === 6)) : w === 1 && s && (certo(t, soma(d, -1)) || certo(t, soma(d, -2)));
}
/* serviço de vários dias: qual dia do serviço cai em d (0 = não cai); igual a diaDe_ no servidor */
const diasDe = t => +(/^(\d+)d$/.exec(t.tempo || '')?.[1] || 0);
function minutosDia(h, w) {
  if (!h) return w >= 1 && w <= 5 ? 480 : 0;
  const m = x => +x.slice(0, 2) * 60 + +x.slice(3, 5);
  return h.split(';').filter(x => x.startsWith(w + '=')).flatMap(x => x.slice(2).split(',')).reduce((s, f) => s + Math.max(0, m(f.slice(6)) - m(f)), 0);
}
const horarioDe = id => p.equipe.find(x => x.id === id)?.horario || '';
/* feriados nacionais, igual a feriado_ no servidor */
const FIXOS = { '01-01': 'Ano Novo', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal' };
const santa = {};
function feriado(x) {
  if (FIXOS[x.slice(5)]) return FIXOS[x.slice(5)];
  const y = +x.slice(0, 4), q = Math.floor;
  if (!santa[y]) {
    const a = y % 19, b = q(y / 100), c = y % 100, h = (19 * a + b - q(b / 4) - q((b - q((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * q(c / 4) - h - c % 4) % 7, n = h + l - 7 * q((a + 11 * h + 22 * l) / 451) + 114;
    santa[y] = soma(`${y}-${dois(q(n / 31))}-${dois(n % 31 + 1)}`, -2);
  }
  return santa[y] === x ? 'Sexta-feira Santa' : '';
}
window.feriadoTeste = feriado;
const proximoDia = (d, h) => { for (let i = 1; i <= 7; i++) if (minutosDia(h, dow(soma(d, i))) >= 240 && !feriado(soma(d, i))) return soma(d, i); return soma(d, 1); };
function diaDe(t, d, h = horarioDe(t.pessoa)) {
  const n = diasDe(t);
  if (n <= 1) return cai(t, d) ? 1 : 0;
  for (let i = 0, ini = d; i <= n * 3 + 7; i++, ini = soma(ini, -1)) {
    if (!cai(t, ini)) continue;
    const l = [ini]; while (l.length < n) l.push(proximoDia(l.at(-1), h));
    if (l.includes(d)) return l.indexOf(d) + 1;
  }
  return 0;
}
const diasSeguidos = (t, ini) => { const l = [ini]; while (l.length < diasDe(t)) l.push(proximoDia(l.at(-1), horarioDe(t.pessoa))); return l; };
const hm = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? dois(m % 60) : ''}`;
const tempoTxt = t => diasDe(t) ? (diasDe(t) === 1 ? '1 dia' : diasDe(t) + ' dias') : hm(+t.tempo || 30);
window.caiParaTeste = cai; window.diaDeTeste = diaDe;
function proximas(t, n) { const l = []; if (t.repete === 'guardada') return l; for (let i = 0, d = p.hoje; i < 800 && l.length < n; i++, d = soma(d, 1)) if (cai(t, d)) l.push(d); return l; }
const comDia = d => `${CURTO[dow(d)].toLowerCase()} ${br(d)}${d.slice(0, 4) === p.hoje.slice(0, 4) ? '' : '/' + d.slice(2, 4)}`;
const junta = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0] || '';
const DE3 = ['1,4,7,10', '2,5,8,11', '3,6,9,12'], DE6 = ['1,7', '2,8', '3,9', '4,10', '5,11', '6,12'];
const emMeses = m => !m ? 'Todo mês' : DE3.includes(m) ? 'De 3 em 3 meses (' + junta(m.split(',').map(x => MESES[x - 1])) + ')' : DE6.includes(m) ? 'De 6 em 6 meses (' + junta(m.split(',').map(x => MESES[x - 1])) + ')' : 'Em ' + junta(m.split(',').map(x => MESES[x - 1]));
const quando = t => ({
  semana: () => t.dias === '1,2,3,4,5,6' ? 'Segunda a sábado' : t.dias === '0,1,2,3,4,5,6' ? 'Todo dia' : 'Toda ' + junta(t.dias.split(',').map(d => CURTO[d].toLowerCase())),
  cada: () => `A cada ${t.cada} dias`, quinzena: () => 'A cada 15 dias, ' + CURTO[dow(t.inicio)].toLowerCase(),
  mes: () => `${emMeses(t.meses)}, ` + (t.semanaMes ? `${t.semanaMes === 'U' ? 'última' : t.semanaMes + 'ª'} semana, ${junta(t.dias.split(',').map(d => CURTO[d].toLowerCase()))}` : 'dia ' + t.diaMes),
  ano: () => 'Todo ano, em ' + br(t.data), uma: () => 'Só em ' + br(t.data)
}[t.repete] || (() => 'Guardada, sem dia marcado'))();

const SERVIDOR = '8'; // versão do código da planilha que esta tela espera
let hora = '';
const diaAtual = () => data === p?.hoje ? '' : data; // depois da meia-noite, "hoje" anda junto
async function painel(d = data) {
  const n = ++pedido, r = await servidor('painel', { data: d });
  if (n !== pedido) return;
  p = r; data = r.data; hora = agora(); desenha();
}
async function faz(acao, dados, ok) {
  const bts = $$('button', caixa); bts.forEach(b => b.disabled = true);
  try { const r = await servidor(acao, dados); if (caixa.open) caixa.close(); await painel(); if (ok) dizer(ok); return r ?? true; }
  catch (e) { bts.forEach(b => b.disabled = false); dizer(e.message, 5000); return false; }
}
const seguro = f => f().catch(e => dizer(e.message, 5000));

function desenha() {
  largaGravacao();
  app.innerHTML = `<div class="adm">${{ dia: vDia, agenda: vAgenda, tarefas: vTarefas, compras: vCompras, equipe: vEquipe, resumo: vResumo, relatorio: vRelatorio }[aba]()}${RODAPE}</div>
    <nav class="menu"><div>${[['dia', 'dia', 'Dia'], ['agenda', 'agenda', 'Agenda'], ['tarefas', 'lista', 'Tarefas'], ['compras', 'carro', 'Compras'], ['resumo', 'pontos', 'Mais']].map(([k, i, n]) => `<button data-aba="${k}" ${aba === k || (k === 'resumo' && ['equipe', 'relatorio'].includes(aba)) ? 'aria-current="page"' : ''}>${ic(i)}${n}${k === 'compras' && nCompras() ? `<i class="bola">${nCompras()}</i>` : ''}${k === 'agenda' && p.rever?.length ? `<i class="bola">${p.rever.length}</i>` : ''}</button>`).join('')}</div></nav>`;
  const cab = $('.cab h1');
  if (cab) {
    cab.insertAdjacentHTML('beforeend', `<button class="atual" id="atual">${ic('gira')}<small>${hora}</small></button>`);
    $('#atual').onclick = async () => { $('#atual').disabled = true; await seguro(async () => { rel = null; await painel(diaAtual()); dizer('Atualizado'); }); if ($('#atual')) $('#atual').disabled = false; };
  }
  if (p.versao !== SERVIDOR) $('.adm').insertAdjacentHTML('afterbegin', '<p class="alerta" style="margin:12px 16px"><b>A planilha está com uma versão antiga.</b> Algumas mudanças não vão funcionar. No Apps Script, cole o código novo e publique uma Nova versão em Gerenciar implantações.</p>');
  $$('[data-aba]').forEach(b => b.onclick = () => { aba = b.dataset.aba; if (aba === 'agenda') modo = 'mes'; if (aba === 'relatorio') rel = null; desenha(); scrollTo(0, 0); });
  ({ dia: lDia, agenda: lAgenda, tarefas: lTarefas, compras: lCompras, equipe: lEquipe, resumo: lResumo, relatorio: lRelatorio })[aba]();
  $$('[data-som]').forEach(b => b.onclick = () => seguro(() => toca(b.dataset.som)));
  $$('[data-del]').forEach(b => b.onclick = () => {
    const f = b.dataset.tipo === 'foto';
    abreCaixa(`<h2>Apagar ${f ? 'esta foto' : 'este áudio'}?</h2><p>A resposta da tarefa continua marcada.</p><div class="acoes"><button class="bt perigo cheio" id="sm">${ic('lixo')} Apagar</button><button class="bt cheio" data-fecha>Cancelar</button></div>`);
    $('#sm').onclick = () => faz('apagarAnexo', { id: b.dataset.del }, f ? 'Foto apagada' : 'Áudio apagado');
  });
  $$('[data-ver]').forEach(b => b.onclick = () => abreCaixa(`<h2>Foto</h2><img data-arq="${esc(b.dataset.ver)}" alt="Foto enviada" style="width:100%;border-radius:14px;margin-top:10px"><div class="acoes"><button class="bt cheio" data-fecha>Fechar</button></div>`));
  carregaFotos();
}
const chipsMais = () => `<div class="aba"><button data-aba="resumo" aria-pressed="${aba === 'resumo'}">Resumo do dia</button><button data-aba="relatorio" aria-pressed="${aba === 'relatorio'}">Relatório do mês</button><button data-aba="equipe" aria-pressed="${aba === 'equipe'}">Equipe</button></div>`;
const cabDia = titulo => `<header class="cab"><h1>${titulo}</h1><div class="dia"><button id="ant" aria-label="Dia anterior">${ic('esq')}</button><strong>${data === p.hoje ? 'Hoje, ' : ''}${nomeDia(data)}, ${br(data)}</strong><button id="seg" aria-label="Próximo dia">${ic('dir')}</button></div></header>`;
const ligaDia = () => { $('#ant').onclick = () => seguro(() => painel(soma(data, -1))); $('#seg').onclick = () => seguro(() => painel(soma(data, 1))); };

/* Cada pessoa fica recolhida; só as minhas (e as sem pessoa) começam abertas. O celular lembra a escolha. */
let abertos = {};
try { abertos = JSON.parse(localStorage.abertos || '{}'); } catch { /* sem armazenamento */ }
const aberto = x => abertos[x.id] ?? (!x.id || x.id === eu.id);

const anexo = (id, tipo) => `<button class="bt" data-${tipo === 'foto' ? 'ver' : 'som'}="${esc(id)}">${tipo === 'foto' ? ic('foto') + ' Ver foto' : ic('toca') + ' Ouvir'}</button><button class="bt perigo" data-del="${esc(id)}" data-tipo="${tipo}" aria-label="Apagar ${tipo === 'foto' ? 'foto' : 'áudio'}">${ic('lixo')}</button>`;
/* "Eu compro": evita que as duas administradoras comprem a mesma coisa */
const quemCompra = c => pessoa(c.quem) ? `<small style="color:var(--mato);font-weight:600">${c.quem === eu.id ? 'Você vai comprar' : esc(nomeDe(c.quem)) + ' vai comprar'}</small>` : '';
const btCompra = c => !pessoa(c.quem) ? `<button class="bt" data-eu="${esc(c.id)}">Eu compro</button>` : c.quem === eu.id ? `<button class="bt" data-naoeu="${esc(c.id)}">Desistir</button>` : '';
const avisoLi = (a, botao, titulo) => `<li><div class="item"><div class="img">${fig(a.tipo === 'compra' ? 'carrinho' : 'fala')}</div><div><strong>${esc(titulo)}</strong><small>${br(a.data)} às ${esc(a.hora)}</small>${a.tipo === 'compra' ? quemCompra(a) : ''}</div>${a.visto === 'sim' ? '' : `<button class="bt" data-visto="${esc(a.id)}">${botao}</button>`}</div><div class="anexos">${a.audio ? anexo(a.audio, 'audio') : ''}${a.foto ? anexo(a.foto, 'foto') : ''}${a.tipo === 'compra' && a.visto !== 'sim' ? btCompra(a) : ''}</div></li>`;
const ligaVisto = () => $$('[data-visto]').forEach(b => b.onclick = () => faz('avisoVisto', { id: b.dataset.visto }));
function vDia() {
  const recados = p.avisos.filter(a => a.tipo !== 'compra');
  const c = s => p.lista.filter(t => s.includes(t.status)).length;
  const eus = p.equipe.filter(x => x.id === eu.id), outros = todos().filter(x => x.id !== eu.id);
  const grupos = [...eus, ...outros, { id: '', nome: 'Sem pessoa definida' }].map(x => ({ x, l: p.lista.filter(t => x.id ? t.pessoa === x.id : !pessoa(t.pessoa)) })).filter(g => g.l.length || (g.x.id && g.x.papel !== 'adm'));
  const linha = t => `<li><div class="lin" style="flex-wrap:nowrap"><button class="item" data-t="${esc(t.id)}">${img(t)}<div><strong>${esc(t.nome)}</strong><small>${[t.diasN > 1 && `Dia ${t.diaN} de ${t.diasN}`, t.motivo && (t.status === 'nao' ? 'Motivo: ' : '') + t.motivo, t.numero !== '' && t.numero + ' ' + t.unidade, t.hora && 'às ' + t.hora].filter(Boolean).map(esc).join(' · ') || (t.turno === 'manha' ? 'De manhã' : 'Durante o dia')}${t.status === 'falta' && t.tempo ? ' · ' + tempoTxt(t) : ''}</small></div>${t.pessoa === eu.id && t.status === 'falta' && data <= p.hoje ? '' : `<span class="est ${t.status}">${EST[t.status]}</span>`}</button>${t.pessoa === eu.id && t.status === 'falta' && data <= p.hoje ? `<button class="bt p" data-fiz="${esc(t.id)}">${ic('sim')} Feito</button>` : ''}</div>
    ${t.fotos.length || t.audios.length ? `<div class="anexos">${t.audios.map(a => anexo(a, 'audio')).join('')}${t.fotos.map(a => anexo(a, 'foto')).join('')}</div>` : ''}</li>`;
  return cabDia(esc(p.config.fazenda)) + (feriado(data) ? `<p class="feriado"><b>Feriado nacional: ${feriado(data)}.</b> O serviço deste dia é hora extra.</p>` : '') + (data < p.config.comeco ? `<p class="feriado">As tarefas começam a contar em <b>${br(p.config.comeco)}</b>.</p>` : '') + `<div class="nums"><div class="s"><b>${c(['feito', 'continua'])}</b>feitas</div><div class="n"><b>${c(['nao'])}</b>não feitas</div><div><b>${c(data < p.hoje ? ['falta', 'sem'] : ['falta', 'sem', 'folga'])}</b>${data < p.hoje ? 'sem resposta' : 'faltam'}</div></div>` +
    (recados.length ? `<section class="sec"><h2>Recados</h2><ul class="lista">${recados.map(a => avisoLi(a, 'Resolvido', a.pessoaNome)).join('')}</ul></section>` : '') +
    grupos.map(({ x, l }) => {
      const n = e => l.filter(t => e.includes(t.status)).length, f = n(['feito', 'continua']), nao = n(['nao']), sem = n(['sem']), som = l.some(t => t.audios.length), ab = aberto(x);
      return `<section class="sec" style="padding-top:12px"><div style="border:2px solid var(--linha);border-radius:18px;padding:4px 14px 12px"><button data-abre="${esc(x.id)}" aria-expanded="${ab}" style="width:100%;text-align:left;padding:10px 0 0;min-height:64px"><span style="display:flex;align-items:center;gap:12px">${x.figura ? `<span style="width:40px;height:40px;flex:none">${fig(x.figura)}</span>` : ''}<span style="flex:1"><b style="display:block;font-size:20px;line-height:1.2">${x.id === eu.id ? 'Minhas tarefas' : esc(x.nome)}</b><small>${l.length ? `${f} de ${l.length} feitas` : 'Nenhuma tarefa neste dia'}</small></span>${som ? `<span class="est" aria-label="Tem áudio">${ic('mic').replace('class="ic"', 'class="ic" style="width:20px;height:20px;display:block"')}</span>` : ''}${nao ? `<span class="est nao">${nao} não deu</span>` : ''}${sem ? `<span class="est sem">${sem} sem resposta</span>` : ''}${p.folgas.includes(x.id) ? '<span class="est">Folga</span>' : ''}<span data-seta style="flex:none;display:flex;transform:rotate(${ab ? -90 : 90}deg)">${ic('dir')}</span></span>${l.length ? `<span class="trilho"><i style="width:${f / l.length * 100}%"></i><i style="width:${nao / l.length * 100}%"></i></span>` : ''}</button>
        <div data-dentro ${ab ? '' : 'hidden'}><ul class="lista">${porFigura(l).map(linha).join('')}</ul>${x.id && data >= p.hoje ? `<button class="bt cheio" data-pes="${esc(x.id)}" style="margin-top:12px">${p.folgas.includes(x.id) ? 'Está de folga. Mudar' : 'Dar folga ou passar tarefas'}</button>` : ''}</div></div></section>`; }).join('') +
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
  ligaVisto();
  $$('.item[data-t]').forEach(b => b.onclick = () => acoesTarefa(p.lista.find(t => t.id === b.dataset.t)));
  $$('[data-pes]').forEach(b => b.onclick = () => caixaFolga(b.dataset.pes, data));
}
function acoesTarefa(t) {
  const aberta = ['falta', 'folga'].includes(t.status), x = p.tarefas.find(y => y.id === t.id);
  const amanha = soma(p.hoje, 1), sug = utc(amanha).getUTCDay() === 0 ? soma(amanha, 1) : amanha;
  abreCaixa(`<h2>${esc(t.nome)}</h2><p>${esc(t.detalhe)}</p>` +
    (aberta && data >= p.hoje ? `<label class="campo"><span>Quem faz neste dia</span><select id="para">${opPessoas(t.pessoa, 'Sem pessoa definida')}</select></label><div class="acoes"><button class="bt p cheio" id="passa">Trocar só neste dia</button><button class="bt cheio" id="tira">Tirar só deste dia</button></div>` : '') +
    (data <= p.hoje && t.status !== 'feito' && t.pessoa ? `${t.pedeNumero ? `<label class="campo"><span>Quantidade (${esc(t.unidade)})</span><input type="number" id="qt" min="0" inputmode="numeric"></label>` : ''}<div class="acoes"><button class="bt cheio" id="marca">${ic('sim')} ${longo(t) ? 'Terminou' : 'Marcar como feita'}</button>${longo(t) && aberta ? `<button class="bt cheio" id="cont">${ic('vai')} Continua outro dia</button>` : ''}</div>` : '') +
    (data <= p.hoje && aberta && t.pessoa ? `<label class="campo"><span>Não deu para fazer? Motivo</span><select id="mot">${MOTIVOS.map(m => `<option>${m[1]}</option>`).join('')}</select></label><div class="acoes"><button class="bt cheio" id="naod">${ic('nao')} Marcar como não feita</button></div>` : '') +
    (data === p.hoje && ['feito', 'nao', 'continua'].includes(t.status) ? `<div class="acoes"><button class="bt cheio" id="desm">${ic('desfaz')} Desmarcar</button></div>` : '') +
    (x ? `<label class="campo"><span>Outro dia</span><input type="date" id="outro" value="${sug}" min="${p.hoje}"></label><div id="cabe"></div><div class="acoes">${aberta ? '<button class="bt cheio" id="mv">Passar para esse dia</button>' : ''}<button class="bt cheio" id="ag">Fazer também nesse dia</button><button class="bt cheio" id="ed">Mudar a tarefa</button></div>` : '') +
    `<div class="acoes"><button class="bt cheio" data-fecha>Fechar</button></div>`);
  const l = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  l('passa', () => faz('ajustar', { data, tipo: 'passar', tarefa: t.id, pessoa: $('#para').value }, 'Pessoa trocada neste dia'));
  l('tira', () => faz('ajustar', { data, tipo: 'tirar', tarefa: t.id }, 'Tarefa tirada deste dia'));
  l('marca', () => faz('marcar', { data, tarefa: t.id, status: 'feito', pessoa: t.pessoa, numero: $('#qt')?.value }, 'Marcada como feita'));
  l('naod', () => faz('marcar', { data, tarefa: t.id, status: 'nao', pessoa: t.pessoa, motivo: $('#mot').value }, 'Marcada como não feita'));
  l('cont', () => faz('marcar', { data, tarefa: t.id, status: 'continua', pessoa: t.pessoa }, 'Continua outro dia'));
  l('desm', () => faz('desfazer', { data, tarefa: t.id }, 'Desmarcada'));
  if (x) ligaCabe(x, () => t.pessoa);
  l('ag', () => faz('agendar', { tarefa: t.id, data: $('#outro').value, pessoa: t.pessoa }, 'Marcada para ' + br($('#outro').value || p.hoje)));
  l('mv', () => faz('mover', { tarefa: t.id, de: data, para: $('#outro').value, pessoa: t.pessoa }, 'Passou para ' + br($('#outro').value || p.hoje)));
  l('ed', () => { caixa.close(); formTarefa(x); });
}

/* ---------- agenda ---------- */
let modo = 'mes', ref = null, quemA = '', ideias = [];
/* o que se repete quase todo dia é a rotina: entra nas horas, mas não aparece item por item */
const diaria = t => (t.repete === 'semana' && t.dias.split(',').length >= 5) || (t.repete === 'cada' && Number(t.cada) === 1);
const NIVEL = ['Sem tarefas', 'Tranquilo', 'Cheio', 'Passou do horário', 'Feriado com serviço'];
function noDia(d, so = quemA) {
  if (d < (p.config.comeco || '')) return [];
  const aj = (p.ajustes || []).filter(a => a.data === d);
  return p.tarefas.map(t => {
    const k = diaDe(t, d); if (!k) return null;
    const a = aj.find(x => x.tarefa === t.id && x.tipo !== 'folga'); if (a?.tipo === 'tirar') return null;
    const quem = a?.tipo === 'passar' ? a.pessoa : t.pessoa;
    return { t, k, quem, a, folga: aj.some(x => x.tipo === 'folga' && x.pessoa === quem) };
  }).filter(x => x && (!so || x.quem === so));
}
/* Horas de uma pessoa: soma os serviços curtos; o de dia inteiro ocupa tudo o que sobra depois da rotina */
function horas(l, quem, d) {
  const x = pessoa(quem), livre = x && x.papel !== 'adm' ? minutosDia(x.horario, dow(d)) : 480;
  const min = f => l.filter(y => !diasDe(y.t) && f(y.t)).reduce((s, y) => s + (+y.t.tempo || 30), 0), inteiro = l.filter(y => diasDe(y.t)).length;
  const rotina = min(diaria), resto = min(t => !diaria(t)), cheio = livre || 480;
  const usa = inteiro ? Math.max(cheio, rotina) + (inteiro - 1) * cheio + resto : rotina + resto;
  return { quem, usa, livre, n: !l.length ? 0 : !livre || usa > livre + 15 ? 3 : usa > livre * .75 ? 2 : 1 }; // 15 min de tolerância
}
function carga(d, so) {
  const l = noDia(d, so), extra = l.filter(x => !diaria(x.t));
  const por = [...new Set(l.map(x => x.quem))].map(q => ({ f: feriado(d), ...horas(l.filter(x => x.quem === q), q, d), folga: l.some(x => x.quem === q && x.folga) }));
  const f = feriado(d);
  return { l, extra, por, f, n: f && l.length ? 4 : Math.max(0, ...por.map(x => x.n)) };
}
const txtHoras = x => x.f ? `${hm(x.usa)} de hora extra` : x.livre ? `${hm(x.usa)} de ${hm(x.livre)}` : `não trabalha neste dia (${hm(x.usa)} de serviço)`;
const segunda = d => soma(d, -((dow(d) + 6) % 7)), somaMes = (d, n) => { const x = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1 + n, 1)); return x.toISOString().slice(0, 10); };
const MESLONGO = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const nomeDe = id => pessoa(id)?.nome || 'Sem pessoa';

/* Como fica o dia desta pessoa se a tarefa entrar nele (sem contar a própria tarefa duas vezes) */
const comTarefa = (t, quem, d) => horas([...noDia(d, quem).filter(x => x.t.id !== t.id && x.quem === quem), { t, quem }], quem, d);
function avisoCabe(t, quem, d) {
  if (!quem || !d || d < p.hoje || pessoa(quem)?.papel === 'adm') return '';
  const c = comTarefa(t, quem, d), fe = feriado(d); if (c.n < 3 && !fe) return '';
  let op = ''; for (let i = 1; i <= 21 && !op; i++) if (!feriado(soma(d, i)) && comTarefa(t, quem, soma(d, i)).n < 3) op = soma(d, i);
  return `<div class="alerta"><b>${esc(nomeDe(quem))}, ${comDia(d)}:</b> ${fe ? `feriado nacional (${fe}). Pode marcar, mas é hora extra: combine antes.` : c.livre ? `com esta tarefa fica ${hm(c.usa)} de serviço para ${hm(c.livre)} de trabalho.` : 'não trabalha neste dia.'}${op ? ` <button type="button" class="bt" data-op="${op}">Usar ${comDia(op)}</button>` : ''}</div>`;
}
function ligaCabe(t, quem) {
  const f = () => { $('#cabe').innerHTML = avisoCabe(t, quem(), $('#outro').value); const b = $('#cabe [data-op]'); if (b) b.onclick = () => { $('#outro').value = b.dataset.op; f(); }; };
  $('#outro').onchange = f; f();
}

/* Para cada dia que passou do horário, procura na mesma semana um dia em que o serviço caiba */
function sugere(dias) {
  const r = [], ja = new Set();
  for (const d of dias) {
    if (d < p.hoje || feriado(d)) continue;
    const c = carga(d);
    for (const x of c.por) {
      if (x.n < 3 || r.length >= 4 || !x.quem) continue;
      const meus = c.l.filter(y => y.quem === x.quem);
      if (!x.livre) { const k = x.quem + dow(d); if (!ja.has(k)) { ja.add(k); r.push({ d, quem: x.quem, fora: meus.length }); } continue; }
      const cand = c.extra.filter(y => y.quem === x.quem && !ja.has(y.t.id) && diasDe(y.t) <= 1 && !(y.t.repete === 'semana' && y.t.dias.includes(',')))
        .sort((a, b) => (a.t.turno === 'manha') - (b.t.turno === 'manha') || (a.t.repete === 'semana') - (b.t.repete === 'semana') || (+b.t.tempo || 999) - (+a.t.tempo || 999));
      for (const y of cand) {
        const op = [0, 1, 2, 3, 4, 5].map(i => soma(segunda(d), i)).filter(e => e !== d && e >= p.hoje && !feriado(e) && !noDia(e, x.quem).some(z => z.folga)).map(e => ({ e, c: comTarefa(y.t, x.quem, e) }))
          .filter(o => o.c.n < 3).sort((a, b) => a.c.usa / a.c.livre - b.c.usa / b.c.livre)[0];
        if (op) { ja.add(y.t.id); r.push({ d, quem: x.quem, t: y.t, para: op.e, sempre: y.t.repete === 'semana', h: x }); break; }
      }
    }
  }
  return r;
}
const linhaA = (x, d) => `<li><${d >= p.hoje ? `button data-ta="${esc(x.t.id)}"` : 'div'} class="item">${img(x.t)}<div><strong>${esc(x.t.nome)}</strong><small>${x.t.turno === 'manha' ? 'De manhã' : 'Durante o dia'}${diaria(x.t) ? ', rotina' : ''} · ${diasDe(x.t) > 1 ? `dia ${x.k} de ${diasDe(x.t)}` : tempoTxt(x.t)}</small></div>${d >= p.hoje ? ic('dir') : ''}</${d >= p.hoje ? 'button' : 'div'}></li>`;
const barraH = x => `<span class="ph"><span>${esc(nomeDe(x.quem))}${x.folga ? ' (folga)' : ''}: ${txtHoras(x)}</span><span class="trilho" style="margin:4px 0 0;background:#0002"><i style="width:${Math.min(100, x.livre ? x.usa / x.livre * 100 : 100)}%;background:${x.n === 3 ? 'var(--nao)' : 'var(--mato)'}"></i></span></span>`;

const horaCurta = c => { const x = [...c.por].sort((a, b) => b.n - a.n || b.usa - a.usa)[0]; return x.usa < 60 ? x.usa + 'm' : Math.round(x.usa / 60) + 'h'; };
function vAgenda() {
  ref ||= p.hoje;
  const ini = modo === 'semana' ? segunda(ref) : ref.slice(0, 7) + '-01', ano = ref.slice(0, 4);
  const titulo = modo === 'semana' ? `${br(ini)} a ${br(soma(ini, 6))}` : modo === 'mes' ? `${MESLONGO[ref.slice(5, 7) - 1]} de ${ano}` : ano;
  let corpo = '', dias = [];
  if (modo === 'semana') {
    dias = [0, 1, 2, 3, 4, 5, 6].map(i => soma(ini, i));
    corpo = `<div class="sem">${dias.map(d => { const c = carga(d); return `<button data-d="${d}" class="n${c.n}${d === p.hoje ? ' hoje' : ''}"><span class="q"><b>${CURTO[dow(d)]}</b>${br(d)}</span><span class="o"><b>${c.f ? 'Feriado: ' + c.f : NIVEL[c.n]}</b>${c.por.map(barraH).join('')}${c.extra.length ? `<span style="margin-top:6px">${c.extra.map(x => esc(x.t.nome) + (diasDe(x.t) > 1 ? ` (dia ${x.k} de ${diasDe(x.t)})` : '')).join(', ')}</span>` : ''}</span></button>`; }).join('')}</div>`;
  } else if (modo === 'mes') {
    for (let d = ini; d.slice(0, 7) === ini.slice(0, 7); d = soma(d, 1)) dias.push(d);
    corpo = `<div class="mes">${[1, 2, 3, 4, 5, 6, 0].map(d => `<span>${CURTO[d]}</span>`).join('')}${'<i></i>'.repeat((dow(ini) + 6) % 7)}${dias.map(d => { const c = carga(d); return `<button data-d="${d}" class="n${c.n}${d === p.hoje ? ' hoje' : ''}${c.f ? ' fer' : ''}" aria-label="${nomeDia(d)}, ${br(d)}: ${c.f ? 'feriado, ' + c.f + ', ' : ''}${NIVEL[c.n]}">${+d.slice(8)}<b>${c.l.length ? horaCurta(c) : ''}</b></button>`; }).join('')}</div>
      <div class="leg">${NIVEL.map((n, i) => `<span><i class="n${i}"></i>${n}</span>`).join('')}</div><p class="dica">${quemA ? 'As horas de serviço do dia, com a rotina.' : 'As horas da pessoa mais ocupada no dia, com a rotina.'}</p>${dias.filter(feriado).map(d => `<p class="dica"><b>${br(d)}, ${nomeDia(d)}:</b> feriado nacional, ${feriado(d)}</p>`).join('')}`;
  } else {
    const raras = p.tarefas.filter(t => ['mes', 'ano', 'uma'].includes(t.repete) && !/^c\d{8}_/.test(t.id) && (!quemA || t.pessoa === quemA));
    corpo = MESLONGO.map((m, i) => {
      const linhas = [];
      raras.forEach(t => { const ds = []; for (let d = `${ano}-${dois(i + 1)}-01`; +d.slice(5, 7) === i + 1; d = soma(d, 1)) if (diaDe(t, d)) ds.push(d); if (ds.length) linhas.push({ t, ds }); });
      linhas.sort((a, b) => a.ds[0] < b.ds[0] ? -1 : 1);
      return `<h2 style="margin-top:22px">${m}</h2>${linhas.length ? `<ul class="lista">${linhas.map(({ t, ds }) => `<li><button class="item" data-d="${ds[0]}">${img(t)}<div><strong>${esc(t.nome)}</strong><small>${junta(ds.map(d => CURTO[dow(d)].toLowerCase() + ' ' + +d.slice(8)))} · ${esc(nomeDe(t.pessoa))}</small></div>${ic('dir')}</button></li>`).join('')}</ul>` : '<p class="dica">Nada além da rotina.</p>'}`;
    }).join('');
  }
  ideias = modo === 'ano' ? [] : sugere(dias);
  const cheios = dias.filter(d => d >= p.hoje && carga(d).n === 3).length;
  return `<header class="cab"><h1>Agenda</h1><div class="dia"><button id="ant" aria-label="Anterior">${ic('esq')}</button><strong>${titulo}</strong><button id="seg" aria-label="Próximo">${ic('dir')}</button></div></header>
    <div class="aba">${[['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, n]) => `<button data-modo="${k}" aria-pressed="${modo === k}">${n}</button>`).join('')}</div>
    ${p.rever?.length ? `<section class="sec"><h2>Para rever</h2>${p.rever.map(r => `<div class="ideia"><p>${esc(r.texto)}</p><div class="chips">${r.dia === '' ? '' : `<button class="bt p" data-verR="${esc(r.id)}">Ver o dia</button>`}<button class="bt" data-okR="${esc(r.id)}">${ic('sim')} Já revi</button></div></div>`).join('')}</section>` : ''}
    <div class="sec"><label class="campo" style="margin:0 0 16px"><span>Mostrar serviço de</span><select id="quemA">${opPessoas(quemA, 'Todos')}</select></label>${corpo}</div>
    ${modo === 'ano' ? '' : `<section class="sec"><h2>Sugestões</h2>${ideias.map((s, i) => s.fora ? `<div class="ideia"><p><b>${esc(nomeDe(s.quem))}</b> não trabalha ${['no', 'na', 'na', 'na', 'na', 'na', 'no'][dow(s.d)]} ${nomeDia(s.d)}, mas tem ${s.fora === 1 ? '1 tarefa' : s.fora + ' tarefas'}. Quem faz?</p><select id="quemD${i}" aria-label="Quem faz">${todos().filter(o => o.id !== s.quem).map(o => `<option value="${esc(o.id)}">${esc(rotulo(o))}</option>`).join('')}</select><button class="bt p cheio" data-dia="${i}">Passar ${['todo', 'toda', 'toda', 'toda', 'toda', 'toda', 'todo'][dow(s.d)]} ${nomeDia(s.d)}</button><button class="bt cheio" data-ideia="${i}">Ver as tarefas</button></div>` : `<div class="ideia"><p><b>${esc(nomeDe(s.quem))}</b> passou do horário ${s.sempre ? `na ${nomeDia(s.d)}` : `em ${br(s.d)} (${nomeDia(s.d)})`}: ${txtHoras(s.h)}. Passe <b>${esc(s.t.nome)}</b> para ${s.sempre ? `toda ${nomeDia(s.para)}` : `${nomeDia(s.para)}, ${br(s.para)}`}.</p><button class="bt p cheio" data-ideia="${i}">${s.sempre ? 'Mudar sempre' : 'Mudar só desta vez'}</button></div>`).join('') || `<p class="dica">${cheios ? 'Há dias que passaram do horário, mas não achei outro dia na mesma semana. Veja se dá para passar para outra pessoa.' : 'Tudo cabe no horário de trabalho neste período.'}</p>`}${ideias.length ? '<p class="dica">Os tempos são estimativas: corrija em cada tarefa. Antes de mudar, veja se um serviço não depende do outro.</p>' : ''}</section>`}
    <form class="sec" id="fr"><label class="campo" style="margin:0"><span>Anotar para rever depois</span><input id="rev" maxlength="200" placeholder="Ex.: mudar o dia do curral" autocomplete="off"></label><div class="acoes" style="margin-top:10px"><button class="bt cheio">${ic('mais')} Anotar</button></div></form>`;
}
function lAgenda() {
  const anda = n => { ref = modo === 'semana' ? soma(ref, 7 * n) : somaMes(ref, modo === 'mes' ? n : 12 * n); desenha(); };
  $('#ant').onclick = () => anda(-1); $('#seg').onclick = () => anda(1);
  $$('[data-modo]').forEach(b => b.onclick = () => { modo = b.dataset.modo; desenha(); });
  $('#quemA').onchange = e => { quemA = e.target.value; desenha(); };
  $$('[data-dia]').forEach(b => b.onclick = () => { const s = ideias[b.dataset.dia]; b.disabled = true; faz('passarDia', { de: s.quem, para: $('#quemD' + b.dataset.dia).value, dia: String(dow(s.d)) }, 'Tarefas passadas').then(ok => { if (!ok) b.disabled = false; }); });
  $$('[data-verR]').forEach(b => b.onclick = () => {
    const r = p.rever.find(x => x.id === b.getAttribute('data-verR'));
    ref = p.hoje; while (String(dow(ref)) !== r.dia) ref = soma(ref, 1);
    modo = 'semana'; quemA = pessoa(r.pessoa) ? r.pessoa : ''; const d = ref; desenha(); $(`[data-d="${d}"]`)?.scrollIntoView({ block: 'center' });
  });
  $$('[data-okR]').forEach(b => b.onclick = () => { b.disabled = true; faz('revisto', { id: b.getAttribute('data-okR') }, 'Tirado da lista'); });
  $('#fr').onsubmit = e => { e.preventDefault(); const b = $('#fr button'); b.disabled = true; faz('anotarRever', { texto: $('#rev').value }, 'Anotado').then(ok => { if (!ok) b.disabled = false; }); };
  $$('[data-ideia]').forEach(b => b.onclick = () => {
    const s = ideias[b.dataset.ideia];
    if (s.fora) { aba = 'dia'; abertos[s.quem] = true; seguro(() => painel(s.d)); return scrollTo(0, 0); }
    if (s.sempre) faz('salvarTarefa', { ...s.t, dias: String(dow(s.para)) }, `Agora é toda ${nomeDia(s.para)}`);
    else faz('mover', { tarefa: s.t.id, de: s.d, para: s.para, pessoa: s.quem }, 'Passou para ' + br(s.para));
  });
  $$('[data-d]').forEach(b => b.onclick = () => janelaDia(b.dataset.d));
}
/* Janela do dia: tudo se resolve aqui, sem sair da agenda */
function janelaDia(d, aviso) {
  const c = carga(d), por = c.por.map(x => ({ x, l: porFigura(c.l.filter(y => y.quem === x.quem), y => y.t) }));
  const antes = d < (p.config.comeco || '');
  abreCaixa(`<h2>${nomeDia(d)}, ${br(d)}</h2><p>${antes ? `As tarefas começam a contar em ${br(p.config.comeco)}.` : c.f ? `<b>Feriado nacional: ${c.f}.</b> ${c.l.length ? 'O serviço deste dia é hora extra.' : 'Dá para marcar tarefas, mas é hora extra.'}` : NIVEL[c.n]}</p>${d >= p.hoje && c.l.length ? '<p class="dica">Toque na tarefa para mudar.</p>' : ''}${por.map(({ x, l }) => `<div style="margin-top:16px">${barraH(x)}<ul class="lista">${l.map(y => linhaA(y, d)).join('')}</ul></div>`).join('')}<div class="acoes">${d >= p.hoje && !antes ? '<button class="bt p cheio" id="novaD">Nova tarefa neste dia</button><button class="bt cheio" id="folD">Dar folga ou passar tarefas</button>' : ''}<button class="bt cheio" id="vaiD">Abrir este dia</button><button class="bt cheio" data-fecha>Fechar</button></div>`);
  $('#vaiD').onclick = () => { caixa.close(); aba = 'dia'; seguro(() => painel(d)); scrollTo(0, 0); };
  if ($('#novaD')) $('#novaD').onclick = () => { caixa.close(); formTarefa({ repete: 'uma', data: d }, m => janelaDia(d, m)); };
  if ($('#folD')) $('#folD').onclick = () => caixaFolga(quemA && pessoa(quemA)?.papel !== 'adm' ? quemA : prest()[0]?.id, d, m => janelaDia(d, m));
  $$('[data-ta]', caixa).forEach(b => b.onclick = () => mudaNaAgenda(c.l.find(x => x.t.id === b.dataset.ta), d));
  if (aviso) dizer(aviso);
}
const respondida = (id, d) => d === p.data && p.lista.some(t => t.id === id && !['falta', 'folga'].includes(t.status));
/* Várias mudanças seguidas no servidor e uma só atualização da tela */
async function fazTudo(lista, ok, volta) {
  const bts = $$('button', caixa); bts.forEach(b => b.disabled = true);
  try { for (const [acao, dados] of lista) await servidor(acao, dados); await painel(); if (caixa.open) caixa.close(); volta ? volta(ok) : dizer(ok); return true; }
  catch (e) { bts.forEach(b => b.disabled = false); dizer(e.message, 5000); return false; }
}
function mudaNaAgenda(x, d) {
  const t = p.tarefas.find(y => y.id === x.t.id), unica = t.repete === 'uma', volta = m => janelaDia(d, m);
  if (respondida(t.id, d)) return dizer('Esta tarefa já foi respondida. Toque em Abrir este dia.', 5000);
  abreCaixa(`<h2>${esc(t.nome)}</h2><p>${nomeDia(d)}, ${br(d)}${unica ? '' : ' · ' + esc(quando(t))}</p>
    <label class="campo"><span>Quem faz</span><select id="mq">${opPessoas(x.quem, 'Sem pessoa definida')}</select></label>
    <label class="campo"><span>Dia</span><input type="date" id="md" value="${d}" min="${p.hoje}"></label>
    ${unica ? '' : `<fieldset id="mv" hidden><legend>Esta mudança vale</legend><div class="chips"><label><input type="radio" name="vale" value="dia" checked><span>Só neste dia</span></label><label><input type="radio" name="vale" value="sempre"><span>Sempre</span></label></div></fieldset>`}
    <label class="campo"><span>Quanto tempo leva</span><select id="mt">${opTempo(t.tempo || '30')}</select>${unica ? '' : '<small>O tempo vale para todos os dias desta tarefa.</small>'}</label><div id="cabe"></div>
    <div class="acoes"><button class="bt p cheio" id="ms">Salvar</button><button class="bt cheio" id="mf">Mudar nome, foto ou repetição</button><button class="bt perigo cheio" id="mx">Tirar só deste dia</button><button class="bt cheio" id="mb">Voltar</button></div>`);
  const ve = () => {
    const q = $('#mq').value, nd = $('#md').value, tp = $('#mt').value, mexeu = q !== x.quem || nd !== d;
    if ($('#mv')) $('#mv').hidden = !mexeu;
    $('#cabe').innerHTML = mexeu || tp !== t.tempo ? avisoCabe({ ...t, tempo: tp }, q, nd) : '';
    const b = $('#cabe [data-op]'); if (b) b.onclick = () => { $('#md').value = b.dataset.op; ve(); };
  };
  ['mq', 'md', 'mt'].forEach(i => $('#' + i).onchange = ve);
  $('#mb').onclick = () => volta();
  $('#mf').onclick = () => { caixa.close(); formTarefa(t, volta); };
  $('#mx').onclick = () => fazTudo([['ajustar', { data: d, tipo: 'tirar', tarefa: t.id }]], 'Tarefa tirada deste dia', volta);
  $('#ms').onclick = () => {
    const q = $('#mq').value, nd = $('#md').value, tp = $('#mt').value, P = q !== x.quem, D = nd !== d, T = tp !== (t.tempo || '30');
    const sempre = !unica && $('[name=vale]:checked', caixa).value === 'sempre', novo = { ...t, tempo: tp, fds: passaSegunda(t) ? 'segunda' : 'nao' }, l = [];
    if (!P && !D && !T) return volta();
    if (!nd || nd < p.hoje) return dizer('Escolha um dia de hoje em diante.');
    let salva = T;
    if (unica || sempre) {
      if (P) { novo.pessoa = q; salva = true; if (x.a && !D) l.push(['ajustar', { data: d, tipo: 'passar', tarefa: t.id, pessoa: q }]); }
      if (D && unica && x.k === 1) { novo.data = nd; salva = true; }
      else if (D && unica) l.push(['mover', { tarefa: t.id, de: d, para: nd, pessoa: q }]);
      else if (D && t.repete === 'semana') {
        if (tem(t.dias, dow(nd))) return dizer(dow(nd) === dow(d) ? 'É o mesmo dia da semana. Escolha “Só neste dia”.' : `Esta tarefa já acontece ${['no', 'na', 'na', 'na', 'na', 'na', 'no'][dow(nd)]} ${nomeDia(nd)}.`, 5000);
        novo.dias = [...t.dias.split(',').filter(w => +w !== dow(d)), String(dow(nd))].sort().join(','); salva = true;
      } else if (D && ['cada', 'quinzena'].includes(t.repete) && x.k === 1) {
        const certa = [d, soma(d, -1), soma(d, -2)].find(e => certo(t, e)); novo.inicio = soma(t.inicio, Math.round((utc(nd) - utc(certa)) / 864e5)); salva = true;
      } else if (D) { caixa.close(); formTarefa(novo, volta); return dizer('Escolha abaixo a nova repetição e salve.', 5000); }
    } else if (D) l.push(['mover', { tarefa: t.id, de: d, para: nd, pessoa: q }]);
    else if (P) l.push(['ajustar', { data: d, tipo: 'passar', tarefa: t.id, pessoa: q }]);
    if (salva) l.unshift(['salvarTarefa', novo]);
    fazTudo(l, D ? (sempre ? 'Mudou de dia' : 'Passou para ' + comDia(nd)) : 'Salvo', volta);
  };
}

/* Folga de um ou mais dias, já escolhendo quem faz cada tarefa */
const diasTxt = ds => ds.length === 1 ? comDia(ds[0]) : `${ds.length} dias, de ${br(ds[0])} a ${br(ds.at(-1))}`;
function caixaFolga(id, d0, volta) {
  const temFolga = d => (p.ajustes || []).some(a => a.tipo === 'folga' && a.data === d && a.pessoa === id);
  let tipo = 'folga', de = d0, ate = d0, itens = [], esc1 = {};
  /* se já está de folga, mostra o período inteiro (dias sem trabalho no meio não quebram) */
  const seguidos = () => {
    if (!temFolga(d0)) return [];
    const r = [d0], h = horarioDe(id);
    for (const s of [-1, 1]) for (let d = soma(d0, s), v = 0; d >= p.hoje && v < 4; d = soma(d, s)) { if (temFolga(d)) { r.push(d); v = 0; } else if (minutosDia(h, dow(d))) break; else v++; }
    return r.sort();
  };
  const junta1 = () => {
    itens = [];
    for (let d = de; d && d <= ate && itens.length < 200; d = soma(d, 1)) for (const x of noDia(d, '')) {
      const cobre = x.a?.de === 'folga:' + id;
      if ((x.quem !== id && !cobre) || respondida(x.t.id, d)) continue;
      let i = itens.find(y => y.t.id === x.t.id); if (!i) itens.push(i = { t: x.t, ds: [], atual: cobre ? (x.quem === id ? '-' : x.quem) : '' });
      i.ds.push(d);
    }
    itens = porFigura(itens, i => i.t);
    itens.forEach(i => { if (esc1[i.t.id] === undefined) esc1[i.t.id] = i.atual || (temFolga(d0) ? '-' : ''); });
  };
  const outras = () => todos().filter(o => o.id !== id && !(p.ajustes || []).some(a => a.tipo === 'folga' && a.pessoa === o.id && a.data >= de && a.data <= ate));
  const podeDia = i => i.ds.length === 1 && !diaria(i.t) && diasDe(i.t) <= 1;
  const barras = () => {
    const h = outras().map(o => {
      const meus = itens.filter(i => esc1[i.t.id] === o.id); if (!meus.length) return '';
      const pior = [...new Set(meus.flatMap(i => i.ds))].map(d => ({ d, f: feriado(d), ...horas([...noDia(d, o.id).filter(x => !meus.some(i => i.t.id === x.t.id)), ...meus.filter(i => i.ds.includes(d)).map(i => ({ t: i.t, quem: o.id }))], o.id, d) })).sort((a, b) => b.n - a.n || b.usa - a.usa)[0];
      return `<div style="margin-top:12px">${barraH(pior)}<small style="color:${pior.n === 3 && o.papel !== 'adm' ? 'var(--nao)' : 'var(--cinza)'}">${pior.n === 3 && o.papel !== 'adm' ? 'Passa do horário em ' : 'Dia mais cheio: '}${comDia(pior.d)}</small></div>`;
    }).join('');
    $('#fb').innerHTML = h ? '<h2 style="margin-top:20px">Como fica o dia de quem cobre</h2>' + h : '';
  };
  const pinta = () => {
    junta1();
    const x = pessoa(id), folga = tipo === 'folga', op = (i, v) => (v ? `<option value="">${folga ? 'Escolha quem faz' : 'Continua com ' + esc(x.nome)}</option>` : '') + outras().map(o => `<option value="${esc(o.id)}" ${i && esc1[i.t.id] === o.id ? 'selected' : ''}>${esc(rotulo(o))}</option>`).join('');
    const y = caixa.open ? caixa.scrollTop : 0, seg = seguidos();
    abreCaixa(`<h2>Folga ou troca de tarefas</h2>
      <label class="campo"><span>De quem</span><select id="fq">${prest().concat(x.papel === 'adm' ? [x] : []).map(o => `<option value="${esc(o.id)}" ${o.id === id ? 'selected' : ''}>${esc(rotulo(o))}</option>`).join('')}</select></label>
      ${seg.length ? `<p class="alerta" style="background:#e8efe5;color:inherit"><b>Já está de folga:</b> ${diasTxt(seg)}.</p><div class="acoes"><button class="bt cheio" id="ft">Tirar a folga ${seg.length > 1 ? 'só de ' + comDia(d0) : ''}</button>${seg.length > 1 ? '<button class="bt cheio" id="fta">Tirar a folga inteira</button>' : ''}</div><p class="dica">As tarefas voltam para ${esc(x.nome)}. O que foi para outro dia continua lá.</p>` : ''}
      <fieldset><legend>O que é</legend><div class="chips"><label><input type="radio" name="ftipo" value="folga" ${folga ? 'checked' : ''}><span>Folga</span></label><label><input type="radio" name="ftipo" value="passar" ${folga ? '' : 'checked'}><span>Só passar tarefas</span></label></div></fieldset>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="campo"><span>Do dia</span><input type="date" id="fde" value="${de}" min="${p.hoje}"></label><label class="campo"><span>Até o dia</span><input type="date" id="fat" value="${ate}" min="${de}"></label></div>
      ${itens.length ? `<label class="campo"><span>Passar todas para</span><select id="ftd"><option value="">Escolher uma por uma</option>${op(null)}<option value="-">Ninguém, não fazer</option></select></label>
      <ul class="lista" style="margin-top:14px">${itens.map(i => `<li><div class="item">${img(i.t)}<div><strong>${esc(i.t.nome)}</strong><small>${tempoTxt(i.t)}${de === ate ? '' : ' · ' + diasTxt(i.ds)}</small></div></div><select data-fi="${esc(i.t.id)}" aria-label="Quem faz ${esc(i.t.nome)}" style="margin-top:8px">${op(i, true)}${podeDia(i) ? `<option value="dia" ${/^dia/.test(esc1[i.t.id]) ? 'selected' : ''}>Fazer em outro dia</option>` : ''}<option value="-" ${esc1[i.t.id] === '-' ? 'selected' : ''}>Ninguém, não fazer</option></select>${/^dia/.test(esc1[i.t.id]) && podeDia(i) ? `<input type="date" data-fd="${esc(i.t.id)}" min="${p.hoje}" value="${esc(esc1[i.t.id].slice(3))}" aria-label="Que dia" style="margin-top:8px">` : ''}</li>`).join('')}</ul><div id="fb"></div>` : '<p class="dica">Não há tarefas para passar nesse período.</p>'}
      <div class="acoes"><button class="bt p cheio" id="fs">${folga ? 'Salvar folga' : 'Passar tarefas'}</button><button class="bt cheio" id="fv">${volta ? 'Voltar' : 'Fechar'}</button></div>`);
    caixa.scrollTop = y; if (itens.length) barras();
    $('#fq').onchange = e => { id = e.target.value; esc1 = {}; pinta(); };
    $$('[name=ftipo]', caixa).forEach(r => r.onchange = () => { tipo = r.value; pinta(); });
    $('#fde').onchange = e => { if (!e.target.value) return; de = e.target.value < p.hoje ? p.hoje : e.target.value; if (ate < de) ate = de; if (ate > soma(de, 30)) ate = soma(de, 30); pinta(); };
    $('#fat').onchange = e => { if (!e.target.value) return; ate = e.target.value < de ? de : e.target.value; if (ate > soma(de, 30)) { ate = soma(de, 30); pinta(); return dizer('Marque até 31 dias de cada vez.'); } pinta(); };
    if ($('#ftd')) $('#ftd').onchange = e => { if (!e.target.value) return; const v = e.target.value; itens.forEach(i => esc1[i.t.id] = v); pinta(); };
    $$('[data-fi]', caixa).forEach(s => s.onchange = () => { const k = s.dataset.fi, era = /^dia/.test(esc1[k]); esc1[k] = s.value; if (era || s.value === 'dia') pinta(); else barras(); });
    $$('[data-fd]', caixa).forEach(s => s.onchange = () => { esc1[s.dataset.fd] = 'dia' + s.value; });
    $('#fv').onclick = () => volta ? volta() : caixa.close();
    const tira = datas => fazTudo([['folga', { pessoa: id, datas, sim: false }]], 'Folga retirada', volta);
    if ($('#ft')) $('#ft').onclick = () => tira([d0]);
    if ($('#fta')) $('#fta').onclick = () => tira(seg);
    $('#fs').onclick = () => {
      const val = i => /^dia/.test(esc1[i.t.id]) && !podeDia(i) ? '' : esc1[i.t.id], sem = itens.filter(i => !val(i) || (val(i) !== '-' && !/^dia/.test(val(i)) && !outras().some(o => o.id === val(i))));
      if (folga && sem.length) return dizer(`Falta escolher ${sem.length === 1 ? 'quem faz: ' + sem[0].t.nome : 'quem faz ' + sem.length + ' tarefas'}.`, 5000);
      const escolhas = {};
      for (const i of itens) {
        const v = val(i); if (!v) continue;
        if (/^dia/.test(v)) { const nd = v.slice(3); if (!nd || nd < p.hoje || (nd >= de && nd <= ate)) return dizer(`Escolha o outro dia de: ${i.t.nome}.`, 5000); if (temFolga(nd)) return dizer(`${x.nome} também está de folga em ${br(nd)}.`, 5000); escolhas[i.t.id] = { f: 'dia', data: nd }; }
        else escolhas[i.t.id] = v === '-' ? { f: 'nada' } : { f: 'pessoa', pessoa: v };
      }
      if (!folga && !Object.keys(escolhas).length) return dizer('Escolha pelo menos uma tarefa para passar.');
      fazTudo([['folgas', { pessoa: id, de, ate, folga, escolhas }]], folga ? 'Folga marcada' : 'Tarefas passadas', volta);
    };
  };
  const s = seguidos(); if (s.length) { de = s[0]; ate = s.at(-1); }
  pinta();
}

/* ---------- tarefas ---------- */
let busca = '';
const liso = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const GRUPO = { rotina: t => !['uma', 'guardada'].includes(t.repete), uma: t => t.repete === 'uma' && t.data >= p.hoje, guardada: t => t.repete === 'guardada' };
function listaTarefas() {
  const ps = liso(busca).split(/\s+/).filter(Boolean);
  const l = p.tarefas.filter(t => ps.length ? (t.repete !== 'uma' || t.data >= p.hoje) && ps.every(x => liso([t.nome, t.detalhe, t.comprar, quando(t), pessoa(t.pessoa)?.nome].join(' ')).includes(x)) : GRUPO[filtro](t))
    .filter(t => !quem || t.pessoa === quem), ord = !ps.length && filtro === 'uma' ? [...l].sort((a, b) => a.data < b.data ? -1 : 1) : porFigura(l);
  const prox = t => { if (['semana', 'uma', 'guardada'].includes(t.repete)) return ''; const d = proximas(t, 1)[0]; return d ? '<small>Próxima: ' + comDia(d) + '</small>' : ''; };
  return (ps.length ? `<p class="dica">${l.length === 1 ? '1 tarefa encontrada' : l.length + ' tarefas encontradas'}, contando as guardadas.</p>` : '') +
    `<ul class="lista" style="margin-top:8px">${ord.map(t => `<li><button class="item" data-t="${esc(t.id)}">${img(t)}<div><strong>${esc(t.nome)}</strong><small>${esc(quando(t))}${t.repete === 'guardada' ? '' : ' · ' + esc(nomeDe(t.pessoa))} · ${tempoTxt(t)}</small>${prox(t)}</div>${ic('dir')}</button></li>`).join('') || '<li>Nenhuma tarefa aqui.</li>'}</ul>`;
}
function vTarefas() {
  return `<header class="cab"><h1>Tarefas</h1></header><div class="sec"><div class="procura">${ic('busca')}<input id="busca" type="search" value="${esc(busca)}" placeholder="Buscar tarefa" aria-label="Buscar tarefa" autocomplete="off" enterkeyhint="search"></div></div>
    <div class="aba" id="abasT" ${busca.trim() ? 'hidden' : ''}>${[['rotina', 'Rotina'], ['uma', 'Com dia marcado'], ['guardada', 'Guardadas']].map(([k, n]) => `<button data-f="${k}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div>
    <div class="sec"><button class="bt p cheio" id="nova">${ic('mais')} Nova tarefa</button><label class="campo"><span>Mostrar tarefas de</span><select id="quem">${opPessoas(quem, 'Todos')}</select></label>
    ${filtro === 'guardada' && !busca.trim() ? '<p class="dica">Serviços de vez em quando. Toque para escolher o dia e quem faz.</p>' : ''}<div id="listaT">${listaTarefas()}</div></div>`;
}
function lTarefas() {
  $$('[data-f]').forEach(b => b.onclick = () => { filtro = b.dataset.f; desenha(); });
  $('#quem').onchange = e => { quem = e.target.value; desenha(); };
  $('#nova').onclick = () => formTarefa({ repete: filtro === 'rotina' ? 'semana' : filtro, data: p.hoje });
  $('#busca').oninput = e => { busca = e.target.value; $('#abasT').hidden = !!busca.trim(); $('#listaT').innerHTML = listaTarefas(); ligaLista(); };
  ligaLista();
}
function ligaLista() {
  carregaFotos();
  $$('#listaT [data-t]').forEach(b => b.onclick = () => {
    const t = p.tarefas.find(x => x.id === b.dataset.t);
    if (t.repete !== 'guardada') return formTarefa(t);
    abreCaixa(`<h2>${esc(t.nome)}</h2><p>${esc(t.detalhe)}</p><label class="campo"><span>Que dia</span><input type="date" id="outro" value="${p.hoje}" min="${p.hoje}"></label><label class="campo"><span>Quem faz</span><select id="para">${opPessoas(t.pessoa)}</select></label><div id="cabe"></div><div class="acoes"><button class="bt p cheio" id="ag">Marcar</button><button class="bt cheio" id="ed">Mudar a tarefa</button><button class="bt cheio" data-fecha>Fechar</button></div>`);
    ligaCabe(t, () => $('#para').value); $('#para').onchange = $('#outro').onchange;
    $('#ag').onclick = () => faz('agendar', { tarefa: t.id, data: $('#outro').value, pessoa: $('#para').value }, 'Tarefa marcada');
    $('#ed').onclick = () => { caixa.close(); formTarefa(t); };
  });
}

/* ---------- compras ---------- */
const pedidos = () => p.avisos.filter(a => a.tipo === 'compra' && a.visto !== 'sim');
const nCompras = () => (p.compras || []).length + pedidos().length;
function vCompras() {
  const l = p.compras || [], ped = pedidos(), feitos = p.comprados || [];
  const sub = c => c.origem === 'anotado' ? 'Anotado por ' + c.pessoaNome : (c.origem === 'falta' ? `${c.pessoaNome} não conseguiu fazer: ` : 'Para: ') + c.para + (c.data ? ', ' + comDia(c.data) : '');
  const texto = '*Compras da Fazendinha*\n' + [...l.map(c => `• ${c.origem === 'falta' ? 'Material para ' + c.para : c.item + (c.para ? ` (${c.para}${c.data ? ', ' + br(c.data) : ''})` : '')}${pessoa(c.quem) ? ' - ' + nomeDe(c.quem) + ' compra' : ''}`), ...ped.map(a => `• Pedido de ${a.pessoaNome} (ouvir no aplicativo)`)].join('\n');
  return `<header class="cab"><h1>Compras</h1></header><form class="sec" id="fc"><label class="campo" style="margin:0"><span>Precisa comprar</span><input id="item" maxlength="120" placeholder="Ex.: 2 sacos de ração" autocomplete="off"></label><div class="acoes" style="margin-top:10px"><button class="bt p cheio">${ic('mais')} Pôr na lista</button></div></form>
    ${ped.length ? `<section class="sec"><h2>Pedidos dos prestadores</h2><ul class="lista">${ped.map(a => avisoLi(a, 'Comprei', a.pessoaNome)).join('')}</ul></section>` : ''}
    <section class="sec"><h2>Falta comprar</h2>${l.length ? `<ul class="lista">${l.map(c => `<li><div class="item"><div><strong>${esc(c.item)}</strong><small>${esc(sub(c))}</small>${quemCompra(c)}</div></div><div class="anexos" style="padding-left:0">${btCompra(c)}<button class="bt p" data-comprei="${esc(c.id)}">${ic('sim')} Comprei</button></div></li>`).join('')}</ul>` : '<p class="dica">Nada na lista.</p>'}
    ${l.length + ped.length ? `<div class="acoes"><a class="bt zap cheio" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto)}">Mandar lista no WhatsApp</a></div>` : ''}
    <p class="dica">Entra sozinho aqui: o que as tarefas dos próximos 15 dias precisam (campo “Precisa comprar” da tarefa) e quando o prestador marca “Faltou material”.</p></section>
    ${feitos.length ? `<section class="sec"><h2>Comprado nos últimos 7 dias</h2><ul class="lista">${feitos.map(c => `<li><div class="item"><div><strong>${esc(c.item)}</strong><small>${esc(sub(c))}</small></div><button class="bt" data-volta="${esc(c.id)}">${ic('desfaz')} Voltar</button></div></li>`).join('')}</ul></section>` : ''}`;
}
function lCompras() {
  ligaVisto();
  $('#fc').onsubmit = e => { e.preventDefault(); const b = $('#fc button'); b.disabled = true; faz('addCompra', { item: $('#item').value }, 'Entrou na lista').then(ok => { if (!ok) b.disabled = false; }); };
  const l = (k, sim, m) => $$(`[data-${k}]`).forEach(b => b.onclick = () => { b.disabled = true; faz('comprou', { id: b.dataset[k], sim }, m).then(ok => { if (!ok) b.disabled = false; }); });
  const q = (k, sim, m) => $$(`[data-${k}]`).forEach(b => b.onclick = () => { b.disabled = true; faz('euCompro', { id: b.dataset[k], sim }, m).then(ok => { if (!ok) seguro(painel); }); });
  q('eu', true, 'Ficou com você'); q('naoeu', false, 'Liberado para a outra comprar');
  l('comprei', true, 'Marcado como comprado'); l('volta', false, 'Voltou para a lista');
}

const TEMPOS = ['5', '10', '15', '20', '30', '45', '60', '90', '120', '180', '240', '1d', '2d', '3d', '4d', '5d', '6d', '8d', '10d'];
const opTempo = s => (TEMPOS.includes(s) ? TEMPOS : [...TEMPOS, s]).map(v => `<option value="${esc(v)}" ${v === s ? 'selected' : ''}>${v === '240' ? 'Meio dia (4h)' : v === '1d' ? 'O dia inteiro' : tempoTxt({ tempo: v })}</option>`).join('');
function formTarefa(o, volta) {
  const t = { nome: '', detalhe: '', passos: '', figura: 'estrela', selo: '', foto: '', audio: '', pessoa: prest()[0]?.id || '', turno: 'dia', repete: 'semana', dias: '', cada: '3', inicio: p.hoje, diaMes: '1', meses: '', data, pedeFoto: '', pedeNumero: '', unidade: '', ...o };
  let novaFoto = null, novoAudio = null, tirarFoto = false, tirarAudio = false, figura = t.figura;
  const ck = (n, v, r, on, tipo = 'checkbox') => `<label><input type="${tipo}" name="${n}" value="${v}" ${on ? 'checked' : ''}><span>${r}</span></label>`;
  largaGravacao();
  app.innerHTML = `<header class="cab"><h1>${t.id ? 'Mudar tarefa' : 'Nova tarefa'}</h1></header><form class="sec" id="f" style="padding-bottom:40px">
    <label class="campo" style="margin-top:0"><span>Nome da tarefa</span><input id="nome" maxlength="80" value="${esc(t.nome)}" placeholder="Ex.: Podar a mangueira" autocomplete="off"></label>
    <label class="campo"><span>O que é para fazer</span><small>O celular lê este texto em voz alta. Frases curtas.</small><textarea id="detalhe" maxlength="600">${esc(t.detalhe)}</textarea></label>
    <label class="campo"><span>Quem faz</span><select id="pessoa">${opPessoas(t.pessoa, 'Escolher depois')}</select></label>
    <label class="campo"><span>Quando</span><select id="repete">${[['uma', 'Um dia só'], ['semana', 'Toda semana'], ['quinzena', 'A cada 15 dias (quinzenal)'], ['mes', 'Mensal, trimestral ou semestral'], ['ano', 'Todo ano, na mesma data'], ['cada', 'De tantos em tantos dias'], ['guardada', 'Guardar sem dia marcado']].map(([v, n]) => `<option value="${v}" ${t.repete === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <div data-q="uma ano"><label class="campo"><span>Data</span><input type="date" id="data" value="${esc(t.data || data)}"><small data-q="ano">Repete todo ano nesse dia e mês.</small></label></div>
    <fieldset data-q="semana"><legend>Dias da semana</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => ck('dias', d, CURTO[d], t.repete === 'semana' && tem(t.dias, d))).join('')}</div></fieldset>
    <div data-q="cada"><label class="campo"><span>Repetir a cada quantos dias</span><input type="number" id="cada" min="1" max="365" value="${esc(t.cada || 3)}"></label></div>
    <div data-q="cada quinzena"><label class="campo"><span>Primeira vez em</span><input type="date" id="inicio" value="${esc(t.inicio || p.hoje)}"><small data-q="quinzena">Depois repete de 2 em 2 semanas, no mesmo dia da semana.</small></label></div>
    <div data-q="mes"><fieldset><legend>Em quais meses</legend><div class="chips"><button type="button" class="bt" data-m="1">Todo mês</button><button type="button" class="bt" data-m="3">Trimestral</button><button type="button" class="bt" data-m="6">Semestral</button></div><div class="chips meses">${MESES.map((m, i) => ck('meses', i + 1, m, t.repete === 'mes' && (!t.meses || tem(t.meses, i + 1)))).join('')}</div><small style="color:var(--cinza)">Toque nos meses para mudar. Para uma vez por ano, deixe só um.</small></fieldset>
      <fieldset><legend>Em que dia</legend><div class="chips">${ck('tipoMes', 'dia', 'Dia do mês', !t.semanaMes, 'radio')}${ck('tipoMes', 'semana', 'Semana do mês', t.semanaMes, 'radio')}</div></fieldset>
      <label class="campo" id="mDia"><span>Dia do mês</span><input type="number" id="diaMes" min="1" max="31" value="${esc(t.diaMes || 1)}"></label>
      <div id="mSem"><fieldset><legend>Qual semana</legend><div class="chips">${[['1', '1ª'], ['2', '2ª'], ['3', '3ª'], ['4', '4ª'], ['U', 'Última']].map(([k, n]) => ck('semanaMes', k, n, (t.semanaMes || '1') === k, 'radio')).join('')}</div></fieldset><fieldset><legend>Quais dias dessa semana</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => ck('diasM', d, CURTO[d], t.semanaMes ? tem(t.dias, d) : d === 1)).join('')}</div><small style="color:var(--cinza)">Se o serviço leva 2 ou 3 dias, marque todos. A 1ª semana é a da primeira segunda-feira do mês.</small></fieldset></div></div>
    <fieldset id="cfds"><legend>Se cair no sábado ou domingo</legend><div class="chips">${ck('fds', 'segunda', 'Passar para segunda', passaSegunda({ ...t, repete: 'ano' }) && !(t.id && t.repete === 'cada' && !passaSegunda(t)), 'radio')}${ck('fds', 'nao', 'Deixar no dia', t.fds === 'nao' || (t.id && t.repete === 'cada' && !passaSegunda(t)), 'radio')}</div></fieldset>
    <label class="campo"><span>Quanto tempo leva</span><select id="tempo">${opTempo(t.tempo || '30')}</select><small id="dicaT"></small></label>
    <p class="previa" id="previa"></p><div id="cabe"></div>
    <label class="campo"><span>Precisa comprar</span><small>Opcional. Entra na lista de Compras 15 dias antes. Separe com vírgula.</small><input id="comprar" maxlength="300" value="${esc(t.comprar || '')}" placeholder="Ex.: veneno para cupim, luva" autocomplete="off"></label>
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
  const repeticao = () => {
    const r = v('repete'), sem = r === 'mes' && marcados('tipoMes') === 'semana', ms = marcados('meses');
    return { repete: r, dias: r === 'semana' ? marcados('dias') : sem ? marcados('diasM') : '', cada: v('cada'), inicio: v('inicio'), diaMes: v('diaMes'), meses: ms.split(',').length === 12 ? '' : ms, data: v('data'), semanaMes: sem ? marcados('semanaMes') : '', fds: marcados('fds') };
  };
  const ajeita = () => {
    const r = repeticao();
    $$('[data-q]').forEach(e => e.hidden = !e.dataset.q.split(' ').includes(r.repete)); $('#cu').hidden = !marcados('pn');
    $('#mDia').hidden = !!r.semanaMes; $('#mSem').hidden = !r.semanaMes;
    $('#cfds').hidden = !['cada', 'quinzena', 'mes', 'ano'].includes(r.repete) || !!r.semanaMes;
    $('#dicaT').textContent = /^([2-9]|\d\d)d$/.test(v('tempo')) ? 'Marque só o primeiro dia. Os outros vêm em seguida, nos dias em que a pessoa trabalha.' : 'Uma estimativa basta. A Agenda usa para somar as horas do dia.';
    const l = r.repete === 'mes' && !marcados('meses') ? [] : proximas(r, r.repete === 'uma' ? 1 : 4);
    $('#previa').hidden = r.repete === 'guardada';
    $('#previa').innerHTML = l.length ? `<b>${r.repete === 'uma' ? 'Vai aparecer em' : 'Próximas datas'}:</b> ${(r.repete === 'uma' ? diasSeguidos({ ...r, tempo: v('tempo'), pessoa: v('pessoa') }, l[0]) : l).map(comDia).join(', ')}` : 'Escolha acima para ver as próximas datas.';
    $('#cabe').innerHTML = l.length ? avisoCabe({ ...r, id: t.id, tempo: v('tempo') }, v('pessoa'), l[0]) : '';
    const b = $('#cabe [data-op]'); if (b) { b.hidden = r.repete !== 'uma'; b.onclick = () => { $('#data').value = b.dataset.op; ajeita(); }; }
  };
  $('#f').onchange = $('#f').oninput = ajeita;
  $$('[data-m]').forEach(b => b.onclick = () => {
    const n = +b.dataset.m, at = marcados('meses').split(',').filter(Boolean), base = at.length && at.length < 12 ? +at[0] : +p.hoje.slice(5, 7) % 12 + 1;
    $$('[name=meses]').forEach(e => e.checked = (+e.value - base + 12) % n === 0); ajeita();
  });
  if (!marcados('meses')) $$('[name=meses]').forEach(e => e.checked = true);
  ajeita();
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
  $('#sai').onclick = () => { desenha(); volta?.(); };
  if (t.id) $('#apaga').onclick = () => { abreCaixa(`<h2>Apagar “${esc(t.nome)}”?</h2><p>Ela deixa de aparecer. O que já foi feito continua no histórico.</p><div class="acoes"><button class="bt perigo cheio" id="sm">Apagar</button><button class="bt cheio" data-fecha>Cancelar</button></div>`); $('#sm').onclick = async () => { if (await faz('apagarTarefa', { id: t.id }, 'Tarefa apagada')) volta?.('Tarefa apagada'); }; };
  $('#f').onsubmit = async e => {
    e.preventDefault(); if (gravador) return dizer('Termine a gravação primeiro.');
    const b = $('#salva'); b.disabled = true; b.textContent = 'Salvando…';
    if (v('repete') === 'mes' && !marcados('meses')) { b.disabled = false; b.textContent = 'Salvar'; return dizer('Escolha pelo menos um mês.'); }
    const ok = await faz('salvarTarefa', { id: t.id, nome: v('nome'), detalhe: v('detalhe'), passos: v('passos'), figura, selo: v('selo'), pessoa: v('pessoa'), turno: marcados('turno'), ...repeticao(), comprar: v('comprar'), tempo: v('tempo'),
      pedeFoto: marcados('pf') ? 'sim' : '', pedeNumero: marcados('pn') ? 'sim' : '', unidade: v('unidade'), novaFoto, novoAudio, tirarFoto, tirarAudio }, 'Tarefa salva');
    if (ok) volta?.('Tarefa salva');
    if (!ok && b.isConnected) { b.disabled = false; b.textContent = 'Salvar'; }
  };
}

const linkDe = x => p.config.servidor && p.config.pagina ? `${p.config.pagina}?s=${p.config.servidor}&p=${x.chave}` : '';
/* "Seg, ter: 8h · qua: 5h" */
function resumoH(h) {
  if (!h) return 'Horário não definido';
  const g = {}; [1, 2, 3, 4, 5, 6, 0].forEach(w => { const m = minutosDia(h, w); if (m) (g[m] ||= []).push(CURTO[w].toLowerCase()); });
  const pos = l => (CURTO.findIndex(c => c.toLowerCase() === l[0]) + 6) % 7;
  return Object.values(g).sort((a, b) => pos(a) - pos(b)).map(l => `${l.length === 5 && l[0] === 'seg' && l[4] === 'sex' ? 'seg a sex' : junta(l)}: ${hm(minutosDia(h, CURTO.findIndex(c => c.toLowerCase() === l[0])))}`).join(' · ');
}
const PADRAO = '1=07:00-12:00,13:00-16:00;2=07:00-12:00,13:00-16:00;3=07:00-12:00,13:00-16:00;4=07:00-12:00,13:00-16:00;5=07:00-12:00,13:00-16:00';
function editaHorario(h) {
  const m = Object.fromEntries(h.split(';').filter(Boolean).map(x => [x[0], x.slice(2).split(',').map(f => f.split('-'))]));
  const hora = (w, i, k, r) => `<input type="time" data-h="${w}${i}${k}" value="${m[w]?.[i]?.[k] || ''}" aria-label="${DIAS[w]}, ${r}">`;
  return `<fieldset id="hor"><legend>Horário de trabalho</legend><small style="color:var(--cinza)">Marque os dias em que trabalha.</small>${[1, 2, 3, 4, 5, 6, 0].map(w => `<div class="hd"><label class="liga"><input type="checkbox" data-on="${w}" ${m[w] ? 'checked' : ''}><b>${DIAS[w]}</b></label><div data-d1="${w}"><span>${hora(w, 0, 0, 'começa')}<i>às</i>${hora(w, 0, 1, 'para')}</span><label class="liga"><input type="checkbox" data-dois="${w}" ${m[w]?.[1] ? 'checked' : ''}>Para e volta mais tarde</label><span data-d2="${w}">${hora(w, 1, 0, 'volta')}<i>às</i>${hora(w, 1, 1, 'termina')}</span></div></div>`).join('')}<button type="button" class="bt cheio" id="copiaH">Copiar segunda para terça a sexta</button></fieldset>`;
}
function ligaHorario() {
  if (!$('#hor')) return;
  const campo = (w, k) => $(`[data-h="${w}${k}"]`), poe = (w, l) => ['00', '01', '10', '11'].forEach((k, i) => { if (l[i] && !campo(w, k).value) campo(w, k).value = l[i]; });
  const ve = () => [1, 2, 3, 4, 5, 6, 0].forEach(w => { $(`[data-d1="${w}"]`).hidden = !$(`[data-on="${w}"]`).checked; $(`[data-d2="${w}"]`).hidden = !$(`[data-dois="${w}"]`).checked; });
  $$('[data-on]').forEach(c => c.onchange = () => { if (c.checked) poe(c.dataset.on, ['07:00', '12:00']); ve(); });
  $$('[data-dois]').forEach(c => c.onchange = () => { if (c.checked) poe(c.dataset.dois, ['', '', '13:00', '16:00']); ve(); });
  $('#copiaH').onclick = () => { [2, 3, 4, 5].forEach(w => { ['00', '01', '10', '11'].forEach(k => { campo(w, k).value = campo(1, k).value; }); $(`[data-on="${w}"]`).checked = $('[data-on="1"]').checked; $(`[data-dois="${w}"]`).checked = $('[data-dois="1"]').checked; }); ve(); };
  ve();
}
/* devolve o texto do horário, ou null se algo está pela metade ou invertido */
function leHorario() {
  const r = []; let ruim = false;
  for (const w of [1, 2, 3, 4, 5, 6, 0]) {
    if (!$(`[data-on="${w}"]`).checked) continue;
    const f = ($(`[data-dois="${w}"]`).checked ? [0, 1] : [0]).map(i => [0, 1].map(k => $(`[data-h="${w}${i}${k}"]`).value.slice(0, 5)));
    if (f.some(x => !x[0] || !x[1] || x[0] >= x[1]) || (f[1] && f[1][0] < f[0][1])) ruim = true;
    if (f.length) r.push(w + '=' + f.map(x => x.join('-')).join(','));
  }
  return ruim ? null : r.join(';');
}
function vEquipe() {
  return `<header class="cab"><h1>Equipe</h1></header>${chipsMais()}<div class="sec"><p style="color:var(--cinza)">Cada pessoa tem um link só dela. É só abrir no celular, sem senha.</p><ul class="lista" style="margin-top:8px">${p.equipe.map(x => { const l = linkDe(x);
    return `<li><button class="item" data-p="${esc(x.id)}"><div class="img" style="flex:none">${fig(x.figura)}</div><div><strong>${esc(x.nome)}</strong><small>${x.papel === 'adm' ? 'Administradora, também pode ter tarefas' : esc(resumoH(x.horario))}</small></div>${ic('dir')}</button>${l ? `<div class="anexos"><a class="bt zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Oi, ' + x.nome + '! Este é o seu link do aplicativo da Fazendinha: ' + l)}">Mandar link no WhatsApp</a><button class="bt" data-copia="${esc(l)}">Copiar</button></div>` : ''}</li>`; }).join('')}</ul><button class="bt p cheio" id="nova" style="margin-top:18px">${ic('mais')} Nova pessoa</button></div>`;
}
function lEquipe() {
  $$('[data-copia]').forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.copia).then(() => dizer('Link copiado'), () => dizer('Não consegui copiar.')));
  const form = x => {
    let f = x.figura || 'pessoa';
    abreCaixa(`<h2>${x.id ? 'Mudar pessoa' : 'Nova pessoa'}</h2><label class="campo"><span>Nome</span><input id="np" maxlength="40" value="${esc(x.nome || '')}" autocomplete="off"></label><fieldset><legend>Figura</legend><div class="figs">${['homem', 'mulher', 'pessoa', 'flor', 'cavalo', 'vaca', 'galinha', 'estrela'].map(k => `<button type="button" data-fig="${k}" aria-label="${k}" aria-pressed="${k === f}">${fig(k)}</button>`).join('')}</div></fieldset>
      ${x.id ? '' : '<label class="campo"><span>Tipo</span><select id="pp"><option value="prestador">Recebe tarefas</option><option value="adm">Administradora</option></select></label>'}
      ${x.papel === 'adm' ? '' : editaHorario(x.id ? x.horario || '' : PADRAO)}
      <div class="acoes"><button class="bt p cheio" id="sp">Salvar</button>${x.id ? '<button class="bt cheio" id="nc">Trocar o link (perdeu o celular)</button><button class="bt perigo cheio" id="rp">Remover da equipe</button>' : ''}<button class="bt cheio" data-fecha>Cancelar</button></div>`);
    $$('[data-fig]', caixa).forEach(b => b.onclick = () => { f = b.dataset.fig; $$('[data-fig]', caixa).forEach(y => y.setAttribute('aria-pressed', y === b)); });
    ligaHorario();
    if ($('#pp')) $('#pp').onchange = e => { $('#hor').hidden = e.target.value === 'adm'; };
    const manda = (e, m) => faz('salvarPessoa', { id: x.id, nome: $('#np').value, figura: f, papel: $('#pp')?.value, ...e }, m);
    $('#sp').onclick = () => {
      if (!$('#hor') || $('#hor').hidden) return manda({}, 'Salvo');
      const h = leHorario();
      if (h === null) return dizer('Confira os horários: falta preencher, ou a saída está antes da entrada.', 5000);
      if (!h) return dizer('Preencha pelo menos um dia de trabalho.');
      manda({ horario: h }, 'Salvo');
    };
    if (x.id) { $('#nc').onclick = () => x.id === eu.id ? dizer('Peça para a outra administradora trocar o seu.') : manda({ novaChave: true }, 'Link novo criado. O antigo parou de funcionar.'); $('#rp').onclick = () => manda({ ativa: 'nao' }, 'Pessoa removida'); }
  };
  $$('[data-p]').forEach(b => b.onclick = () => form(pessoa(b.dataset.p)));
  $('#nova').onclick = () => form({});
}

function vResumo() {
  const nm = Object.entries(p.numerosDoMes), sm = Object.entries(p.semana);
  return cabDia('Resumo do dia') + chipsMais() + `<div class="sec"><div class="acoes" style="margin-top:0"><a class="bt zap cheio" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(p.texto)}">Mandar no WhatsApp</a><button class="bt cheio" id="mail">Mandar por e-mail agora</button></div><div class="texto">${esc(p.texto).replace(/\*([^*\n]+)\*/g, '<b>$1</b>')}</div></div>
    ${sm.length ? `<section class="sec"><h2>Últimos 7 dias</h2>${sm.map(([, s]) => { const t = s.feito + s.nao + s.sem; return `<p style="margin-top:12px"><b>${esc(s.nome || 'Sem pessoa')}</b>: ${s.feito} feitas, ${s.nao} não feitas, ${s.sem} sem resposta</p><div class="trilho"><i style="width:${s.feito / t * 100}%"></i><i style="width:${s.nao / t * 100}%"></i></div>`; }).join('')}</section>` : ''}
    ${nm.length ? `<section class="sec"><h2>No mês, até este dia</h2>${nm.map(([u, n]) => `<p style="font-size:34px;font-weight:700">${n} ${esc(u)}</p>`).join('')}</section>` : ''}
    <section class="sec"><h2>Aviso automático no fim do dia</h2>
    <label class="campo"><span>WhatsApp de quem recebe</span><input id="zf" type="tel" inputmode="tel" value="${esc(p.config.zapFone)}" placeholder="31 99999-9999" autocomplete="off"></label>
    <label class="campo"><span>Código do WhatsApp</span><input id="zc" inputmode="numeric" maxlength="20" value="" placeholder="${p.config.zapPronto ? 'Já cadastrado' : 'Número que o robô mandou'}" autocomplete="off"><small>${p.config.zapPronto ? 'Já está cadastrado. Só preencha se receber um código novo.' : 'O jeito de conseguir o código está no guia de instalação.'}</small></label>
    <div class="acoes"><button class="bt cheio" id="tz">Salvar e mandar um teste no WhatsApp</button></div>
    <label class="campo"><span>E-mail com a lista completa</span><input id="emails" inputmode="email" value="${esc(p.config.emails)}" placeholder="nome@gmail.com" autocomplete="off"><small>Fica de reserva se o WhatsApp falhar. Para mais de um, separe com vírgula.</small></label><label class="campo"><span>Fechar o dia às</span><select id="hora">${[16, 17, 18, 19, 20, 21].map(h => `<option ${String(h) === p.config.hora ? 'selected' : ''} value="${h}">${h} horas</option>`).join('')}</select><small>O Google envia em algum momento dentro dessa hora.</small></label><div class="acoes"><button class="bt p cheio" id="sc">Salvar</button></div></section>
    <section class="sec"><h2>Organizar com o Claude</h2><p class="dica">Copia a lista de tarefas e os horários da equipe, sem os links de acesso.</p><div class="acoes"><button class="bt cheio" id="copiaL">Copiar lista de tarefas</button></div></section>`;
}
/* lista das tarefas em texto, sem links nem chaves, para organizar com o Claude */
const listaTexto = () => 'Equipe:\n' + prest().map(x => `- ${x.nome}: ${x.horario || 'sem horário'}`).join('\n') + '\n\nTarefas (nome | quem | quando | tempo | turno):\n' + p.tarefas.filter(t => t.repete !== 'uma' || t.data >= p.hoje).map(t => `- ${t.nome} | ${nomeDe(t.pessoa)} | ${quando(t)} | ${tempoTxt(t)} | ${t.turno === 'manha' ? 'manhã' : 'dia'}`).join('\n');
function lResumo() {
  $('#copiaL').onclick = () => navigator.clipboard.writeText(listaTexto()).then(() => dizer('Lista copiada. Agora é só colar na conversa com o Claude.', 5000), () => dizer('Não consegui copiar.'));
  ligaDia();
  $('#mail').onclick = () => faz('enviarResumo', { data }, 'E-mail enviado');
  const dados = () => ({ emails: $('#emails').value, hora: $('#hora').value, zapFone: $('#zf').value, zapCodigo: $('#zc').value });
  $('#sc').onclick = () => faz('salvarConfig', dados(), 'Salvo');
  $('#tz').onclick = async () => { if (await faz('salvarConfig', dados())) faz('testarZap', {}, 'Teste enviado. Olhe o WhatsApp.'); };
}
/* ---------- relatório do mês ---------- */
let rel = null, mesR = '';
function vRelatorio() {
  mesR ||= p.hoje.slice(0, 7);
  const cab = `<header class="cab"><h1>Relatório</h1><div class="dia"><button id="ant" aria-label="Mês anterior">${ic('esq')}</button><strong>${MESLONGO[mesR.slice(5, 7) - 1]} de ${mesR.slice(0, 4)}</strong><button id="seg" aria-label="Próximo mês" ${mesR >= p.hoje.slice(0, 7) ? 'disabled' : ''}>${ic('dir')}</button></div></header>${chipsMais()}`;
  const mail = `<section class="sec"><h2>Envio automático</h2><p class="dica">No último dia do mês, depois de fechar o dia, o relatório vai para este e-mail.</p><label class="campo"><span>E-mail da ${esc(todos().find(x => x.papel === 'adm')?.nome || 'administradora')}</span><input id="em" type="email" inputmode="email" maxlength="120" value="${esc(p.config.emailMes || '')}" placeholder="nome@gmail.com" autocomplete="off"></label><div class="acoes"><button class="bt p cheio" id="se">Salvar</button><button class="bt cheio" id="me">Mandar este mês por e-mail agora</button></div></section>`;
  if (!rel || rel.mes !== mesR) return cab + '<div class="sec"><p class="dica" id="carr">Somando o mês…</p></div>' + mail;
  const r = rel, vz = (n, a, b) => `${n} ${n === 1 ? a : b}`, sub = l => l.map(f => `<li><strong style="font-weight:600">${f[0]}</strong><small style="display:block;color:var(--cinza)">${f[1]}</small></li>`).join('');
  const trilho = n => n.total ? `<div class="trilho"><i style="width:${(n.feito + n.continua) / n.total * 100}%"></i><i style="width:${n.nao / n.total * 100}%"></i></div>` : '';
  const datas = l => l.map(br).join(', ');
  return cab + (p.config.emailMes ? '' : '<p class="alerta" style="margin:12px 16px 0">Falta o e-mail de quem recebe. Preencha no fim desta tela.</p>') + `<div class="sec">${r.desde ? `<p class="dica" style="margin-top:0">Contando desde ${br(r.desde)}${r.parcial ? ', até hoje' : ''}.</p>` : r.parcial ? '<p class="dica" style="margin-top:0">Até hoje.</p>' : ''}
    <div class="nums" style="padding:0"><div class="s"><b>${r.geral.feito + r.geral.continua}</b>feitas</div><div class="n"><b>${r.geral.nao}</b>não feitas</div><div><b>${r.geral.sem}</b>sem resposta</div></div>
    ${r.geral.total ? `<p><b>${r.geral.pct}%</b> das tarefas feitas${r.anterior ? `. Em ${r.anterior.nome}, ${r.anterior.n.pct}%` : ''}.</p>` : '<p class="dica">Nenhuma tarefa registrada neste mês.</p>'}
    ${r.geral.total ? `<div class="acoes"><a class="bt zap cheio" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r.texto)}">Mandar no WhatsApp</a></div>` : ''}</div>` +
    r.pessoas.map(x => `<section class="sec"><h2>${esc(x.nome)}</h2><p>${vz(x.n.feito + x.n.continua, 'feita', 'feitas')}, ${vz(x.n.nao, 'não feita', 'não feitas')}, ${x.n.sem} sem resposta</p>${trilho(x.n)}
      <ul class="lista">${sub([
        [hm(x.min) + ' de serviço', 'Soma do tempo estimado das tarefas feitas'],
        (x.papel !== 'adm' || x.folgas.length > 0) && [x.folgas.length ? vz(x.folgas.length, 'dia de folga', 'dias de folga') : 'Nenhuma folga', [datas(x.folgas), x.n.folga && vz(x.n.folga, 'tarefa ficou sem fazer', 'tarefas ficaram sem fazer')].filter(Boolean).join(' · ')],
        ...x.cobriu.map(c => [`Cobriu a folga de ${esc(c.nome)}`, vz(c.n, 'tarefa feita', 'tarefas feitas')]),
        ...x.feriados.map(f => [`Serviço no feriado, ${br(f.data)}`, `${f.nome}: ${hm(f.min)}`]), ...x.fora.map(f => [`Serviço em dia que não trabalha, ${comDia(f.data)}`, hm(f.min)])].filter(Boolean))}</ul>
      ${x.falhas.length ? `<h2 style="font-size:18px;margin-top:20px">Não concluídas</h2><ul class="lista">${sub(x.falhas.map(f => [esc(f.nome), [[f.nao && vz(f.nao, 'não feita', 'não feitas'), f.sem && f.sem + ' sem resposta'].filter(Boolean).join(', '), datas(f.dias.slice(0, 6)) + (f.dias.length > 6 ? ` e mais ${f.dias.length - 6}` : ''), f.motivos.length && 'Motivo: ' + f.motivos.map(m => esc(m.nome)).join(', ')].filter(Boolean).join(' · ')]))}</ul>` : ''}</section>`).join('') +
    (r.orfas ? `<section class="sec"><p class="alerta">${vz(r.orfas, 'tarefa sem pessoa definida ficou', 'tarefas sem pessoa definida ficaram')} sem resposta.</p></section>` : '') +
    (r.motivos.length ? `<section class="sec"><h2>Motivos mais comuns</h2><ul class="lista">${sub(r.motivos.map(m => [esc(m.nome), vz(m.n, 'vez', 'vezes')]))}</ul></section>` : '') +
    (r.comprado.length + r.comprar.length ? `<section class="sec"><h2>Compras</h2><ul class="lista">${sub([r.comprado.length && ['Compradas', r.comprado.map(esc).join(', ')], r.comprar.length && ['Falta comprar', r.comprar.map(esc).join(', ')]].filter(Boolean))}</ul></section>` : '') +
    (r.proximo.servicos.length + r.proximo.feriados.length ? `<section class="sec"><h2>O que vem em ${r.proximo.nome}</h2><ul class="lista">${sub([...r.proximo.servicos.map(s => [esc(s.nome), `${comDia(s.data)} · ${s.leva} · ${esc(s.quem)}`]), ...r.proximo.feriados.map(f => ['Feriado: ' + f.nome, comDia(f.data)])])}</ul></section>` : '') +
    '<div class="sec"><p class="dica">Os tempos são estimativas das tarefas. A hora extra vale pelo cartão de ponto.</p></div>' + mail;
}
function lRelatorio() {
  const anda = n => { mesR = somaMes(mesR + '-01', n).slice(0, 7); rel = null; desenha(); };
  $('#ant').onclick = () => anda(-1); $('#seg').onclick = () => anda(1);
  const guarda = () => servidor('salvarConfig', { emailMes: $('#em').value });
  $('#se').onclick = () => faz('salvarConfig', { emailMes: $('#em').value }, 'E-mail salvo');
  $('#me').onclick = async e => { const b = e.currentTarget; b.disabled = true; await seguro(async () => { await guarda(); await servidor('mandarRelatorio', { mes: mesR }); await painel(); dizer('Relatório enviado'); }); b.disabled = false; };
  if (rel?.mes === mesR) return;
  const m = mesR;
  servidor('relatorio', { mes: m }).then(r => { if (aba !== 'relatorio' || mesR !== m || $('#f')) return; rel = r; const v = $('#em')?.value; desenha(); if (v) $('#em').value = v; }).catch(e => { if ($('#carr')) $('#carr').textContent = e.message; });
}
function abreCaixa(h) { cala(); document.body.append(avisoEl); caixa.innerHTML = h; $$('[data-fecha]', caixa).forEach(b => b.onclick = () => caixa.close()); if (!caixa.open) caixa.showModal(); caixa.tabIndex = -1; caixa.focus({ preventScroll: true }); caixa.scrollTop = 0; carregaFotos(caixa); }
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
/* a administradora não está no meio de nada: sem janela, formulário, gravação ou texto digitado */
const parada = () => !caixa.open && !$('#f') && !gravador && !tocando && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName || '') && !$$('.adm input').some(e => e.id !== 'busca' && e.value !== e.defaultValue);
/* Ao voltar para o aplicativo e a cada minuto, busca o que mudou */
async function refresca() {
  if (document.hidden || window.DEMO || !eu) return;
  try {
    if (eu.papel === 'adm') { if (parada()) { const n = pedido + 1, r = await servidor('painel', { data: diaAtual() }); if (pedido + 1 === n && parada()) { p = r; data = r.data; hora = agora(); const y = scrollY; desenha(); scrollTo(0, y); } } }
    else if (!naTarefa) { const r = await buscaDia(); if (!naTarefa) { dia = { ...r, chave: acesso.p }; kv('dia', dia).catch(() => {}); const y = scrollY; telaDia(); scrollTo(0, y); } }
  } catch { /* sem internet: fica como está */ }
}
document.addEventListener('visibilitychange', refresca);
setInterval(refresca, 60000);
window.addEventListener('trocarPessoa', () => { eu = dia = null; naTarefa = false; data = undefined; if (caixa.open) caixa.close(); iniciar(); });
if (!window.DEMO && 'serviceWorker' in navigator) {
  // Tela nova no ar: recarrega sozinho quando a pessoa não está no meio de nada.
  const tinha = !!navigator.serviceWorker.controller; let nova = false, reg;
  const troca = () => { if (nova && !fila.length && (!eu || (eu.papel === 'adm' ? parada() : !naTarefa))) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha) { nova = true; troca(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { reg?.update().catch(() => {}); troca(); } });
  setInterval(troca, 30000);
}
iniciar();
}
