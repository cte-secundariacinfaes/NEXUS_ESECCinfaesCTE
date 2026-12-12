// ═══════════════════════════════════════════════════════════════════════
// Nexus ESECCinfãesCTE — Google Apps Script MESTRE (login centralizado · versão: ver SCRIPT_VERSION)
// ═══════════════════════════════════════════════════════════════════════
// Este script gere o Sheets Mestre (utilizadores, login, encaminhamento para as turmas).
// Cada turma mantém o seu próprio Sheets + Code.gs para os dados.
//
// COMO ATUALIZAR (mantém o URL, que está fixo no index.html):
//   Implementar → Gerir implementações → ✏️ → Versão: "Nova versão" → Implementar
//   (nunca "Nova implementação": muda o URL)
//
// SEGURANÇA (v3.8.0) — uma vez, antes da primeira «Nova versão» da v3.8.0:
//   1. Colar este código e guardar (Ctrl+S)
//   2. Escolher a função configurarSeguranca no menu do topo → ▶ Executar → autorizar
//   3. Copiar do registo de execução o NEXUS_SEGREDO de cada turma e a chave do terminal
//   Ver o DEPLOY.md para a ordem completa da publicação.
//
// ROBUSTEZ (v3.8.1):
//   • Só as alterações (utilizadores, turmas, palavra-passe) esperam pelo bloqueio, até 10 s;
//     o login, as leituras e o terminal RFID correm logo.
//   • Carimbos como datas do Sheets (fuso de Lisboa); o limite de tentativas lê só o fim do registo.
//   • O «Log Acessos» guarda 60 dias; o resto vai para «<Sheets> — Arquivo de registos <ano>»,
//     na pasta «Nexus Backups» (gatilho semanal; ou correr arquivarRegistosAgora).
//
// IDENTIDADE VISUAL (v3.9.0):
//   • Cores da formatação das folhas segundo o CODEX 2026/2027 (cabeçalhos verdes); a lógica não muda.
//     As folhas já formatadas só mudam de cor quando forem recriadas ou reformatadas.
//
// LOTE 4 (v3.10.0; a v3.10.1 só muda a versão — as correções dessa versão são nas páginas):
//   • As falhas de token ficam no «Log Acessos» (ação «token-invalido»; até 20 por 10 minutos).
//   • addUser e updateUser conferem o tipo, a turma (folha Turmas) e o URL do Sheets;
//     removeTurma recusa enquanto a turma tiver utilizadores.
// ═══════════════════════════════════════════════════════════════════════

var SH_USERS = "Utilizadores";
var SH_TURMAS = "Turmas";

// ── Segurança ────────────────────────────────────────────────────────
// Tem de coincidir com o token do index.html, Professor.html, Aluno.html, Code.gs e firmware.
// Nota: o token está no código público das páginas; só afasta pedidos casuais.
// Desde a v3.8.0 o controlo de acessos faz-se com sessões assinadas (ver SEGURANÇA).
var API_TOKEN = "nexus_eac_2026_token";
var SCRIPT_VERSION = "3.11.1";   // devolvida no ping — verificação frontend↔backend
var SH_LOG   = "Log Acessos";

var HDR_USERS = [
  "Tipo","ID","Nome","Password (hash)","Turma","Sheets URL",
  "Código Estágio","Código Aulas","Pwd Aulas","Ativo","UID RFID","Criado Em"
];

var HDR_LOG = ["Timestamp","ID","Tipo","Turma","Ação","Detalhe"];

// ─────────────────────────────────────────────────────────────────────
// FUNÇÕES AUXILIARES
// ─────────────────────────────────────────────────────────────────────
// v3.8.1: carimbo como data do Sheets (antes era texto «aaaa-mm-dd hh:mm:ss»)
function timestamp() {
  return new Date();
}

// ── Datas (v3.8.1) — sempre em Europe/Lisbon; aceita as linhas antigas em texto ──
var FUSO = "Europe/Lisbon";
function dois_(n) { return (n < 10 ? "0" : "") + n; }
function paraData_(a, mes, dia, h, mi, se) {
  try {
    return Utilities.parseDate(a + "-" + dois_(mes) + "-" + dois_(dia) + " " + dois_(h) + ":" + dois_(mi) + ":" + dois_(se),
                               FUSO, "yyyy-MM-dd HH:mm:ss");
  } catch (e) { return null; }
}
function dataDe_(v) {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  var s = String(v === undefined || v === null ? "" : v).trim();
  if (!s) return null;
  var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (m) return paraData_(+m[3], +m[2], +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (m) return paraData_(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  var d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function jsonResp(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Proteção contra injeção de fórmulas (v3.7.1) ──
// Um texto começado por "=", "+" ou "@" (ou "-" que não seja número) seria gravado
// como fórmula pelo Sheets. Antepõe-se um apóstrofo, que o Sheets mostra como texto.
function cellSafe(v) {
  if (typeof v !== "string" || v === "") return v;
  var c = v.charAt(0);
  if (c === "=" || c === "+" || c === "@" || (c === "-" && isNaN(Number(v)))) return "'" + v;
  if (/^0\d+$/.test(v)) return "'" + v;   // v3.8.1: mantém os zeros à esquerda (ex.: nº 01234)
  return v;
}
function safeRow(arr) { return arr.map(cellSafe); }

// ── Registo sem credenciais (v3.7.1) ──
// Remove o token e as palavras-passe antes de gravar o pedido no registo de acessos.
var LOG_REDACT = ["token", "pwd", "password", "pass", "novaPwd", "newPwd", "pwdAulas",
                  "pwdAtual", "pwdNova", "sessao", "chave"];
function logPayload(payload) {
  var copia = {};
  Object.keys(payload || {}).forEach(function(k) {
    copia[k] = LOG_REDACT.indexOf(k) >= 0 ? "***" : payload[k];
  });
  return JSON.stringify(copia).substring(0, 150);
}
// ── Falhas de token no registo (v3.10.0, B8) ──
// Até MAX_FALHAS_TOKEN_REG por janela de 10 minutos; acima disso, uma linha avisa que as seguintes não
// ficam registadas, para um envio em massa não encher a folha. A ação «token-invalido» não conta para o
// limite de tentativas do login (que só olha para as linhas «login» e «mudarpwd»).
var MAX_FALHAS_TOKEN_REG = 20;
function contaFalhaToken_() {
  try {
    var cache = CacheService.getScriptCache();
    var chave = "falhas_token_" + Math.floor(Date.now() / 600000);
    var n = Number(cache.get(chave) || 0) + 1;
    cache.put(chave, String(n), 900);
    return n;
  } catch (e) { return 1; }
}
function registaFalhaToken_(logSh, action, payload) {
  var n = contaFalhaToken_();
  if (n > MAX_FALHAS_TOKEN_REG + 1) return;
  try {
    var acao = String(action).substring(0, 40);
    logSh.appendRow(safeRow([
      timestamp(),
      String(payload.id || payload.uid || "—").substring(0, 60),
      "—",
      String(payload.turma || "—").substring(0, 60),
      "token-invalido",
      n <= MAX_FALHAS_TOKEN_REG
        ? "Token inválido em «" + acao + "» | " + logPayload(payload)
        : "Mais de " + MAX_FALHAS_TOKEN_REG + " falhas de token em 10 minutos — as seguintes não ficam registadas"
    ]));
  } catch (e) {}
}

function getOrCreate(ss, name, headers, tabColor) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers])
        .setFontWeight("bold").setBackground("#1E5631").setFontColor("#fff");
      sh.setFrozenRows(1);
    }
    if (tabColor) sh.setTabColor(tabColor);
  }
  return sh;
}

// Hash djb2 simples (tem de coincidir com a versão JavaScript do index)
function hashPwd(pwd) {
  var hash = 5381;
  for (var i = 0; i < pwd.length; i++) {
    hash = ((hash << 5) + hash) + pwd.charCodeAt(i);
    hash = hash & 0xFFFFFFFF; // 32 bits
  }
  // Converte para base 36
  var chars = "0123456789abcdefghijklmnopqrstuvwxyz";
  var n = hash >>> 0; // garante valor sem sinal
  var s = "";
  while (n > 0) {
    s = chars[n % 36] + s;
    n = Math.floor(n / 36);
  }
  return "h_" + (s || "0");
}

// ═══════════════════════════════════════════════════════════════════════
// SEGURANÇA (v3.8.0) — segredos, sessões assinadas e palavras-passe
// ═══════════════════════════════════════════════════════════════════════
// Os segredos vivem nas Propriedades do Script (nunca no HTML nem no Sheets):
//   NEXUS_SEGREDO_MESTRE  — segredo-mestre (criado por configurarSeguranca)
//   NEXUS_CHAVE_TERMINAL  — chave do terminal RFID (TERMINAL_KEY no firmware)
//   NEXUS_PIMENTA_PWD     — «pimenta» das palavras-passe (s1$…); independente do segredo-mestre,
//                           para que renovarSegredoMestre() não invalide as palavras-passe
// Cada turma guarda só o seu segredo (NEXUS_SEGREDO), derivado do segredo-mestre e do
// ID de implementação da turma (a parte AKfycb… do URL). Uma sessão de uma turma não
// serve noutra. Ver mostrarSegredosTurmas().
var PROP_SEGREDO_MESTRE = "NEXUS_SEGREDO_MESTRE";
var PROP_CHAVE_TERMINAL = "NEXUS_CHAVE_TERMINAL";
var PROP_PIMENTA_PWD    = "NEXUS_PIMENTA_PWD";
var SESSAO_VERSAO          = "v1";
var SESSAO_PROF_HORAS      = 12;    // sessão normal de professor
var SESSAO_PROF_DIAS_LONGA = 7;     // «Manter sessão iniciada neste dispositivo»
var SESSAO_TERMINAL_SEG    = 120;   // reencaminhamento Mestre → turma
var PWD_MIN                = 6;     // comprimento mínimo de uma palavra-passe nova

function props_() { return PropertiesService.getScriptProperties(); }
function segredoMestre_() { return props_().getProperty(PROP_SEGREDO_MESTRE) || ""; }
// A segurança está configurada quando existem o segredo-mestre e a pimenta das palavras-passe
function segurancaAtiva_() { return !!(segredoMestre_() && props_().getProperty(PROP_PIMENTA_PWD)); }
function pimentaPwd_() {
  var p = props_().getProperty(PROP_PIMENTA_PWD);
  if (!p) throw new Error("Segurança por configurar: corre configurarSeguranca() no editor do Mestre.");
  return bytes_(p);
}

function bytes_(texto) { return Utilities.newBlob(String(texto)).getBytes(); }
function b64url_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ""); }
function b64urlBytes_(texto) {
  var s = String(texto || "");
  while (s.length % 4) s += "=";
  return Utilities.base64DecodeWebSafe(s);
}
function hmac_(mensagem, chaveBytes) {
  return Utilities.computeHmacSha256Signature(bytes_(mensagem), chaveBytes);
}
// Comparação que demora sempre o mesmo tempo (não revela onde as cadeias diferem)
function iguaisTempoConstante_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var r = 0;
  for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
// Chave derivada do segredo-mestre para um fim («mestre», «turma:<id>», «palavras-passe»)
function chaveDerivada_(fim) {
  var mestre = segredoMestre_();
  if (!mestre) throw new Error("Segurança por configurar: corre configurarSeguranca() no editor do Mestre.");
  return hmac_("nexus:" + fim, bytes_(mestre));
}
// Segredo da turma em texto, para colar em NEXUS_SEGREDO nas Propriedades do Script da turma
function segredoTurmaTexto_(idImpl) { return b64url_(chaveDerivada_("turma:" + idImpl)); }

// ID de implementação a partir do URL /macros/s/<ID>/exec
function idImplementacao_(url) {
  var m = /\/macros\/s\/([A-Za-z0-9_-]+)\/(exec|dev)/.exec(String(url || ""));
  return m ? m[1] : "";
}

// ── Sessões ──
// Formato: v1.<dados em base64url>.<HMAC-SHA256 em base64url>
// Dados: u (ID), t (aluno/prof/terminal), n (nome), a (destino), ce/ca (códigos), iat, exp
function emitirSessao_(dados, destino) {
  var corpo = {};
  Object.keys(dados).forEach(function(k) { corpo[k] = dados[k]; });
  corpo.a = destino;
  corpo.iat = Math.floor(Date.now() / 1000);
  var parte = b64url_(bytes_(JSON.stringify(corpo)));
  var chave = destino === "mestre" ? chaveDerivada_("mestre") : chaveDerivada_("turma:" + destino);
  return SESSAO_VERSAO + "." + parte + "." + b64url_(hmac_(SESSAO_VERSAO + "." + parte, chave));
}
// Devolve os dados da sessão, ou null se a assinatura, o destino ou a validade falharem
function verificarSessao_(token, chaveBytes, destino) {
  var p = String(token || "").split(".");
  if (p.length !== 3 || p[0] !== SESSAO_VERSAO) return null;
  if (!iguaisTempoConstante_(b64url_(hmac_(p[0] + "." + p[1], chaveBytes)), p[2])) return null;
  var dados;
  try { dados = JSON.parse(Utilities.newBlob(b64urlBytes_(p[1])).getDataAsString()); } catch (e) { return null; }
  if (!dados || typeof dados.exp !== "number" || dados.exp < Math.floor(Date.now() / 1000)) return null;
  if (destino && dados.a !== destino) return null;
  return dados;
}
// Fim do dia em Lisboa (23:59:59), em segundos desde 1970
function fimDoDiaLisboa_() {
  var agora = new Date();
  var dia = Utilities.formatDate(agora, "Europe/Lisbon", "yyyy-MM-dd").split("-");
  var off = Utilities.formatDate(agora, "Europe/Lisbon", "Z");          // "+0000" ou "+0100"
  var minutos = (off.charAt(0) === "-" ? -1 : 1) * (Number(off.substr(1, 2)) * 60 + Number(off.substr(3, 2)));
  return Math.floor((Date.UTC(Number(dia[0]), Number(dia[1]) - 1, Number(dia[2]), 23, 59, 59) - minutos * 60000) / 1000);
}

// ── Palavras-passe ──
// Guardadas como s1$<sal>$<HMAC-SHA256(sal:palavra-passe)> com uma chave derivada do segredo-mestre:
// uma cópia da folha Utilizadores não serve para entrar nem para adivinhar palavras-passe offline.
function hashS1_(pwd, sal) {
  return "s1$" + sal + "$" + b64url_(hmac_(sal + ":" + pwd, pimentaPwd_()));
}
function hashNovo_(pwd) { return hashS1_(pwd, Utilities.getUuid().replace(/-/g, "").substring(0, 16)); }
// Confere a palavra-passe com o valor guardado: s1$… (atual), h_… (djb2, versões antigas)
// ou texto simples escrito à mão na célula. migrar=true → guardar já no formato s1.
function confirmaPwd_(guardado, pwd) {
  guardado = String(guardado || "").trim();
  if (!guardado) return {ok: false};
  if (guardado.indexOf("s1$") === 0) {
    var partes = guardado.split("$");
    return {ok: partes.length === 3 && iguaisTempoConstante_(hashS1_(pwd, partes[1]), guardado), migrar: false};
  }
  if (guardado.indexOf("h_") === 0) return {ok: iguaisTempoConstante_(hashPwd(pwd), guardado), migrar: true};
  return {ok: iguaisTempoConstante_(pwd, guardado), migrar: true};
}
// Valor a gravar quando o professor cria ou repõe uma palavra-passe
function valorPwdGuardar_(pwd) {
  pwd = String(pwd);
  if (/^h_[0-9a-z]+$/.test(pwd)) return pwd;   // página antiga: hash djb2 (migra no primeiro login)
  return hashNovo_(pwd);
}

// ── Chave do terminal ──
// Sem a propriedade NEXUS_CHAVE_TERMINAL o terminal é aceite sem chave (saída de emergência,
// fica registado um aviso). Com ela, só passa o terminal com a chave certa.
function verificarChaveTerminal_(chave) {
  var guardada = props_().getProperty(PROP_CHAVE_TERMINAL);
  if (!guardada) return {ok: true, aviso: "terminal aceite sem chave (NEXUS_CHAVE_TERMINAL por definir)"};
  return {ok: iguaisTempoConstante_(String(chave || ""), guardada)};
}

// Turmas conhecidas: folha Turmas e coluna Sheets URL dos utilizadores → [{nome, url, id}]
function turmasConhecidas_(ss) {
  var lista = [], vistos = {};
  function junta(nome, url) {
    var id = idImplementacao_(url);
    if (!id || vistos[id]) return;
    vistos[id] = true;
    lista.push({nome: String(nome || "").trim() || "(sem nome)", url: String(url).trim(), id: id});
  }
  var tSh = ss.getSheetByName(SH_TURMAS);
  if (tSh && tSh.getLastRow() >= 2) {
    tSh.getDataRange().getValues().slice(1).forEach(function(r) { junta(r[0], r[1]); });
  }
  var uSh = ss.getSheetByName(SH_USERS);
  if (uSh && uSh.getLastRow() >= 2) {
    uSh.getDataRange().getValues().slice(1).forEach(function(r) { if (String(r[5]).trim()) junta(r[4], r[5]); });
  }
  return lista;
}

// ── Instalação (correr no editor, uma vez) ──
// 1. Cria o segredo-mestre e a chave do terminal (se ainda não existirem).
// 2. Mostra no registo de execução o segredo de cada turma e a chave do terminal.
function configurarSeguranca() {
  var p = props_();
  var novo = false;
  // v3.8.1: os carimbos são datas do Sheets → a folha fica no fuso de Lisboa
  try {
    var ssFuso = SpreadsheetApp.getActiveSpreadsheet();
    if (ssFuso.getSpreadsheetTimeZone() !== FUSO) ssFuso.setSpreadsheetTimeZone(FUSO);
  } catch (e) {}
  if (!p.getProperty(PROP_SEGREDO_MESTRE)) {
    p.setProperty(PROP_SEGREDO_MESTRE, (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""));
    novo = true;
  }
  if (!p.getProperty(PROP_CHAVE_TERMINAL)) {
    p.setProperty(PROP_CHAVE_TERMINAL, "T" + Utilities.getUuid().replace(/-/g, "").substring(0, 23));
  }
  if (!p.getProperty(PROP_PIMENTA_PWD)) {   // nunca muda: as palavras-passe guardadas dependem dela
    p.setProperty(PROP_PIMENTA_PWD, (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""));
  }
  Logger.log(novo ? "✅ Segredo-mestre criado." : "ℹ️ O segredo-mestre já existia e foi mantido.");
  Logger.log("🔑 Chave do terminal (TERMINAL_KEY no firmware v1.1): " + p.getProperty(PROP_CHAVE_TERMINAL));
  mostrarSegredosTurmas();
}
// Volta a mostrar os segredos das turmas (por exemplo, depois de acrescentar uma turma nova)
function mostrarSegredosTurmas() {
  var lista = turmasConhecidas_(SpreadsheetApp.getActiveSpreadsheet());
  if (!lista.length) { Logger.log("⚠️ Não há turmas com URL nas folhas «Turmas» e «Utilizadores»."); return; }
  Logger.log("Em cada turma: Apps Script → ⚙️ Configurações do projeto → Propriedades do script → " +
             "Adicionar propriedade → Nome: NEXUS_SEGREDO · Valor: o segredo indicado abaixo.");
  lista.forEach(function(t) {
    Logger.log("• " + t.nome + " — " + t.url + "\n  NEXUS_SEGREDO = " + segredoTurmaTexto_(t.id));
  });
}
// EMERGÊNCIA: troca o segredo-mestre. Todas as sessões deixam de valer e é preciso
// voltar a instalar NEXUS_SEGREDO em todas as turmas (ver o registo de execução).
// As palavras-passe e a chave do terminal mantêm-se (NEXUS_PIMENTA_PWD e NEXUS_CHAVE_TERMINAL).
function renovarSegredoMestre() {
  props_().setProperty(PROP_SEGREDO_MESTRE, (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""));
  Logger.log("🔄 Segredo-mestre renovado. Todas as sessões foram invalidadas.");
  mostrarSegredosTurmas();
}

// ─────────────────────────────────────────────────────────────────────
// PONTOS DE ENTRADA
// ─────────────────────────────────────────────────────────────────────
function doGet() {
  return jsonResp({
    ok: true,
    msg: "Nexus ESECCinfãesCTE — Mestre v" + SCRIPT_VERSION + ". Use POST.",
    version: SCRIPT_VERSION,
    seguranca: segurancaAtiva_() ? "ativa" : "por configurar",
    actions: ["login", "ping", "mudarPwd", "getUsers", "addUser", "updateUser", "removeUser",
              "rfidLookup", "rfidPresenca",
              "getTurmas", "saveTurma", "removeTurma"]
  });
}

// v3.8.1 (M2): só as alterações esperam pelo bloqueio, e no máximo ESPERA_BLOQUEIO_MS. O login,
// as leituras e o terminal RFID correm logo (antes, o bloqueio ficava preso enquanto o Mestre
// reencaminhava a presença RFID para a turma). Sem bloqueio a tempo → {err:"ocupado"}.
var ACOES_ESCRITA = ["adduser", "updateuser", "removeuser", "saveturma", "removeturma", "mudarpwd"];
var ESPERA_BLOQUEIO_MS = 10000;

function doPost(e) {
  var ss   = SpreadsheetApp.getActiveSpreadsheet();
  var lock = LockService.getScriptLock();
  var bloqueado = false;
  try {
    var payload = JSON.parse(e.postData.contents);
    var action  = String(payload.action || "ping").toLowerCase();
    var logSh   = getOrCreate(ss, SH_LOG, HDR_LOG, "#173A5B");

    // ── Validação do token (o ping é sempre permitido) ──
    if (action !== "ping" && String(payload.token || "") !== API_TOKEN) {
      registaFalhaToken_(logSh, action, payload);   // v3.10.0 (B8)
      return jsonResp({ok: false, msg: "Acesso negado — token inválido."});
    }

    // ── Controlo de acessos (v3.8.0) ──
    // Quem faz o pedido vem da sessão assinada (payload.sessao) e não de _requesterTipo,
    // que as páginas ainda enviam só para os Apps Script antigos durante a publicação.
    //   ping, login            → abertas (o login tem limite de tentativas)
    //   rfidlookup, rfidpresenca → terminal com chave (NEXUS_CHAVE_TERMINAL)
    //   mudarpwd               → qualquer sessão válida do Mestre
    //   restantes              → sessão de professor
    var sess = null, quem = "—", avisoTerminal = "";
    if (action === "rfidlookup" || action === "rfidpresenca") {
      var ct = verificarChaveTerminal_(payload.chave);
      if (!ct.ok) {
        logSh.appendRow(safeRow([timestamp(), payload.uid || "—", "terminal", "—", action,
                                 "Chave do terminal inválida | " + logPayload(payload)]));
        return jsonResp({ok: false, err: "chave", msg: "Terminal sem chave válida."});
      }
      avisoTerminal = ct.aviso || "";
      quem = "terminal";
    } else if (action !== "ping" && action !== "login") {
      if (!segurancaAtiva_()) {
        return jsonResp({ok: false, err: "configuracao",
                         msg: "Segurança por configurar: corre configurarSeguranca() no editor do Mestre."});
      }
      sess = verificarSessao_(payload.sessao, chaveDerivada_("mestre"), "mestre");
      if (!sess) return jsonResp({ok: false, err: "sessao", msg: "Sessão inválida ou expirada. Entra novamente."});
      quem = sess.t;
      if (action !== "mudarpwd" && sess.t !== "prof") {
        return jsonResp({ok: false, msg: "Ação reservada ao professor."});
      }
    }

    // ── Limite de tentativas (máx. 5 falhadas por ID em 15 min) — login e mudança de palavra-passe ──
    if (action === "login") {
      var rlResult = checkRateLimit(logSh, String(payload.id || ""), "login", 5, 15);
      if (!rlResult.ok) return jsonResp(rlResult);
    }
    if (action === "mudarpwd") {
      var rlPwd = checkRateLimit(logSh, String(sess.u), "mudarpwd", 5, 15);
      if (!rlPwd.ok) return jsonResp(rlPwd);
    }

    if (ACOES_ESCRITA.indexOf(action) >= 0) {
      if (!lock.tryLock(ESPERA_BLOQUEIO_MS)) {
        return jsonResp({ok: false, err: "ocupado", msg: "Servidor ocupado — tenta outra vez dentro de instantes."});
      }
      bloqueado = true;
    }

    var result;

    switch(action) {
      case "ping":        result = {ok: true, msg: "Mestre ativo!", version: SCRIPT_VERSION,
                                    seguranca: segurancaAtiva_() ? "ativa" : "por configurar"}; break;
      case "login":       result = handleLogin(ss, payload);         break;
      case "mudarpwd":    result = handleMudarPwd(ss, payload, sess); break;
      case "getusers":    result = handleGetUsers(ss, payload);      break;
      case "adduser":     result = handleAddUser(ss, payload);       break;
      case "updateuser":  result = handleUpdateUser(ss, payload);    break;
      case "removeuser":  result = handleRemoveUser(ss, payload);    break;
      case "rfidlookup":  result = handleRfidLookup(ss, payload);   break;
      case "rfidpresenca":result = handleRfidPresenca(ss, payload);  break;
      case "getturmas":   result = handleGetTurmas(ss, payload);    break;
      case "saveturma":   result = handleSaveTurma(ss, payload);    break;
      case "removeturma": result = handleRemoveTurma(ss, payload);  break;
      default:            result = {ok: false, msg: "Ação desconhecida: " + action};
    }

    // Registo da ação (HDR_LOG: Timestamp, ID, Tipo, Turma, Ação, Detalhe)
    // v3.7.1: sem palavras-passe nem token no detalhe; textos protegidos contra fórmulas
    // v3.8.0: ID e tipo de quem fez o pedido (da sessão); no login, o ID indicado
    logSh.appendRow(safeRow([
      timestamp(),
      action === "login" ? (payload.id || "—") : (sess ? sess.u : (payload.id || payload.uid || "—")),
      action === "login" ? (result.ok ? result.tipo : "—") : quem,
      payload.turma || result.turma || "—",
      action,
      (result.msg || "ok") + (avisoTerminal ? " | AVISO: " + avisoTerminal : "") + " | " + logPayload(payload)
    ]));

    return jsonResp(result);
  } catch(err) {
    return jsonResp({ok: false, err: "servidor", msg: "Erro: " + err.message});
  } finally {
    if (bloqueado) lock.releaseLock();
  }
}

// ─────────────────────────────────────────────────────────────────────
// RATE LIMIT — conta apenas tentativas FALHADAS (login ou mudarpwd) nos últimos N minutos
// ─────────────────────────────────────────────────────────────────────
var MAX_LINHAS_LIMITE = 1000;   // v3.8.1 (M7): linhas do fim do registo lidas em cada login

function checkRateLimit(logSh, id, acao, maxAttempts, windowMinutes) {
  if (!id || !logSh || logSh.getLastRow() < 2) return {ok: true};
  var cutoff = new Date(Date.now() - windowMinutes * 60 * 1000);
  // v3.8.1: só as últimas MAX_LINHAS_LIMITE linhas (antes lia a folha inteira em cada login)
  var ultima = logSh.getLastRow();
  var nLinhas = Math.min(ultima - 1, MAX_LINHAS_LIMITE);
  var data = logSh.getRange(ultima - nLinhas + 1, 1, nLinhas, HDR_LOG.length).getValues();
  var count = 0;
  for (var r = data.length - 1; r >= 0; r--) {
    var row = data[r];
    var ts = dataDe_(row[0]);   // v3.8.1: data do Sheets ou texto das versões anteriores
    if (!ts) continue;
    if (ts < cutoff) break; // logs são cronológicos, parar cedo
    if (String(row[1]).trim().toLowerCase() !== id.toLowerCase()) continue;
    if (String(row[4]).trim() !== acao) continue;
    // Coluna F (índice 5) = "Detalhe" começa com result.msg
    // Sucesso: o handleLogin devolve "Login OK" (versões antigas: "Bem-vindo…")
    // Falhas: "Password incorreta", "ID e password obrigatórios", "Conta desativada", "Utilizador não encontrado"
    // v3.7.1: antes só se reconheciam "bem-vindo" e "ok", e os logins bem-sucedidos («Login OK»)
    // contavam como falhas — 5 entradas certas em 15 min bloqueavam a conta.
    // v3.8.0: na mudança de palavra-passe, o sucesso é «Palavra-passe alterada.»
    var detalhe = String(row[5] || "").toLowerCase();
    if (detalhe.indexOf("login ok") === 0 || detalhe.indexOf("bem-vindo") === 0 || detalhe.indexOf("ok") === 0 ||
        detalhe.indexOf("palavra-passe alterada") === 0) continue; // sucesso → não conta
    // na mudança de palavra-passe só conta a palavra-passe atual errada (não os erros de validação)
    if (acao === "mudarpwd" && detalhe.indexOf("a palavra-passe atual") !== 0) continue;
    count++;
  }
  if (count >= maxAttempts) {
    return {ok: false, msg: "Demasiadas tentativas falhadas. Espera " + windowMinutes + " minutos ou contacta o administrador."};
  }
  return {ok: true};
}

// ─────────────────────────────────────────────────────────────────────
// EMERGÊNCIA: desbloquear um utilizador bloqueado pelo limite de tentativas
// ─────────────────────────────────────────────────────────────────────
// Como usar: no editor do Apps Script, selecionar esta função no dropdown,
// editar a constante TARGET_ID com o ID a desbloquear (ou deixar "" para
// desbloquear TODOS), e clicar ▶ Executar. Apaga os logs de login do(s)
// utilizador(es) nos últimos 15 minutos.
function emergencyResetRateLimit() {
  var TARGET_ID = ""; // ← põe aqui o ID a desbloquear, ou "" para limpar TODOS
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var logSh = ss.getSheetByName(SH_LOG);
  if (!logSh || logSh.getLastRow() < 2) {
    Logger.log("Log vazio — nada a fazer.");
    return;
  }
  var cutoff = new Date(Date.now() - 15 * 60 * 1000);
  var data = logSh.getDataRange().getValues();
  var rowsToDelete = [];
  for (var r = data.length - 1; r >= 1; r--) {
    var row = data[r];
    var ts = dataDe_(row[0]);   // v3.8.1: data do Sheets ou texto das versões anteriores
    if (!ts) continue;
    if (ts < cutoff) break;
    var acaoLinha = String(row[4]).trim();
    if (acaoLinha !== "login" && acaoLinha !== "mudarpwd") continue;   // v3.8.0: também a mudança de palavra-passe
    if (TARGET_ID && String(row[1]).trim().toLowerCase() !== TARGET_ID.toLowerCase()) continue;
    rowsToDelete.push(r + 1); // linhas numeradas a partir de 1
  }
  // Apagar de baixo para cima para preservar índices
  rowsToDelete.forEach(function(rowNum) { logSh.deleteRow(rowNum); });
  Logger.log("Apagadas " + rowsToDelete.length + " linhas de login e de mudança de palavra-passe dos últimos 15 min" +
             (TARGET_ID ? " para ID " + TARGET_ID : " (todos os utilizadores)"));
}

// ─────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────
function handleLogin(ss, d) {
  var id  = String(d.id || "").trim();
  var pwd = String(d.pwd || "");                 // v3.8.0: palavra-passe tal como foi escrita (HTTPS)
  if (!id || !pwd) return {ok: false, msg: "ID e password obrigatórios."};
  // v3.8.0: o servidor deixa de aceitar o hash djb2 enviado pelo cliente (fecha o «pass-the-hash»)
  if (/^h_[0-9a-z]+$/.test(pwd)) {
    return {ok: false, msg: "Página de login desatualizada. Recarrega o index (Ctrl+F5) e tenta de novo."};
  }
  if (!segurancaAtiva_()) {
    return {ok: false, msg: "Segurança por configurar: o professor tem de correr configurarSeguranca() no Mestre."};
  }

  var sh = ss.getSheetByName(SH_USERS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Sem utilizadores registados."};

  var data = sh.getDataRange().getValues();
  // Colunas: Tipo, ID, Nome, Password(hash), Turma, SheetsURL, CodEst, CodAulas, PwdAulas, Ativo, UID_RFID, CriadoEm
  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    if (String(row[1]).trim().toLowerCase() !== id.toLowerCase()) continue;

    // Conta ativa?
    if (String(row[9]).trim().toLowerCase() === "não" || String(row[9]).trim().toLowerCase() === "nao") {
      return {ok: false, msg: "Conta desativada. Contacta o professor."};
    }

    // Palavra-passe: s1$… (atual), h_… (djb2 antigo) ou texto simples escrito na célula
    var conf = confirmaPwd_(row[3], pwd);
    if (!conf.ok) return {ok: false, msg: "Password incorreta."};
    if (conf.migrar) {
      try { sh.getRange(r + 1, 4).setValue(hashNovo_(pwd)); } catch (e) {}
    }

    return respostaSessao_(ss, row, urlTurmaDoUtilizador_(ss, row), d.manter === true, pwd);
  }

  return {ok: false, msg: "Utilizador não encontrado."};
}

// URL do Sheets da turma de um utilizador: o da própria linha ou, se faltar, o da folha Turmas
function urlTurmaDoUtilizador_(ss, row) {
  var proprio = String(row[5]).trim();
  if (proprio) return proprio;
  var turmaName = String(row[4]).trim().toLowerCase();
  if (!turmaName) return "";
  var turmasSh = ss.getSheetByName(SH_TURMAS);
  if (!turmasSh || turmasSh.getLastRow() < 2) return "";
  var tData = turmasSh.getDataRange().getValues();
  for (var t = 1; t < tData.length; t++) {
    if (String(tData[t][0]).trim().toLowerCase() === turmaName) return String(tData[t][1]).trim();
  }
  return "";
}

// Resposta de login com as sessões assinadas
function respostaSessao_(ss, row, sheetsUrl, manter, pwd) {
  var tipo = String(row[0]).trim().toLowerCase().indexOf("prof") === 0 ? "prof" : "aluno";
  var id = String(row[1]).trim();
  var agora = Math.floor(Date.now() / 1000);
  var exp = tipo === "prof"
    ? agora + (manter ? SESSAO_PROF_DIAS_LONGA * 86400 : SESSAO_PROF_HORAS * 3600)
    : fimDoDiaLisboa_();
  var base = {u: id, t: tipo, n: String(row[2]).trim(), exp: exp};
  if (tipo === "aluno") {
    base.ce = String(row[6]).trim();
    base.ca = String(row[7]).trim();
  }
  var resp = {
    ok: true,
    msg: "Login OK",
    tipo:          tipo,                          // aluno / prof
    id:            id,                            // nº de aluno ou nome de utilizador do professor
    nome:          String(row[2]).trim(),
    turma:         String(row[4]).trim(),
    sheetsUrl:     sheetsUrl || "",
    codigoEstagio: String(row[6]).trim(),
    codigoAulas:   String(row[7]).trim(),
    uidRfid:       String(row[10]).trim(),
    // v3.8.0: sessões assinadas (e já não a palavra-passe das aulas)
    expira:        exp * 1000,
    sessao:        emitirSessao_(base, "mestre")
  };
  // Aviso (não obrigatório) quando a palavra-passe é igual ao ID
  if (pwd !== undefined && String(pwd).trim().toLowerCase() === id.toLowerCase()) resp.pwdFraca = true;
  if (tipo === "aluno") {
    var idImpl = idImplementacao_(sheetsUrl);
    resp.sessaoTurma = idImpl ? emitirSessao_(base, idImpl) : "";
  } else {
    // Professor: uma sessão por turma conhecida (folha Turmas e coluna Sheets URL dos utilizadores)
    resp.sessoesTurma = {};
    turmasConhecidas_(ss).forEach(function(tm) { resp.sessoesTurma[tm.id] = emitirSessao_(base, tm.id); });
    var proprio = idImplementacao_(sheetsUrl);
    if (proprio && !resp.sessoesTurma[proprio]) resp.sessoesTurma[proprio] = emitirSessao_(base, proprio);
  }
  return resp;
}

// ─────────────────────────────────────────────────────────────────────
// MUDAR A PRÓPRIA PALAVRA-PASSE (v3.8.0 — voluntário, a partir do index)
// ─────────────────────────────────────────────────────────────────────
function handleMudarPwd(ss, d, sess) {
  var atual = String(d.pwdAtual || "");
  var nova  = String(d.pwdNova || "");
  if (!atual || !nova) return {ok: false, msg: "Indica a palavra-passe atual e a nova."};
  if (nova.length < PWD_MIN) return {ok: false, msg: "A nova palavra-passe tem de ter pelo menos " + PWD_MIN + " caracteres."};
  if (nova.trim().toLowerCase() === String(sess.u).trim().toLowerCase()) {
    return {ok: false, msg: "A nova palavra-passe não pode ser igual ao teu nº ou nome de utilizador."};
  }
  if (nova === atual) return {ok: false, msg: "A nova palavra-passe tem de ser diferente da atual."};
  var sh = ss.getSheetByName(SH_USERS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Utilizador não encontrado."};
  var data = sh.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][1]).trim().toLowerCase() !== String(sess.u).trim().toLowerCase()) continue;
    if (!confirmaPwd_(data[r][3], atual).ok) return {ok: false, msg: "A palavra-passe atual está incorreta."};
    sh.getRange(r + 1, 4).setValue(hashNovo_(nova));
    return {ok: true, msg: "Palavra-passe alterada."};
  }
  return {ok: false, msg: "Utilizador não encontrado."};
}

// ─────────────────────────────────────────────────────────────────────
// GESTÃO DE UTILIZADORES (área do Professor)
// ─────────────────────────────────────────────────────────────────────
function handleGetUsers(ss, d) {
  var sh = ss.getSheetByName(SH_USERS);
  if (!sh || sh.getLastRow() < 2) return {ok: true, users: [], msg: "Sem utilizadores."};

  var data = sh.getDataRange().getValues();
  var users = [];
  var filterTurma = d.turma ? String(d.turma).trim().toLowerCase() : null;
  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    // Filtra pela turma, se indicada (sem distinguir maiúsculas, como no handleLogin)
    if (filterTurma && String(row[4]).trim().toLowerCase() !== filterTurma) continue;
    users.push({
      tipo:          String(row[0]).trim(),
      id:            String(row[1]).trim(),
      nome:          String(row[2]).trim(),
      turma:         String(row[4]).trim(),
      sheetsUrl:     String(row[5]).trim(),
      codigoEstagio: String(row[6]).trim(),
      codigoAulas:   String(row[7]).trim(),
      pwdAulas:      String(row[8]).trim(),
      ativo:         String(row[9]).trim() !== "Não",
      uidRfid:       String(row[10]).trim(),
      criadoEm:      String(row[11]).trim()
    });
  }
  return {ok: true, users: users, msg: users.length + " utilizadores"};
}

function handleAddUser(ss, d) {
  var sh = getOrCreate(ss, SH_USERS, HDR_USERS, "#1E5631");
  var id = String(d.id || "").trim();
  if (!id) return {ok: false, msg: "ID obrigatório."};

  // ID repetido?
  if (sh.getLastRow() >= 2) {
    var ids = sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().flat().map(function(v){return String(v).trim().toLowerCase();});
    if (ids.indexOf(id.toLowerCase()) >= 0) {
      return {ok: false, msg: "ID '" + id + "' já existe."};
    }
  }

  // v3.10.0 (B8): tipo, turma e URL do Sheets conferidos (a turma fica com o nome da folha Turmas)
  var tipo = String(d.tipo || "aluno").trim().toLowerCase();
  if (tipo.indexOf("prof") === 0) tipo = "prof";
  else if (tipo !== "aluno") return {ok: false, msg: "Tipo inválido: usa «aluno» ou «prof»."};
  var vt = validaTurmaUtilizador_(ss, tipo, d.turma, d.sheetsUrl);
  if (!vt.ok) return vt;

  // v3.8.0: guardada com sal (s1$…); sem palavra-passe indicada, fica igual ao ID
  var pwdHash = valorPwdGuardar_(d.pwd ? String(d.pwd) : id);

  sh.appendRow(safeRow([
    tipo,
    id,
    d.nome || "",
    pwdHash,
    vt.turma,
    String(d.sheetsUrl || "").trim(),
    d.codigoEstagio || "",
    d.codigoAulas || "",
    d.pwdAulas || "",
    d.ativo !== false ? "Sim" : "Não",
    d.uidRfid || "",
    timestamp()
  ]));

  // Formatação da linha
  var lastRow = sh.getLastRow();
  sh.getRange(lastRow, 1, 1, HDR_USERS.length)
    .setBackground(lastRow % 2 === 0 ? "#F4F9F5" : "#FFFFFF");

  return vt.aviso ? {ok: true, msg: "Utilizador '" + id + "' adicionado. " + vt.aviso, aviso: vt.aviso}
                  : {ok: true, msg: "Utilizador '" + id + "' adicionado."};
}
// ── Turma e URL dos utilizadores (v3.10.0, B8) ──
// Um aluno precisa de chegar ao Sheets da sua turma: pelo URL da própria linha ou pelo da turma na
// folha Turmas (ver urlTurmaDe_ no login). Os professores podem ficar sem turma.
var PREFIXO_URL_SHEETS = "https://script.google.com/";
// Turma da folha Turmas com este nome (sem distinguir maiúsculas): {nome, url} ou null
function turmaRegistada_(ss, nome) {
  var alvo = String(nome === undefined || nome === null ? "" : nome).trim().toLowerCase();
  if (!alvo) return null;
  var sh = ss.getSheetByName(SH_TURMAS);
  if (!sh || sh.getLastRow() < 2) return null;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  for (var r = 0; r < data.length; r++) {
    if (String(data[r][0]).trim().toLowerCase() === alvo) {
      return {nome: String(data[r][0]).trim(), url: String(data[r][1]).trim()};
    }
  }
  return null;
}
// Confere a turma e o URL de um utilizador: {ok:false, msg} ou {ok:true, turma, aviso}
function validaTurmaUtilizador_(ss, tipo, turma, sheetsUrl) {
  turma = String(turma === undefined || turma === null ? "" : turma).trim();
  sheetsUrl = String(sheetsUrl === undefined || sheetsUrl === null ? "" : sheetsUrl).trim();
  if (sheetsUrl && sheetsUrl.indexOf(PREFIXO_URL_SHEETS) !== 0) {
    return {ok: false, msg: "URL do Sheets inválido: deve começar por " + PREFIXO_URL_SHEETS + "macros/s/…"};
  }
  if (!turma) {
    if (tipo !== "prof" && !sheetsUrl) return {ok: false, msg: "Indica a turma do aluno (ou o URL do Sheets da turma)."};
    return {ok: true, turma: "", aviso: ""};
  }
  var reg = turmaRegistada_(ss, turma);
  if (reg) return {ok: true, turma: reg.nome, aviso: ""};
  if (!sheetsUrl) {
    return {ok: false, msg: "A turma '" + turma + "' não está na folha Turmas do Mestre e não foi indicado o URL do Sheets da turma."};
  }
  return {ok: true, turma: turma, aviso: "A turma '" + turma + "' não está na folha Turmas do Mestre (fica com o URL indicado)."};
}

function handleUpdateUser(ss, d) {
  var sh = ss.getSheetByName(SH_USERS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Sem utilizadores."};

  var id = String(d.id || "").trim().toLowerCase();
  var data = sh.getDataRange().getValues();

  for (var r = 1; r < data.length; r++) {
    if (String(data[r][1]).trim().toLowerCase() !== id) continue;
    var rowNum = r + 1;
    // v3.10.0 (B8): a turma e o URL indicados são conferidos como no addUser
    if (d.turma !== undefined || d.sheetsUrl !== undefined) {
      var tipoU = String(data[r][0]).trim().toLowerCase().indexOf("prof") === 0 ? "prof" : "aluno";
      var vt = validaTurmaUtilizador_(ss, tipoU, d.turma !== undefined ? d.turma : data[r][4],
                                      d.sheetsUrl !== undefined ? d.sheetsUrl : data[r][5]);
      if (!vt.ok) return vt;
      if (d.turma !== undefined) d.turma = vt.turma;
      if (d.sheetsUrl !== undefined) d.sheetsUrl = String(d.sheetsUrl || "").trim();
    }
    // Atualiza só os campos indicados
    if (d.nome !== undefined)          sh.getRange(rowNum, 3).setValue(cellSafe(d.nome));
    if (d.pwd !== undefined)           sh.getRange(rowNum, 4).setValue(valorPwdGuardar_(d.pwd));
    if (d.turma !== undefined)         sh.getRange(rowNum, 5).setValue(cellSafe(d.turma));
    if (d.sheetsUrl !== undefined)     sh.getRange(rowNum, 6).setValue(cellSafe(d.sheetsUrl));
    if (d.codigoEstagio !== undefined) sh.getRange(rowNum, 7).setValue(cellSafe(d.codigoEstagio));
    if (d.codigoAulas !== undefined)   sh.getRange(rowNum, 8).setValue(cellSafe(d.codigoAulas));
    if (d.pwdAulas !== undefined)      sh.getRange(rowNum, 9).setValue(cellSafe(d.pwdAulas));
    if (d.ativo !== undefined)         sh.getRange(rowNum, 10).setValue(d.ativo ? "Sim" : "Não");
    if (d.uidRfid !== undefined)       sh.getRange(rowNum, 11).setValue(cellSafe(d.uidRfid));
    return {ok: true, msg: "Utilizador '" + id + "' atualizado."};
  }
  return {ok: false, msg: "Utilizador não encontrado."};
}

function handleRemoveUser(ss, d) {
  var sh = ss.getSheetByName(SH_USERS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Sem utilizadores."};

  var id = String(d.id || "").trim().toLowerCase();
  var data = sh.getDataRange().getValues();

  for (var r = 1; r < data.length; r++) {
    if (String(data[r][1]).trim().toLowerCase() !== id) continue;
    sh.deleteRow(r + 1);
    return {ok: true, msg: "Utilizador '" + id + "' removido."};
  }
  return {ok: false, msg: "Utilizador não encontrado."};
}

// ─────────────────────────────────────────────────────────────────────
// RFID: CONSULTA E PRESENÇA (terminais ESP32/RPi)
// ─────────────────────────────────────────────────────────────────────
function handleRfidLookup(ss, d) {
  var uid = String(d.uid || "").trim().toUpperCase();
  if (!uid) return {ok: false, msg: "UID obrigatório."};

  var sh = ss.getSheetByName(SH_USERS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Sem utilizadores."};

  var data = sh.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][10]).trim().toUpperCase() !== uid) continue;
    if (String(data[r][9]).trim().toLowerCase() === "não") {
      return {ok: false, msg: "Conta desativada."};
    }
    return {
      ok: true,
      msg: "UID encontrado",
      id:    String(data[r][1]).trim(),
      nome:  String(data[r][2]).trim(),
      turma: String(data[r][4]).trim(),
      // v3.8.0: como no login — se a linha não tiver URL, usa o da turma na folha Turmas
      sheetsUrl: urlTurmaDoUtilizador_(ss, data[r])
    };
  }
  return {ok: false, msg: "Cartão não registado."};
}

function handleRfidPresenca(ss, d) {
  // 1. Procura o UID
  var lookup = handleRfidLookup(ss, d);
  if (!lookup.ok) return lookup;

  // 2. URL do Sheets da turma
  var sheetsUrl = lookup.sheetsUrl;
  if (!sheetsUrl) return {ok: false, msg: "Sem URL do Sheets para " + lookup.nome};

  var mode = String(d.mode || "estagio").toLowerCase();
  // v3.8.0: sessão «terminal» de 2 min, assinada com o segredo da turma de destino
  var idImpl = idImplementacao_(sheetsUrl);
  var sessaoTerminal = (idImpl && segredoMestre_()) ? emitirSessao_({
    u: "terminal", t: "terminal", n: String(d.terminal || "Terminal RFID"),
    exp: Math.floor(Date.now() / 1000) + SESSAO_TERMINAL_SEG
  }, idImpl) : "";
  var payload;

  if (mode === "aula") {
    // ── Modo aula: envia rfidAulaRegisto ──
    // v3.7.1: o reencaminhamento identifica-se como terminal (o Code.gs assume "aluno" por defeito)
    payload = {
      action: "rfidaularegisto",
      _requesterTipo: "terminal",
      alunoId: "rfid_" + String(d.uid).trim(),
      alunoNome: lookup.nome,
      nAluno: lookup.id,
      tipo: d.tipo || "entrada",
      terminal: d.terminal || "Terminal RFID",
      sessao: sessaoTerminal,
      token: API_TOKEN
    };
  } else {
    // ── Modo estágio: envia presencaRegisto ──
    payload = {
      action: "presencaRegisto",
      _requesterTipo: "terminal",
      alunoId: "rfid_" + String(d.uid).trim(),
      alunoNome: lookup.nome,
      nAluno: lookup.id,
      tipo: d.tipo || "entrada",
      lat: d.lat || 0,
      lng: d.lng || 0,
      acc: 0,
      dist: 0,
      raio: 0,
      valid: true,
      localNome: d.terminal || "Terminal RFID",
      atraso: 0,
      pontualidade: d.tipo === "entrada" ? "presente" : "",
      sessao: sessaoTerminal,
      token: API_TOKEN
    };
  }

  try {
    var options = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
      followRedirects: true
    };

    var response = UrlFetchApp.fetch(sheetsUrl, options);
    var result = JSON.parse(response.getContentText());

    // v3.8.0: se a turma recusar o reencaminhamento, mensagem curta para o OLED do terminal
    // (a linha de cima do ecrã leva cerca de 20 caracteres)
    var msgErro = result.msg || "Erro";
    if (result.err === "configuracao") msgErro = "Turma sem segredo";
    else if (result.err === "sessao") msgErro = sessaoTerminal ? "Segredo turma errado" : "Mestre sem segredo";
    var resposta = {
      ok: result.ok,
      msg: result.ok ? (result.repetido ? "Já registado" : "Presença registada") : msgErro,
      nome: lookup.nome,
      turma: lookup.turma,
      id: lookup.id,
      mode: mode
    };
    if (!result.ok && result.err) resposta.err = "turma_" + result.err;
    return resposta;
  } catch(e) {
    return {ok: false, msg: "Erro ao registar: " + e.message, nome: lookup.nome};
  }
}

// ─────────────────────────────────────────────────────────────────────
// TURMAS
// ─────────────────────────────────────────────────────────────────────
function getOrCreateTurmas(ss) {
  var sh = ss.getSheetByName(SH_TURMAS);
  if (!sh) {
    sh = ss.insertSheet(SH_TURMAS);
    sh.appendRow(["Turma", "SheetsURL", "Ano Letivo", "Criado Em"]);
    sh.getRange(1, 1, 1, 4).setBackground("#153C22").setFontColor("#fff").setFontWeight("bold");
    sh.setColumnWidth(1, 160);
    sh.setColumnWidth(2, 400);
    sh.setColumnWidth(3, 100);
    sh.setFrozenRows(1);
  }
  return sh;
}

function handleGetTurmas(ss, d) {
  var sh = ss.getSheetByName(SH_TURMAS);
  if (!sh || sh.getLastRow() < 2) return {ok: true, turmas: []};
  var data = sh.getDataRange().getValues();
  var turmas = [];
  for (var r = 1; r < data.length; r++) {
    turmas.push({
      turma:     String(data[r][0]).trim(),
      sheetsUrl: String(data[r][1]).trim(),
      anoLetivo: String(data[r][2]).trim()
    });
  }
  return {ok: true, turmas: turmas};
}

function handleSaveTurma(ss, d) {
  var nome = String(d.turma || "").trim();
  if (!nome) return {ok: false, msg: "Nome da turma obrigatório."};
  var sh = getOrCreateTurmas(ss);
  var data = sh.getDataRange().getValues();
  // Atualiza, se já existir
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][0]).trim().toLowerCase() === nome.toLowerCase()) {
      if (d.sheetsUrl !== undefined) sh.getRange(r + 1, 2).setValue(cellSafe(d.sheetsUrl));
      if (d.anoLetivo !== undefined) sh.getRange(r + 1, 3).setValue(cellSafe(d.anoLetivo));
      return {ok: true, msg: "Turma '" + nome + "' atualizada."};
    }
  }
  // Nova turma
  sh.appendRow(safeRow([nome, d.sheetsUrl || "", d.anoLetivo || "", timestamp()]));
  return {ok: true, msg: "Turma '" + nome + "' registada."};
}

function handleRemoveTurma(ss, d) {
  var nome = String(d.turma || "").trim();
  if (!nome) return {ok: false, msg: "Nome da turma obrigatório."};
  // v3.10.0 (B8): uma turma com utilizadores no Mestre não se remove (ficariam sem o Sheets da turma)
  var shU = ss.getSheetByName(SH_USERS);
  if (shU && shU.getLastRow() >= 2) {
    var turmasU = shU.getRange(2, 5, shU.getLastRow() - 1, 1).getValues();
    var n = 0;
    for (var u = 0; u < turmasU.length; u++) {
      if (String(turmasU[u][0]).trim().toLowerCase() === nome.toLowerCase()) n++;
    }
    if (n) {
      return {ok: false, msg: "A turma '" + nome + "' ainda tem " + n + " utilizador(es) no Mestre. " +
                              "Muda-os de turma ou remove-os primeiro."};
    }
  }
  var sh = ss.getSheetByName(SH_TURMAS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Turma não encontrada."};
  var data = sh.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][0]).trim().toLowerCase() === nome.toLowerCase()) {
      sh.deleteRow(r + 1);
      return {ok: true, msg: "Turma '" + nome + "' removida."};
    }
  }
  return {ok: false, msg: "Turma não encontrada."};
}


/* ═══════════════════════════════════════════════════════════════════
   BACKUP AUTOMÁTICO SEMANAL (v3.6.5)
   Instalação (uma única vez, no editor do Apps Script):
     1. Selecionar a função "setupBackupTrigger" no dropdown do topo
     2. ▶ Executar → autorizar os novos acessos (Drive)
     3. (Opcional) Correr "weeklyBackup" para criar já a primeira cópia
   Cria uma cópia datada do Sheets Mestre todos os domingos (~03:00)
   na pasta "Nexus Backups" do Drive e mantém as últimas BACKUP_KEEP.
   ═══════════════════════════════════════════════════════════════════ */
var BACKUP_FOLDER = "Nexus Backups";
var BACKUP_KEEP   = 8;   // ~2 meses de cópias semanais

function weeklyBackup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  // Pasta de backups (criada se não existir)
  var it = DriveApp.getFoldersByName(BACKUP_FOLDER);
  var folder = it.hasNext() ? it.next() : DriveApp.createFolder(BACKUP_FOLDER);

  // Cópia datada
  var stamp = Utilities.formatDate(new Date(), FUSO, "yyyy-MM-dd");
  var name = ss.getName() + " — Backup " + stamp;
  copiaSemScript_(ss, name, folder);   // v3.11.1: antes makeCopy (duplicava o projeto Apps Script)

  // Rotação: manter apenas as BACKUP_KEEP cópias mais recentes DESTE sheet
  var prefix = ss.getName() + " — Backup ";
  var copies = [];
  var files = folder.getFiles();
  while (files.hasNext()) {
    var f = files.next();
    if (f.getName().indexOf(prefix) === 0) copies.push(f);
  }
  copies.sort(function(a, b) { return b.getDateCreated() - a.getDateCreated(); });
  for (var i = BACKUP_KEEP; i < copies.length; i++) copies[i].setTrashed(true);

  // Registo (HDR_LOG: Timestamp, ID, Tipo, Turma, Ação, Detalhe)
  try {
    var logSh = ss.getSheetByName(SH_LOG);
    if (logSh) logSh.appendRow([new Date(), "sistema", "backup", "", "backup", "Backup semanal criado: " + name]);
  } catch (e) {}

  // v3.8.1 (M7): o «Log Acessos» guarda os últimos ARQUIVO_DIAS dias; o resto vai para o arquivo anual
  try {
    var n = arquivarRegistos_();
    if (n) ss.getSheetByName(SH_LOG).appendRow([new Date(), "sistema", "arquivo", "", "arquivo", n + " linhas do registo arquivadas"]);
  } catch (e) {
    try { ss.getSheetByName(SH_LOG).appendRow([new Date(), "sistema", "ERRO", "", "arquivo", "Arquivo do registo: " + e.message]); } catch (e2) {}
  }
}

// v3.11.1: a cópia semanal é um Sheets novo com as folhas copiadas (Sheet.copyTo), sem o projeto Apps Script
// ligado. Com File.makeCopy, o Drive duplicava também o projeto Apps Script do Sheets em cada
// cópia, e a lista do Apps Script enchia-se de projetos repetidos. Devolve o Sheets da cópia.
function copiaSemScript_(ss, nome, pasta) {
  var dest = SpreadsheetApp.create(nome);
  var inicial = dest.getSheets()[0];
  inicial.setName("__nexus_copia_" + Date.now());   // evita choque com uma folha «Folha1»/«Sheet1» do original
  var folhas = ss.getSheets();
  for (var i = 0; i < folhas.length; i++) {
    var c = folhas[i].copyTo(dest);                  // valores, fórmulas e formatação
    c.setName(folhas[i].getName());                  // copyTo dá «Cópia de …»
    if (folhas[i].isSheetHidden()) c.hideSheet();
  }
  dest.deleteSheet(inicial);
  try { dest.setSpreadsheetTimeZone(ss.getSpreadsheetTimeZone()); } catch (e) {}
  try { dest.setSpreadsheetLocale(ss.getSpreadsheetLocale()); } catch (e) {}
  DriveApp.getFileById(dest.getId()).moveTo(pasta);
  return dest;
}

/* ═══════════════════════════════════════════════════════════════════
   ARQUIVO DO REGISTO (v3.8.1, achado M7)
   O «Log Acessos» guarda os últimos ARQUIVO_DIAS dias. As linhas mais antigas passam para
   «<nome do Sheets> — Arquivo de registos <ano>», na pasta «Nexus Backups». Corre no gatilho
   semanal (weeklyBackup); para correr já: escolher arquivarRegistosAgora → ▶ Executar.
   ═══════════════════════════════════════════════════════════════════ */
var ARQUIVO_DIAS = 60;

function arquivarRegistosAgora() {
  var n = arquivarRegistos_();
  Logger.log(n ? "✅ " + n + " linhas do registo arquivadas na pasta «" + BACKUP_FOLDER + "»."
               : "Nada para arquivar: o registo só tem os últimos " + ARQUIVO_DIAS + " dias.");
}

function arquivarRegistos_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SH_LOG);
  if (!sh || sh.getLastRow() < 2) return 0;
  var ncol = Math.max(sh.getLastColumn(), HDR_LOG.length);
  var dados = sh.getRange(2, 1, sh.getLastRow() - 1, ncol).getValues();
  var limite = new Date(Date.now() - ARQUIVO_DIAS * 86400000);
  var n = 0;
  while (n < dados.length) {
    var dt = dataDe_(dados[n][0]);
    if (!dt || dt >= limite) break;
    n++;
  }
  if (!n) return 0;
  var porAno = {};
  for (var i = 0; i < n; i++) {
    var ano = Utilities.formatDate(dataDe_(dados[i][0]), FUSO, "yyyy");
    if (!porAno[ano]) porAno[ano] = [];
    porAno[ano].push(safeRow(dados[i]));   // safeRow: um texto «=…» não vira fórmula
  }
  var anos = Object.keys(porAno);
  for (var k = 0; k < anos.length; k++) {
    var folha = abrirArquivo_(ss, anos[k], HDR_LOG, ncol).getSheets()[0];
    var linhas = porAno[anos[k]];
    folha.getRange(folha.getLastRow() + 1, 1, linhas.length, ncol).setValues(linhas);
  }
  sh.deleteRows(2, n);
  return n;
}

function abrirArquivo_(ss, ano, cabecalho, ncol) {
  var nome = ss.getName() + " — Arquivo de registos " + ano;
  var it = DriveApp.getFoldersByName(BACKUP_FOLDER);
  var pasta = it.hasNext() ? it.next() : DriveApp.createFolder(BACKUP_FOLDER);
  var existentes = pasta.getFilesByName(nome);
  if (existentes.hasNext()) return SpreadsheetApp.openById(existentes.next().getId());
  var novo = SpreadsheetApp.create(nome);
  DriveApp.getFileById(novo.getId()).moveTo(pasta);
  var folha = novo.getSheets()[0];
  var cab = cabecalho.slice(0, ncol);
  while (cab.length < ncol) cab.push("");
  folha.getRange(1, 1, 1, ncol).setValues([cab]).setFontWeight("bold");
  folha.setFrozenRows(1);
  return novo;
}

function setupBackupTrigger() {
  // Remove triggers antigos desta função (idempotente)
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "weeklyBackup") ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("weeklyBackup")
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(3)
    .create();
  Logger.log("✅ Backup semanal agendado (domingos ~03:00) para: " +
             SpreadsheetApp.getActiveSpreadsheet().getName());
}
