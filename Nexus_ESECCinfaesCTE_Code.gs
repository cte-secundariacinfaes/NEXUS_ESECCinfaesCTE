// ═══════════════════════════════════════════════════════════════════════════
// Nexus ESECCinfãesCTE — Google Apps Script da turma  (versão: ver SCRIPT_VERSION)
// ─────────────────────────────────────────────────────────────────────────
// COMO INSTALAR (turma nova):
//   1. No Sheets da turma: Extensões → Apps Script → cola este código
//   2. Implementar → Nova implementação → Aplicação Web
//      • Executar como: "Eu"
//      • Quem tem acesso: "Qualquer pessoa"
//   3. Copia o URL → regista-o no Mestre (folha "Turmas") ou na app (⚙️ Gerir)
//
// COMO ATUALIZAR (turma existente — mantém o URL):
//   Implementar → Gerir implementações → ✏️ → Versão: "Nova versão" → Implementar
//   (nunca "Nova implementação": muda o URL)
//
// SEGURANÇA (v3.8.0) — antes da «Nova versão», instalar o segredo da turma:
//   ⚙️ Configurações do projeto → Propriedades do script → Adicionar propriedade
//   Nome: NEXUS_SEGREDO · Valor: o que o Mestre mostra em configurarSeguranca()
//   Sem ele a turma só responde ao ping. Ver o DEPLOY.md.
//
// ROBUSTEZ (v3.8.1):
//   • Só as escritas esperam pelo bloqueio (até 10 s); se estiver ocupado, responde
//     {err:"ocupado"} e as páginas repetem o pedido. As presenças não se duplicam.
//   • Datas e horas sempre em Europe/Lisbon; os carimbos são datas do Sheets.
//   • A configuração publicada guarda-se em blocos (folha «Configuração», A4…, B4 = n.º).
//   • O registo guarda 60 dias; o resto vai para «<Sheets> — Arquivo de registos <ano>»,
//     na pasta «Nexus Backups» (no gatilho semanal; ou correr arquivarRegistosAgora).
//
// IDENTIDADE VISUAL (v3.9.0):
//   • Cores da formatação das folhas segundo o CODEX 2026/2027 (cabeçalhos verdes); a lógica não muda.
//     As folhas já formatadas só mudam de cor quando forem recriadas ou reformatadas.
//
// LOTE 4 (v3.10.0; a v3.10.1 só muda a versão — as correções dessa versão são nas páginas):
//   • Presenças de estágio: o servidor recalcula a distância ao local de estágio e decide o
//     «No Estágio?»; o que a página indicou fica na coluna «No Estágio? (página)».
//   • Tomada de conhecimento: a imagem da assinatura vai para uma pasta privada do Drive
//     («Nexus Assinaturas»); correr configurarAssinaturas() uma vez no editor (ver DEPLOY).
//   • As falhas de token ficam no «Registo»; getVotes e getProfVotes leem as colunas pelo cabeçalho.
//
// FOLHAS CRIADAS AUTOMATICAMENTE:
//   Votos              — pares (critérios dinâmicos)
//   Votos Individuais  — avaliação por membro
//   Avaliação Professor — avaliações do professor
//   Resumo Pares       — médias pares por grupo
//   Resumo Professor   — médias professor com pesos
//   Sorteio            — ordem de apresentação
//   Presenças Estágio  — registos de entrada/saída com GPS
//   Presenças Aulas    — registos de presenças em aulas práticas
//   Feedback Estágio   — feedback diário dos alunos de estágio
//   Tomada Conhecimento — tomadas de conhecimento (com a ligação da imagem da assinatura)
//   Registo            — log interno
//   AA_<ABREV>         — autoavaliação por UFCD (criado automaticamente)
//                        ex: "AA_EAC", "AA_UFCD6059", "AA_IE"
//
// LÓGICA DAS ABREVIATURAS:
//   "Eletrónica, Automação e Computadores" → AA_EAC
//   "Instalações Elétricas"                → AA_IE
//   "UFCD 6059 — PLCs"                     → AA_UFCD6059
//   Se a disciplina já começa com "UFCD", usa "UFCD" + número
// ═══════════════════════════════════════════════════════════════════════════

const SH_PRESENCAS = "Presenças Estágio";
const SH_AULAS     = "Presenças Aulas";
const SH_PRES_FB   = "Feedback Estágio";
const SH_CONFIG    = "Configuração";
const SH_VOTES    = "Votos";
const SH_MEMBERS  = "Votos Individuais";
const SH_PROF     = "Avaliação Professor";
const SH_SUMMARY  = "Resumo Pares";
const SH_SUMPROF  = "Resumo Professor";
const SH_DRAW     = "Sorteio";
const SH_LOG      = "Registo";
const AA_PREFIX   = "AA_";   // prefixo das folhas de autoavaliação

const HDR_BG    = "#1E5631";
const HDR_COLOR = "#FFFFFF";
const AA_HDR_BG = "#153C22";  // verde escuro para as folhas de autoavaliação

// ── Segurança ─────────────────────────────────────────────────────────
// Tem de coincidir com o token do index.html, Professor.html e Aluno.html.
// Nota: o token está no código público das páginas; só afasta pedidos casuais.
// Desde a v3.8.0 o controlo de acessos faz-se com a sessão assinada (ver SEGURANÇA).
const API_TOKEN = "nexus_eac_2026_token";
const SCRIPT_VERSION = "3.11.1";   // devolvida no ping — verificação frontend↔backend

const HDR_DRAW    = ["Posição","Grupo ID","Nome do Grupo","Título","Timestamp"];
const HDR_LOG     = ["Timestamp","Tipo","Mensagem","Detalhe"];
const HDR_MEMBERS = ["Timestamp","Grupo ID","Nome do Grupo","Membro",
                     "Participação","Conhecimento","Clareza Individual",
                     "Média Membro (0–20)","Sessão ID"];
const HDR_PRESENCAS = ["Timestamp","Aluno ID","Nome Aluno","Tipo","Latitude","Longitude",
                       "Precisão (m)","Distância (m)","Raio Local (m)","Local Estágio",
                       "No Estágio?","Hora Formatada","Data","Atraso (min)","Pontualidade","Nº Aluno",
                       "No Estágio? (página)"];   // v3.10.0 (M5): o valor que a página calculou
const HDR_AULAS     = ["Timestamp","Sessão ID","Disciplina","Módulo","Data Aula",
                       "Hora Início","Aluno ID","Nome Aluno","Hora Marcação",
                       "Atraso (min)","Estado","Sumário","Descrição Aluno","Avaliação (0-10)","Nº Aluno"];

// ─────────────────────────────────────────────────────────────────────────
// ABREVIATURA DA DISCIPLINA → nome do tab
// ─────────────────────────────────────────────────────────────────────────
function disciplinaToSheetName(disciplina) {
  if (!disciplina) return AA_PREFIX + "GERAL";
  const d = disciplina.trim();

  // Se começa com "UFCD" seguido de número, usa "UFCD" + número
  const ufcdMatch = d.match(/UFCD\s*(\d+)/i);
  if (ufcdMatch) return AA_PREFIX + "UFCD" + ufcdMatch[1];

  // Palavras a ignorar na abreviatura
  const stop = new Set(["e","de","da","do","das","dos","a","o","em","por","para","com","na","no"]);

  // Divide em partes: os números ficam inteiros; das palavras fica a inicial em maiúscula
  const tokens = d.replace(/[,–—\/\\()\[\]]/g, " ").match(/[0-9]+|[^\s0-9]+/g) || [];
  let abbrev = "";
  tokens.forEach(function(tok) {
    if (/^[0-9]+$/.test(tok)) {
      abbrev += tok;                              // número inteiro: 6027 → "6027"
    } else if (!stop.has(tok.toLowerCase()) && tok.length > 0) {
      abbrev += tok[0].toUpperCase();            // inicial da palavra
    }
  });

  if (!abbrev) abbrev = d.substring(0, 4).replace(/\s/g, "").toUpperCase();
  return AA_PREFIX + abbrev.substring(0, 15);   // o nome de um separador do Sheets tem limite de 31 caracteres
}

// ─────────────────────────────────────────────────────────────────────────
// PONTO DE ENTRADA
// ─────────────────────────────────────────────────────────────────────────
// v3.8.1 (M2): só as ações que escrevem no Sheets esperam pelo bloqueio, e no máximo
// ESPERA_BLOQUEIO_MS; as leituras e o ping correm logo. Se o bloqueio não chegar a tempo,
// a resposta é {err:"ocupado"} — as páginas repetem e a fila do Aluno guarda o envio.
var ACOES_ESCRITA = ["vote","membervote","profvote","profsummary","draw","summary","clearvotes",
                     "autoavsubmit","clearautoav","deleteautoavsheet","presencaregisto","aularegisto",
                     "aulafeedback","presencafeedback","saveconfig","rfidaularegisto","tomaconhecimento"];
var ESPERA_BLOQUEIO_MS = 10000;

function doPost(e) {
  const ss   = SpreadsheetApp.getActiveSpreadsheet();
  const lock = LockService.getScriptLock();
  var bloqueado = false;
  try {
    const payload = JSON.parse(e.postData.contents);
    const action  = String(payload.action || "vote").toLowerCase();
    const logSh   = getOrCreate(ss, SH_LOG, HDR_LOG);
    // ── Validação do token (o ping é sempre permitido) ──
    if (action !== "ping" && String(payload.token || "") !== API_TOKEN) {
      registaFalhaToken_(logSh, action, payload);   // v3.10.0 (B8)
      return jsonResp({ok: false, msg: "Acesso negado."});
    }

    // ── Controlo de acessos (v3.8.0) ──
    // Quem faz o pedido vem da sessão assinada pelo Mestre (payload.sessao), verificada com o
    // segredo desta turma. O _requesterTipo que as páginas ainda enviam é ignorado.
    //   ping                 → aberto (diz se a segurança está ativa e se a sessão foi aceite)
    //   aluno                → ACOES_ALUNO, com o nº e o nome tirados da sessão
    //   terminal (RFID)      → ACOES_TERMINAL (reencaminhado pelo Mestre)
    //   prof                 → todas
    var chave = segredoTurma_();
    var sess = chave ? verificarSessao_(payload.sessao, chave) : null;
    if (action !== "ping") {
      if (!chave) {
        return jsonResp({ok: false, err: "configuracao",
          msg: "Segurança por configurar nesta turma: falta a propriedade NEXUS_SEGREDO (ver DEPLOY)."});
      }
      if (!sess) return jsonResp({ok: false, err: "sessao", msg: "Sessão inválida ou expirada. Entra novamente."});
      if (sess.t === "aluno" && ACOES_ALUNO.indexOf(action) < 0) {
        return jsonResp({ok: false, msg: "Ação não permitida para alunos."});
      }
      if (sess.t === "terminal" && ACOES_TERMINAL.indexOf(action) < 0) {
        return jsonResp({ok: false, msg: "Ação não permitida para o terminal."});
      }
      if (sess.t === "aluno") {
        var ident = aplicarIdentidadeAluno_(ss, action, payload, sess);
        if (!ident.ok) {
          appendLog(logSh, action, ident.msg, "[aluno:" + sess.u + "] " + logPayload(payload));
          return jsonResp(ident);
        }
      }
    }
    var tipo = sess ? sess.t : "—";

    // v3.10.0 (B9): a imagem da assinatura vai para o Drive antes do bloqueio (não atrasa as outras escritas)
    if (action === "tomaconhecimento") preparaAssinatura_(ss, payload);

    if (ACOES_ESCRITA.indexOf(action) >= 0) {
      if (!lock.tryLock(ESPERA_BLOQUEIO_MS)) {
        return jsonResp({ok: false, err: "ocupado", msg: "Servidor ocupado — tenta outra vez dentro de instantes."});
      }
      bloqueado = true;
    }

    let result;
    switch(action) {
      case "vote":             result = handleVote(ss, payload);          break;
      case "membervote":       result = handleMemberVote(ss, payload);    break;
      case "profvote":         result = handleProfVote(ss, payload);      break;
      case "profsummary":      result = handleProfSummary(ss, payload);   break;
      case "draw":             result = handleDraw(ss, payload);          break;
      case "summary":          result = handleSummary(ss, payload);       break;
      case "clearvotes":       result = handleClearVotes(ss);             break;
      case "ping":             result = {ok:true, msg:"Script ativo!", version: SCRIPT_VERSION,
                                         seguranca: chave ? "ativa" : "por configurar",
                                         sessao: !payload.sessao ? "ausente" : (sess ? "aceite" : "recusada")}; break;
      case "getvotes":         result = handleGetVotes(ss, payload);      break;
      case "autoavsubmit":     result = handleAutoAvSubmit(ss, payload);  break;
      case "getautoav":        result = handleGetAutoAv(ss, payload);     break;
      case "listautoavsheets": result = handleListAutoAvSheets(ss);       break;
      case "clearautoav":      result = handleClearAutoAv(ss, payload);   break;
      case "deleteautoavsheet": result = handleDeleteAutoAvSheet(ss, payload); break;
      case "getprofvotes":     result = handleGetProfVotes(ss, payload);  break;
      case "presencaregisto":  result = handlePresencaRegisto(ss, payload); break;
      case "getpresencas":     result = handleGetPresencas(ss, payload, tipo === "aluno");    break;
      case "aularegisto":      result = handleAulaRegisto(ss, payload);     break;
      case "getaulasregistos": result = handleGetAulasRegistos(ss, payload, tipo === "aluno"); break;
      case "aulafeedback":     result = handleAulaFeedback(ss, payload);     break;
      case "presencafeedback": result = handlePresencaFeedback(ss, payload); break;
      case "saveconfig":       result = handleSaveConfig(ss, payload);       break;
      case "getconfig":        result = handleGetConfig(ss, sess);           break;
      case "rfidaularegisto": result = handleRfidAulaRegisto(ss, payload);  break;
      case "tomaconhecimento": result = handleTomaConhecimento(ss, payload);  break;
      default:               result = {ok:false, msg:"Ação desconhecida: "+action};
    }
    appendLog(logSh, action, result.msg||"ok", (sess ? "[" + sess.t + ":" + sess.u + "] " : "") + logPayload(payload));
    return jsonResp(result);
  } catch(err) {
    try {
      const lg = ss.getSheetByName(SH_LOG);
      if(lg) appendLog(lg,"ERRO",err.message, e.postData ? redactRaw(e.postData.contents) : "");
    } catch(_){}
    // v3.8.1: com «err», a fila do Aluno guarda o envio em vez de o descartar
    return jsonResp({ok:false, err:"servidor", msg:"Erro: "+err.message});
  } finally { if (bloqueado) lock.releaseLock(); }
}

// ── Registo sem credenciais (v3.7.1) ──
// Remove o token e campos de palavra-passe antes de gravar o pedido no registo.
// v3.10.0: a imagem da assinatura também não vai para o registo
var LOG_REDACT = ["token","pwd","password","pass","novaPwd","newPwd","pwdAulas","sessao","chave",
                  "assinaturaPng","__imagem"];
function logPayload(payload) {
  var copia = {};
  Object.keys(payload || {}).forEach(function(k) {
    copia[k] = LOG_REDACT.indexOf(k) >= 0 ? "***" : payload[k];
  });
  return JSON.stringify(copia).substring(0, 200);
}
function redactRaw(txt) {
  try { return logPayload(JSON.parse(txt)); }
  catch (_) { return String(txt || "").split(API_TOKEN).join("***").substring(0, 200); }
}
// ── Falhas de token no registo (v3.10.0, B8) ──
// Até MAX_FALHAS_TOKEN_REG por janela de 10 minutos; acima disso, uma linha avisa que as seguintes não
// ficam registadas, para um envio em massa não encher a folha.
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
    if (n <= MAX_FALHAS_TOKEN_REG) {
      appendLog(logSh, "token-invalido", "Token inválido em «" + String(action).substring(0, 40) + "»", logPayload(payload));
    } else {
      appendLog(logSh, "token-invalido", "Mais de " + MAX_FALHAS_TOKEN_REG +
                " falhas de token em 10 minutos — as seguintes não ficam registadas", "");
    }
  } catch (e) {}
}

// ── Proteção contra injeção de fórmulas (v3.7.1) ──
// Um texto começado por "=", "+" ou "@" (ou "-" que não seja número) seria gravado
// como fórmula pelo Sheets. Antepõe-se um apóstrofo, que o Sheets mostra como texto.
function cellSafe(v) {
  if (typeof v !== "string" || v === "") return v;
  var c = v.charAt(0);
  if (c === "=" || c === "+" || c === "@" || (c === "-" && isNaN(Number(v)))) return "'" + v;
  if (/^0\d+$/.test(v)) return "'" + v;   // v3.8.1: mantém os zeros à esquerda (ex.: UFCD 0349)
  return v;
}
function safeRow(arr) { return arr.map(cellSafe); }

// ═══════════════════════════════════════════════════════════════════════════
// DATAS E HORAS (v3.8.1) — sempre em Europe/Lisbon
// ═══════════════════════════════════════════════════════════════════════════
// O fuso do projeto Apps Script pode não ser o de Lisboa: as contas fazem-se com FUSO.
// Os carimbos gravam-se como datas do Sheets. As leituras aceitam também as linhas antigas
// (texto «dd/mm/aaaa, hh:mm:ss») e as datas, horas e números que o Sheets converteu sozinho.
var FUSO = "Europe/Lisbon";
var _fusoFolha = "";   // guardado durante o pedido: evita uma chamada ao Sheets por cada célula lida
function fusoFolha_() {
  if (_fusoFolha) return _fusoFolha;
  try { _fusoFolha = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || FUSO; } catch (e) { _fusoFolha = FUSO; }
  return _fusoFolha;
}
function dois_(n) { return (n < 10 ? "0" : "") + n; }
// Hora de Lisboa → Date
function paraData_(a, mes, dia, h, mi, se) {
  try {
    return Utilities.parseDate(a + "-" + dois_(mes) + "-" + dois_(dia) + " " + dois_(h) + ":" + dois_(mi) + ":" + dois_(se),
                               FUSO, "yyyy-MM-dd HH:mm:ss");
  } catch (e) { return null; }
}
// Data e hora de uma célula (Date ou texto) → Date, ou null
function dataDe_(v) {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  var s = String(v === undefined || v === null ? "" : v).trim();
  if (!s) return null;
  var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (m) return paraData_(+m[3], +m[2], +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (m) return paraData_(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  var d = new Date(s);   // ISO com fuso, ex.: 2026-11-28T18:56:00.000Z
  return isNaN(d.getTime()) ? null : d;
}
function isoDe_(v) { var d = dataDe_(v); return d ? d.toISOString() : ""; }
// Texto de uma célula de data ou hora (que o Sheets pode ter convertido), no formato indicado
function textoCelula_(v, formato) {
  if (v instanceof Date) return isNaN(v.getTime()) ? "" : Utilities.formatDate(v, fusoFolha_(), formato);
  return String(v === undefined || v === null ? "" : v).trim();
}
// Compara um valor lido do Sheets com um texto do pedido, tolerando as conversões do Sheets:
// 6025 = "6025", 349 = "0349", uma data = "2026-11-28" ou "28/11/2026", uma hora = "09:05:12"
function mesmoValor_(v, alvo) {
  var a = String(alvo === undefined || alvo === null ? "" : alvo).trim();
  if (v instanceof Date) {
    if (isNaN(v.getTime()) || !a) return false;
    var tz = fusoFolha_();
    return ["yyyy-MM-dd", "dd/MM/yyyy", "HH:mm:ss", "HH:mm"].some(function(f) {
      return Utilities.formatDate(v, tz, f) === a;
    });
  }
  var s = String(v === undefined || v === null ? "" : v).trim();
  if (s === a) return true;
  return s !== "" && a !== "" && !isNaN(Number(s)) && !isNaN(Number(a)) && Number(s) === Number(a);
}
function textoAgora_() { return Utilities.formatDate(new Date(), FUSO, "dd/MM/yyyy HH:mm:ss"); }
function minutosLisboa_(d) {
  var p = Utilities.formatDate(d, FUSO, "HH:mm").split(":");
  return Number(p[0]) * 60 + Number(p[1]);
}
// Última linha (das últimas «max») que satisfaz «pred», ou null
function procuraLinha_(sh, pred, max) {
  var ultima = sh.getLastRow();
  if (ultima < 2) return null;
  var n = Math.min(ultima - 1, max || 2000);
  var dados = sh.getRange(ultima - n + 1, 1, n, Math.max(sh.getLastColumn(), 1)).getValues();
  for (var i = dados.length - 1; i >= 0; i--) if (pred(dados[i])) return dados[i];
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// SEGURANÇA (v3.8.0) — sessão assinada pelo Mestre
// ═══════════════════════════════════════════════════════════════════════════
// Cada pedido traz payload.sessao, emitida pelo Mestre no login e assinada com o
// segredo desta turma. O segredo vive nas Propriedades do Script (NEXUS_SEGREDO):
//   Apps Script → ⚙️ Configurações do projeto → Propriedades do script → Adicionar
// O valor obtém-se no Mestre com configurarSeguranca() ou mostrarSegredosTurmas().
// Sem o segredo, a turma só responde ao ping.
var PROP_SEGREDO_TURMA = "NEXUS_SEGREDO";
var SESSAO_VERSAO = "v1";
var ACOES_ALUNO = ["vote","membervote","autoavsubmit","presencaregisto","aularegisto",
                   "aulafeedback","presencafeedback","tomaconhecimento","getconfig",
                   "getpresencas","getaulasregistos"];
var ACOES_TERMINAL = ["presencaregisto","rfidaularegisto"];

function bytes_(texto) { return Utilities.newBlob(String(texto)).getBytes(); }
function b64url_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ""); }
function b64urlBytes_(texto) {
  var s = String(texto || "");
  while (s.length % 4) s += "=";
  return Utilities.base64DecodeWebSafe(s);
}
function iguaisTempoConstante_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var r = 0;
  for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function segredoTurma_() {
  var s = PropertiesService.getScriptProperties().getProperty(PROP_SEGREDO_TURMA);
  if (!s || !String(s).trim()) return null;
  try { return b64urlBytes_(String(s).trim()); } catch (e) { return null; }
}
// Devolve os dados da sessão, ou null se a assinatura ou a validade falharem
function verificarSessao_(token, chave) {
  var p = String(token || "").split(".");
  if (!chave || p.length !== 3 || p[0] !== SESSAO_VERSAO) return null;
  var assin = b64url_(Utilities.computeHmacSha256Signature(bytes_(p[0] + "." + p[1]), chave));
  if (!iguaisTempoConstante_(assin, p[2])) return null;
  var dados;
  try { dados = JSON.parse(Utilities.newBlob(b64urlBytes_(p[1])).getDataAsString()); } catch (e) { return null; }
  if (!dados || typeof dados.exp !== "number" || dados.exp < Math.floor(Date.now() / 1000)) return null;
  if (["aluno", "prof", "terminal"].indexOf(dados.t) < 0) return null;
  return dados;
}

// ── Identidade do aluno (os dados vêm da sessão, não do pedido) ──
function normCod_(v) { return String(v === undefined || v === null ? "" : v).trim().toLowerCase(); }
// Códigos que identificam o aluno: o nº (ID) e o código de estágio ou de aulas do Mestre
function codigosAluno_(sess, area) {
  var c = [normCod_(sess.u)];
  var extra = area === "estagio" ? sess.ce : sess.ca;
  if (normCod_(extra)) c.push(normCod_(extra));
  return c;
}
// Nome no formato da autoavaliação («Primeiro Último», como a página faz a partir da sessão),
// para a resubmissão continuar a atualizar a mesma linha
function nomeAutoAv_(nome) {
  var partes = String(nome || "").split(" ");
  return partes[0] + " " + partes[partes.length - 1];
}
// v3.8.1 (A6): a configuração vive em blocos a partir de A4 (A4, A5, …); B4 = n.º de blocos.
// Sem B4 (formato antigo), está toda em A4.
var BLOCO_CONFIG = 45000;        // uma célula do Sheets aceita no máximo 50 000 caracteres
var MAX_BLOCOS_CONFIG = 40;      // ≈ 1,8 milhões de caracteres
function lerConfigTexto_(sh) {
  var n = Math.max(1, Math.min(Number(sh.getRange("B4").getValue()) || 1, MAX_BLOCOS_CONFIG));
  return sh.getRange(4, 1, n, 1).getValues().map(function(r) {
    return r[0] === undefined || r[0] === null ? "" : String(r[0]);
  }).join("");
}
function lerConfig_(ss) {
  var sh = ss.getSheetByName(SH_CONFIG);
  if (!sh) return null;
  var raw = lerConfigTexto_(sh);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}
// O alunoId do pedido tem de ser uma entrada da lista publicada com um código deste aluno.
// Sem lista publicada aceita-se (o nº e o nome gravados vêm sempre da sessão).
function confirmaAlunoId_(ss, alunoId, sess, area, cfg) {
  if (cfg === undefined) cfg = lerConfig_(ss);   // v3.10.0: quem chama pode passar a configuração já lida
  var lista = cfg ? (area === "estagio" ? (cfg.presencas || {}).alunos : (cfg.aulas || {}).alunos) : null;
  if (!lista || !lista.length) return {ok: true};
  var entrada = null;
  for (var i = 0; i < lista.length; i++) {
    if (String(lista[i].id) === String(alunoId)) { entrada = lista[i]; break; }
  }
  if (!entrada) return {ok: false, msg: "Não estás na lista publicada pelo professor. Fala com o professor."};
  if (codigosAluno_(sess, area).indexOf(normCod_(entrada.codigo)) < 0) {
    return {ok: false, msg: "Este registo não corresponde à tua conta."};
  }
  return {ok: true};
}
// ── Validação GPS no servidor (v3.10.0, M5) ──
// A página continua a calcular a distância (o aluno vê logo o resultado), mas o «No Estágio?» gravado
// é decidido aqui: distância ao local de estágio do aluno na configuração publicada, com o raio do local
// (ou a tolerância geral, ou 100 m), como na página. O que a página indicou fica em «No Estágio? (página)».
// As pausas não têm GPS. A coluna Timestamp é a hora de receção; «Hora Formatada»/«Data» são a da marcação.
var TIPOS_PRESENCA = ["entrada", "saida", "pausa_inicio", "pausa_fim"];
function distanciaM_(lat1, lng1, lat2, lng2) {
  var R = 6371000, rad = Math.PI / 180;
  var dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  var a = Math.pow(Math.sin(dLat / 2), 2) +
          Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.pow(Math.sin(dLng / 2), 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
// Número de uma coordenada (até ±max) ou null
function coordenada_(v, max) {
  var n = typeof v === "number" ? v : (typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);
  return isFinite(n) && Math.abs(n) <= max ? n : null;
}
function validaPresencaGps_(cfg, d) {
  var tipo = String(d.tipo || "").trim().toLowerCase();
  if (TIPOS_PRESENCA.indexOf(tipo) < 0) return {ok: false, msg: "Tipo de registo desconhecido."};
  d.tipo = tipo;
  if (tipo !== "entrada" && tipo !== "saida") return {ok: true};
  d.validCliente = d.valid === true ? "Sim" : "Não";
  var pc = (cfg && cfg.presencas) || {};
  var entrada = null, local = null;
  (pc.alunos || []).forEach(function(a) { if (!entrada && a && String(a.id) === String(d.alunoId)) entrada = a; });
  if (entrada && entrada.localId) {
    (pc.locais || []).forEach(function(l) { if (!local && l && l.id === entrada.localId) local = l; });
  }
  d.valid = false;
  d.dist = -1;
  d.raio = local ? (Number(local.raio) || Number(pc.tolerancia) || 100) : "";
  d.localNome = local ? String(local.nome || "") : "—";
  var lat = coordenada_(d.lat, 90), lng = coordenada_(d.lng, 180);
  var llat = local ? coordenada_(local.lat, 90) : null, llng = local ? coordenada_(local.lng, 180) : null;
  if (lat !== null && lng !== null && llat !== null && llng !== null &&
      !(lat === 0 && lng === 0) && !(llat === 0 && llng === 0)) {
    var dist = distanciaM_(lat, lng, llat, llng);
    d.dist = Math.round(dist);
    d.valid = dist <= d.raio;
  }
  return {ok: true};
}
// Aplica a identidade da sessão aos pedidos dos alunos (e recusa os que não batem certo)
function aplicarIdentidadeAluno_(ss, action, d, sess) {
  switch (action) {
    case "autoavsubmit":
      d.record = d.record || {};
      d.record.nAluno = sess.u;
      d.record.nome = nomeAutoAv_(sess.n);
      return {ok: true};
    case "tomaconhecimento":
      d.nAluno = sess.u;
      d.nome = sess.n;
      return {ok: true};
    case "presencaregisto":
    case "presencafeedback":
    case "aularegisto":
    case "aulafeedback":
      var area = action.indexOf("presenca") === 0 ? "estagio" : "aulas";
      var cfgPub = lerConfig_(ss);
      var conf = confirmaAlunoId_(ss, d.alunoId, sess, area, cfgPub);
      if (!conf.ok) return conf;
      d.nAluno = sess.u;
      d.alunoNome = sess.n;
      // v3.10.0 (M5): nas marcações de estágio, a distância e a validade GPS são decididas aqui
      if (action === "presencaregisto") return validaPresencaGps_(cfgPub, d);
      return {ok: true};
    case "getpresencas":
    case "getaulasregistos":
      d.nAluno = sess.u;
      return {ok: true};
    default:
      return {ok: true};
  }
}
// Configuração vista por um aluno: só a sua entrada nas listas de estágio e de aulas,
// sem palavras-passe, só o seu local de estágio e só os seus registos das aulas
function configParaAluno_(config, sess) {
  var c = JSON.parse(JSON.stringify(config || {}));
  var codE = codigosAluno_(sess, "estagio"), codA = codigosAluno_(sess, "aulas");
  if (c.presencas) {
    var meusLocais = {};
    c.presencas.alunos = (c.presencas.alunos || []).filter(function(a) {
      var meu = codE.indexOf(normCod_(a.codigo)) >= 0;
      if (meu && a.localId) meusLocais[a.localId] = true;
      return meu;
    });
    c.presencas.locais = (c.presencas.locais || []).filter(function(l) { return meusLocais[l.id]; });
    delete c.presencas.registos;
  }
  if (c.aulas) {
    var meusIds = {};
    c.aulas.alunos = (c.aulas.alunos || []).filter(function(a) {
      return codA.indexOf(normCod_(a.codigo)) >= 0;
    }).map(function(a) {
      meusIds[a.id] = true;
      return {id: a.id, nome: a.nome, codigo: a.codigo};
    });
    (c.aulas.sessoes || []).forEach(function(s) {
      if (!s.registos) return;
      var meus = {};
      Object.keys(s.registos).forEach(function(id) { if (meusIds[id]) meus[id] = s.registos[id]; });
      s.registos = meus;
    });
  }
  return c;
}

function doGet() {
  return jsonResp({ok:true, msg:"Nexus ESECCinfãesCTE — turma v" + SCRIPT_VERSION + " ativa. Use POST.", version: SCRIPT_VERSION,
    seguranca: segredoTurma_() ? "ativa" : "por configurar",
    actions:["vote","membervote","profvote","profsummary","draw","summary","clearvotes","ping",
             "getvotes","autoavsubmit","getautoav","listautoavsheets","clearautoav","deleteautoavsheet",
             "getprofvotes","presencaregisto","getpresencas","aularegisto","getaulasregistos",
             "aulafeedback","presencafeedback","saveconfig","getconfig","tomaconhecimento","rfidaularegisto"]});
}

// ─────────────────────────────────────────────────────────────────────────
// VOTOS DE PARES — critérios dinâmicos
// ─────────────────────────────────────────────────────────────────────────
function handleVote(ss, d) {
  const criteria = d.criteria || null;
  const ratings  = d.ratings  || {};
  let critKeys, critLabels;
  if(criteria && criteria.length) {
    critKeys   = criteria.map(c=>c.key);
    critLabels = criteria.map(c=>(c.emoji?" "+c.emoji+" ":"")+c.label);
  } else {
    critKeys   = Object.keys(ratings);
    critLabels = critKeys.map(k=>k.charAt(0).toUpperCase()+k.slice(1));
  }
  const hdrs = ["Timestamp","Grupo ID","Nome do Grupo","Título",
                ...critLabels,"Média (0–20)","Comentário","Sessão ID"];
  const sh = ensureDynamicSheet(ss, SH_VOTES, hdrs);
  const toScore = v => Math.round((Number(v)||0)*4);
  const scores  = critKeys.map(k=>toScore(ratings[k]||0));
  const media   = scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
  sh.appendRow(safeRow([timestamp(), d.groupId||"", d.groupName||"", d.groupTitle||"",
                ...scores, media, d.comment||"", d.sessionId||""]));
  styleLastRow(sh, hdrs.length);
  return {ok:true, msg:`Voto Grupo ${d.groupId} registado (${media}/20)`};
}

// ─────────────────────────────────────────────────────────────────────────
// VOTOS INDIVIDUAIS
// ─────────────────────────────────────────────────────────────────────────
function handleMemberVote(ss, d) {
  const sh = getOrCreate(ss, SH_MEMBERS, HDR_MEMBERS);
  const ts = timestamp();
  (d.memberRatings||[]).forEach(m=>{
    const r    = m.ratings||{};
    const part = Math.round((r.participacao||0)*4);
    const conh = Math.round((r.conhecimento||0)*4);
    const clar = Math.round((r.clareza_ind ||0)*4);
    const avg  = Math.round((part+conh+clar)/3);
    sh.appendRow(safeRow([ts,d.groupId||"",d.groupName||"",m.name||"",part,conh,clar,avg,d.sessionId||""]));
    styleLastRow(sh, HDR_MEMBERS.length, "#F4F9F5");
  });
  return {ok:true, msg:`Votos individuais Grupo ${d.groupId} registados`};
}

// ─────────────────────────────────────────────────────────────────────────
// AVALIAÇÃO DO PROFESSOR
// ─────────────────────────────────────────────────────────────────────────
function handleProfVote(ss, d) {
  const record   = d.record   || {};
  const criteria = record.criteria || [];
  const ratings  = record.ratings  || {};
  const score    = record.score    || {};
  const sess     = d.session  || {};
  const critLabels = criteria.map(c=>`${c.emoji||''} ${c.label} (${c.weight}%)`);
  const hdrs = ["Timestamp","Grupo ID","Nome do Grupo","Título",
                ...critLabels, "Nota Final Ponderada (/20)",
                "Observações","Tipo de Sessão","Data"];
  const sh = ensureDynamicSheet(ss, SH_PROF, hdrs, "#153C22");
  const toScore = v => Math.round((Number(v)||0)*4);
  const scores  = criteria.map(c=>toScore(ratings[c.key]||0));
  sh.appendRow(safeRow([
    timestamp(), record.groupId||"", record.groupName||"", record.groupTitle||"",
    ...scores, score.total||0, record.comment||"", sess.tipo||"", sess.data||""
  ]));
  const lastRow = sh.getLastRow();
  const bg = lastRow%2===0?"#F4F9F5":"#FFFFFF";
  sh.getRange(lastRow,1,1,hdrs.length).setBackground(bg);
  const scoreCol = 5+criteria.length;
  sh.getRange(lastRow,scoreCol).setFontWeight("bold").setFontColor("#1E5631");
  return {ok:true, msg:`Avaliação professor Grupo ${record.groupId}: ${score.total}/20`};
}

// ─────────────────────────────────────────────────────────────────────────
// RESUMO PROFESSOR
// ─────────────────────────────────────────────────────────────────────────
function handleProfSummary(ss, d) {
  const sh = getOrCreate(ss, SH_SUMPROF, []);
  sh.clearContents();
  const records    = d.records    || [];
  const criteria   = d.criteria   || [];
  const sess       = d.session    || {};
  const driveLinks = d.driveLinks || [];
  const ts = textoAgora_();
  const sorted = [...records].sort((a,b)=>(b.score?.total||0)-(a.score?.total||0));
  sh.getRange("A1").setValue("Avaliação Professor — Resumo Oficial · "+ts)
    .setFontSize(12).setFontWeight("bold").setFontColor("#1E5631");
  sh.getRange("A2").setValue(cellSafe(
    [sess.turma,sess.tipo,sess.data?sess.data.split("-").reverse().join("/"):""]
    .filter(Boolean).join(" · ")));
  sh.getRange("A3").setValue("");
  sh.getRange("A4").setValue("Critérios e Pesos:").setFontWeight("bold");
  criteria.forEach((c,i)=>{
    sh.getRange(4,2+i).setValue(cellSafe(`${c.emoji||""} ${c.label}: ${c.weight}%`)).setBackground("#F4F9F5");
  });
  const hdrs = ["Pos.","Grupo","Título",
                ...criteria.map(c=>`${c.label} /20 (${c.weight}%)`),
                "Nota Final","Observações"];
  sh.getRange(6,1,1,hdrs.length).setValues([safeRow(hdrs)])
    .setFontWeight("bold").setBackground("#1E5631").setFontColor("#FFFFFF");
  sh.setFrozenRows(6);
  let row=7;
  sorted.forEach((e,i)=>{
    const scores = criteria.map(c=>Math.round((e.ratings?.[c.key]||0)*4));
    const bg = i===0?"#F8F3E7":i===1?"#F4F9F5":(row%2===0?"#EAF2EC":"#FFFFFF");
    const rowData = [i+1,e.groupName||"",e.groupTitle||"",...scores,e.score?.total||0,e.comment||""];
    sh.getRange(row,1,1,rowData.length).setValues([safeRow(rowData)]).setBackground(bg);
    sh.getRange(row,4+criteria.length).setFontWeight("bold").setFontColor("#1E5631");
    row++;
  });
  sh.autoResizeColumns(1,hdrs.length);
  if(driveLinks.length) {
    const linkRow=row+2;
    sh.getRange(linkRow,1).setValue("📎 EVIDÊNCIAS FOTOGRÁFICAS").setFontWeight("bold").setFontColor("#1E5631").setBackground("#F4F9F5");
    sh.getRange(linkRow+1,1,1,3).setValues([["Label","URL","Data"]]).setFontWeight("bold").setBackground("#1E5631").setFontColor("#FFFFFF");
    driveLinks.forEach((lnk,i)=>{
      const r=linkRow+2+i;
      sh.getRange(r,1,1,3).setValues([safeRow([lnk.label||"","",lnk.ts?Utilities.formatDate(new Date(lnk.ts),"Europe/Lisbon","dd/MM/yyyy"):""])]);
      // v3.7.1: só ligações http(s) e com as aspas escapadas (evita injeção na fórmula)
      const url = String(lnk.url||"");
      if (/^https?:\/\//i.test(url)) sh.getRange(r,2).setFormula('=HYPERLINK("' + url.replace(/"/g,'""') + '","Ver evidência")');
      else sh.getRange(r,2).setValue(cellSafe(url));
      sh.getRange(r,1,1,3).setBackground(i%2===0?"#F4F9F5":"#FFFFFF");
    });
  }
  return {ok:true, msg:"Resumo professor atualizado · "+ts};
}

// ─────────────────────────────────────────────────────────────────────────
// IMPORTAR VOTOS
// ─────────────────────────────────────────────────────────────────────────
function handleGetVotes(ss, d) {
  const sessionId = d.sessionId || null;
  const sh = ss.getSheetByName(SH_VOTES);
  if(!sh || sh.getLastRow()<2) return {ok:true,votes:[],memberVotes:[],msg:"Sem votos"};
  const data = sh.getDataRange().getValues();
  const hdrs = data[0].map(h=>String(h).trim());
  // v3.10.0 (B8): as colunas encontram-se pelo nome no cabeçalho (antes: posições fixas a contar do fim,
  // que falhavam quando o número de critérios mudava e sobravam células antigas no cabeçalho)
  const fixedStart = 4;
  const iMedia = hdrs.indexOf("Média (0–20)");
  if(iMedia < fixedStart) return {ok:false, msg:"A folha «"+SH_VOTES+"» não tem a coluna «Média (0–20)» no cabeçalho."};
  const iCom  = hdrs.indexOf("Comentário", iMedia+1);
  const iSess = hdrs.indexOf("Sessão ID", iMedia+1);
  const critCols = hdrs.slice(fixedStart, iMedia);
  const grouped  = {};
  for(let r=1;r<data.length;r++){
    const row=data[r]; const gid=String(row[1]||"").trim();
    if(!gid) continue;
    const sid = iSess>=0 ? String(row[iSess]||"").trim() : "";
    if(sessionId&&sid&&sid!==sessionId) continue;
    const ratings={};
    critCols.forEach((_,i)=>{
      const val=Number(row[fixedStart+i])||0;
      ratings["c"+i]=val>0?Math.round(val/4):0;
    });
    const comment = iCom>=0 ? String(row[iCom]||"").trim() : "";
    const ts=isoDe_(row[0])||new Date().toISOString();
    if(!grouped[gid]) grouped[gid]={id:gid,name:String(row[2]||""),title:String(row[3]||""),votes:[]};
    grouped[gid].votes.push({ratings,comment,ts,sessionId:sid});
  }
  const criteriaInfo=critCols.map((label,i)=>({key:"c"+i,label:label.replace(/^\s*[\p{Emoji}\s]+/u,"").trim()||label}));
  const msh=ss.getSheetByName(SH_MEMBERS);
  const memberVotes=[];
  if(msh&&msh.getLastRow()>1){
    const mdata=msh.getDataRange().getValues();
    for(let r=1;r<mdata.length;r++){
      const row=mdata[r]; const sid=String(row[8]||"").trim();
      if(sessionId&&sid&&sid!==sessionId) continue;
      memberVotes.push({groupId:String(row[1]||"").trim(),groupName:String(row[2]||"").trim(),
        member:String(row[3]||"").trim(),participacao:Number(row[4])||0,
        conhecimento:Number(row[5])||0,clareza_ind:Number(row[6])||0,avg:Number(row[7])||0,sessionId:sid});
    }
  }
  return {ok:true,groups:Object.values(grouped),criteriaInfo,memberVotes,
    msg:`${Object.keys(grouped).length} grupos · ${data.length-1} votos importados`};
}

function handleGetProfVotes(ss, d) {
  const sh=ss.getSheetByName(SH_PROF);
  if(!sh||sh.getLastRow()<2) return {ok:true,profVotes:[],msg:"Sem avaliações do professor"};
  const data=sh.getDataRange().getValues();
  const hdrs=data[0].map(h=>String(h).trim());
  // v3.10.0 (B8): colunas pelo nome no cabeçalho (antes: posições fixas a contar do fim)
  const fixedStart=4;
  const iNota=hdrs.indexOf("Nota Final Ponderada (/20)");
  if(iNota<fixedStart) return {ok:false,msg:"A folha «"+SH_PROF+"» não tem a coluna «Nota Final Ponderada (/20)» no cabeçalho."};
  const iObs=hdrs.indexOf("Observações",iNota+1);
  const critHdrs=hdrs.slice(fixedStart,iNota);
  const profVotes={};
  for(let r=1;r<data.length;r++){
    const row=data[r]; const gid=String(row[1]||"").trim(); if(!gid) continue;
    const ratings={};
    critHdrs.forEach((h,i)=>{ratings["pc"+i]=Math.round((Number(row[fixedStart+i])||0)/4);});
    profVotes[gid]={groupId:gid,groupName:String(row[2]||"").trim(),groupTitle:String(row[3]||"").trim(),
      ratings,score:{total:Number(row[iNota])||0,breakdown:[]},
      comment:iObs>=0?String(row[iObs]||"").trim():"",
      ts:isoDe_(row[0])||new Date().toISOString()};
  }
  return {ok:true,profVotes,msg:`${Object.keys(profVotes).length} avaliações professor importadas`};
}

// ─────────────────────────────────────────────────────────────────────────
// LIMPAR VOTOS
// ─────────────────────────────────────────────────────────────────────────
function handleClearVotes(ss) {
  [SH_VOTES,SH_MEMBERS,SH_PROF].forEach(name=>{
    const sh=ss.getSheetByName(name);
    if(sh){const last=sh.getLastRow();if(last>1) sh.deleteRows(2,last-1);}
  });
  [SH_SUMMARY,SH_SUMPROF].forEach(name=>{
    const sh=ss.getSheetByName(name);if(sh) sh.clearContents();
  });
  return {ok:true,msg:"Votos apagados. Cabeçalhos mantidos."};
}

// ─────────────────────────────────────────────────────────────────────────
// SORTEIO
// ─────────────────────────────────────────────────────────────────────────
function handleDraw(ss, d) {
  const sh=getOrCreate(ss,SH_DRAW,HDR_DRAW);
  const last=sh.getLastRow();if(last>1) sh.deleteRows(2,last-1);
  const ts=timestamp();
  (d.order||[]).forEach((g,i)=>{
    sh.appendRow(safeRow([i+1,g.id,g.name,g.title,ts]));
    styleLastRow(sh,HDR_DRAW.length);
  });
  return {ok:true,msg:`Sorteio: ${(d.order||[]).length} grupos`};
}

// ─────────────────────────────────────────────────────────────────────────
// RESUMO PARES
// ─────────────────────────────────────────────────────────────────────────
function handleSummary(ss, d) {
  const sh=getOrCreate(ss,SH_SUMMARY,[]);
  sh.clearContents();
  const grupos=d.groups||[],votes=d.votes||{},sess=d.session||{};
  const ts=textoAgora_();
  let critKeys=null,critLabels=null;
  for(const gid of Object.keys(votes)){
    const v=(votes[gid]||[])[0];
    if(v&&v.ratings){critKeys=Object.keys(v.ratings);critLabels=critKeys.map(k=>k.charAt(0).toUpperCase()+k.slice(1));break;}
  }
  if(!critKeys){critKeys=["nota"];critLabels=["Nota"];}
  sh.getRange("A1").setValue("Resumo Pares · "+ts).setFontSize(12).setFontWeight("bold").setFontColor("#1E5631");
  sh.getRange("A2").setValue(cellSafe([sess.turma,sess.tipo].filter(Boolean).join(" · ")));
  sh.getRange("A3").setValue("");
  const hdrs=["Grupo","Título","Nº Votos",...critLabels,"Média Final"];
  sh.getRange(4,1,1,hdrs.length).setValues([safeRow(hdrs)]).setFontWeight("bold").setBackground("#1E5631").setFontColor("#FFFFFF");
  sh.setFrozenRows(4);
  const stats=grupos.map(g=>{
    const gv=votes[g.id]||[];if(!gv.length) return null;
    const scores=critKeys.map(k=>Math.round(gv.reduce((a,v)=>a+(v.ratings[k]||0),0)/gv.length*4));
    const media=Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
    return {g,scores,media,count:gv.length};
  }).filter(Boolean).sort((a,b)=>b.media-a.media);
  stats.forEach(({g,scores,media,count},i)=>{
    const row=5+i;
    sh.getRange(row,1,1,4+scores.length).setValues([safeRow([g.name,g.title,count,...scores,media])]);
    const bg=i===0?"#F8F3E7":i===1?"#F4F9F5":(row%2===0?"#EAF2EC":"#FFFFFF");
    sh.getRange(row,1,1,4+scores.length).setBackground(bg);
    sh.getRange(row,4+scores.length).setFontWeight("bold").setFontColor("#1E5631");
  });
  sh.autoResizeColumns(1,hdrs.length);
  return {ok:true,msg:"Resumo pares atualizado · "+ts};
}

// ═══════════════════════════════════════════════════════════════════════════
// AUTOAVALIAÇÃO — um tab por UFCD/disciplina
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Submete uma autoavaliação.
 * Cria automaticamente o tab "AA_<ABREV>" se não existir.
 * d.cfg.disciplina determina o tab destino.
 */
function handleAutoAvSubmit(ss, d) {
  const record  = d.record || {};
  const cfg     = d.cfg    || {};
  const vetores = record.vetores || [];

  // Folha de destino: usa o nº da UFCD, se existir.
  var ufcd = record.ufcd || cfg.ufcd || "";
  const sheetName = ufcd ? AA_PREFIX + "UFCD" + ufcd : disciplinaToSheetName(record.disciplina || cfg.disciplina || "");

  // Cabeçalhos
  const vetorHeaders = vetores.map(v => v.nome + " /20");
  const vetorContrib = vetores.map(v => v.nome + " contrib.");
  const pesos        = vetores.map(v => v.nome + " peso%");
  const hdrs = [
    "Timestamp","Nome","Disciplina","Nº UFCD","Ano/Turma","Ano Letivo","Data Avaliação",
    ...vetorHeaders,
    ...vetorContrib,
    "Nota Final /20",
    ...pesos,
    "Comentário",
    "Nº Aluno"
  ];

  const sh = ensureDynamicSheet(ss, sheetName, hdrs, AA_HDR_BG);

  // Cor do separador
  try {
    sh.setTabColor("#153C22");
  } catch(_) {}

  // A linha alinha com os cabeçalhos (7 colunas fixas antes dos vetores)
  const row = safeRow([
    timestamp(),
    record.nome                              || "",  // Nome
    record.disciplina || cfg.disciplina      || "",  // Disciplina
    ufcd,                                            // Nº UFCD
    record.ano        || cfg.ano             || "",  // Ano/Turma
    record.anoLetivo  || cfg.anoLetivo       || "",  // Ano Letivo
    record.data       || cfg.data            || "",  // Data Avaliação
    ...vetores.map(v => v.subtotal  || 0),            // V /20  (um por vetor)
    ...vetores.map(v => v.contrib   || 0),            // V contrib.
    record.notaFinal  || 0,                           // Nota Final /20
    ...vetores.map(v => v.peso      || 0),            // V peso%
    record.comentario || "",                            // Comentário
    record.nAluno    || ""                              // Nº Aluno
  ]);

  // ── Resubmissão: atualiza a linha existente com o mesmo Nome + Nº UFCD + Ano/Turma ──
  // Colunas-chave: B=Nome (índice 1), D=Nº UFCD (índice 3), E=Ano/Turma (índice 4)
  var keyNome = String(record.nome || "").trim().toLowerCase();
  var keyUfcd = String(ufcd || "").trim();
  var keyAno  = String(record.ano || cfg.ano || "").trim().toLowerCase();
  var updated = false;
  if (keyNome) {
    var lastRow = sh.getLastRow();
    if (lastRow >= 2) {
      var existing = sh.getRange(2, 1, lastRow - 1, hdrs.length).getValues();
      for (var i = 0; i < existing.length; i++) {
        var rNome = String(existing[i][1] || "").trim().toLowerCase();
        var rAno  = String(existing[i][4] || "").trim().toLowerCase();
        // v3.8.1: o Sheets pode ter convertido o Nº UFCD em número (0349 → 349)
        if (rNome === keyNome && mesmoValor_(existing[i][3], keyUfcd) && rAno === keyAno) {
          // Atualização no próprio lugar
          sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
          styleLastRow(sh, hdrs.length, "#EAF2EC");
          updated = true;
          break;
        }
      }
    }
  }

  if (!updated) {
    sh.appendRow(row);
    styleLastRow(sh, hdrs.length, "#EAF2EC");
  }

  return {
    ok: true,
    sheetName,
    updated: updated,
    msg: (updated ? "Atualizada: " : "") + `"${record.nome}" → ${sheetName} (${record.notaFinal}/20)`
  };
}

/**
 * Lista todos os tabs de autoavaliação existentes.
 * Devolve array de { sheetName, disciplina, count }
 */
function handleListAutoAvSheets(ss) {
  const sheets = ss.getSheets()
    .filter(sh => sh.getName().startsWith(AA_PREFIX))
    .map(sh => {
      const name  = sh.getName();
      const rows  = Math.max(sh.getLastRow() - 1, 0);
      // Tenta ler a disciplina na coluna 3 da primeira linha de dados
      let disciplina = name.replace(AA_PREFIX, "");
      if(sh.getLastRow() > 1) {
        const val = sh.getRange(2, 3).getValue();
        if(val) disciplina = String(val);
      }
      return { sheetName: name, disciplina, count: rows };
    });
  return { ok: true, sheets, msg: `${sheets.length} folhas de autoavaliação` };
}

/**
 * Devolve os registos de autoavaliação.
 * Se d.sheetName fornecido, lê esse tab específico.
 * Se d.disciplina fornecido, calcula o nome do tab.
 * Se nenhum, devolve TODOS os registos de todos os tabs AA_.
 */
function handleGetAutoAv(ss, d) {
  d = d || {};
  let targetSheets = [];

  if(d.sheetName) {
    // v3.7.1: só folhas de autoavaliação (prefixo AA_)
    if (String(d.sheetName).indexOf(AA_PREFIX) !== 0) return { ok: false, msg: "Folha inválida: só folhas de autoavaliação." };
    const sh = ss.getSheetByName(d.sheetName);
    if(sh) targetSheets = [sh];
  } else if(d.disciplina) {
    const name = disciplinaToSheetName(d.disciplina);
    const sh = ss.getSheetByName(name);
    if(sh) targetSheets = [sh];
  } else {
    // Todas as folhas AA_
    targetSheets = ss.getSheets().filter(sh => sh.getName().startsWith(AA_PREFIX));
  }

  if(!targetSheets.length) {
    return { ok: true, records: [], msg: "Sem autoavaliações" };
  }

  const records = [];
  targetSheets.forEach(sh => {
    if(sh.getLastRow() < 2) return;
    const data = sh.getDataRange().getValues();
    const hdrs = data[0].map(h => String(h).trim());
    // v3.11.0: posições lidas pelo cabeçalho (antes contavam-se a partir do fim da linha, e as colunas
    // «Comentário» e «Nº Aluno», acrescentadas depois dos pesos, baralhavam os vetores e a turma)
    const col = colunasAutoAv_(hdrs);
    if (!col) return;   // folha sem «Nota Final»: não é uma folha de autoavaliação reconhecível

    for(let r = 1; r < data.length; r++) {
      const row = data[r];
      if(!row[1]) continue;

      const vetores = [];
      for(let i = 0; i < col.n; i++) {
        vetores.push({
          nome:     col.nomes[i],
          subtotal: Number(row[col.sub     + i]) || 0,
          contrib:  Number(row[col.contrib + i]) || 0,
          peso:     Number(row[col.peso    + i]) || 0
        });
      }

      records.push({
        sheetName:  sh.getName(),
        ts:         isoDe_(row[0]),
        nome:       String(row[1] || "").trim(),
        nAluno:     col.nAluno >= 0 ? String(row[col.nAluno] || "").trim() : "",
        disciplina: String(row[2] || "").trim(),
        ufcd:       col.ufcd >= 0 ? String(row[col.ufcd] === undefined || row[col.ufcd] === null ? "" : row[col.ufcd]).trim() : "",
        ano:        col.ano >= 0 ? String(row[col.ano] || "").trim() : "",
        anoLetivo:  col.anoLetivo >= 0 ? String(row[col.anoLetivo] || "").trim() : "",
        data:       col.data >= 0 ? textoCelula_(row[col.data], "yyyy-MM-dd") : "",
        vetores,
        notaFinal:  Number(row[col.nf]) || 0,
        comentario: col.comentario >= 0 ? String(row[col.comentario] || "").trim() : ""
      });
    }
  });

  return {
    ok: true,
    records,
    msg: `${records.length} autoavaliações · ${targetSheets.length} folha(s)`
  };
}

// v3.11.0: posições das colunas de uma folha AA_, a partir do cabeçalho.
// Formato atual: [Timestamp, Nome, Disciplina, Nº UFCD, Ano/Turma, Ano Letivo, Data Avaliação]
//   [vetor /20 ×n] [vetor contrib. ×n] [Nota Final /20] [vetor peso% ×n] [Comentário] [Nº Aluno]
// Formatos antigos: 5 a 7 colunas fixas (com «Turma» e «Ano» separados) e sem «Comentário»/«Nº Aluno».
// Devolve null se a folha não tiver a coluna «Nota Final».
function colunasAutoAv_(hdrs) {
  const nf = hdrs.findIndex(h => h.indexOf("Nota Final") === 0);
  if (nf < 1) return null;
  // n = colunas de peso logo a seguir à Nota Final («… peso%»)
  let n = 0;
  while (nf + 1 + n < hdrs.length && /peso|%$/i.test(hdrs[nf + 1 + n])) n++;
  if (!n) {
    // sem cabeçalho de pesos reconhecível: as colunas depois da Nota Final, sem as acrescentadas no fim
    const extra = ["Comentário", "Nº Aluno", ""];
    n = hdrs.slice(nf + 1).filter(h => extra.indexOf(h) < 0).length || 3;
  }
  // subtotais e contribuições ficam imediatamente antes da Nota Final
  while (n > 1 && nf - 2 * n < 3) n--;
  const sub = nf - 2 * n, contrib = nf - n, peso = nf + 1;
  const nomes = [];
  for (let i = 0; i < n; i++) nomes.push(String(hdrs[sub + i] || ("Vetor " + (i + 1))).replace(/\s*\/\s*20$/, "").trim());
  const pos = nome => hdrs.indexOf(nome);
  // Ano/Turma: atual «Ano/Turma»; antigo de 7 fixas «Ano» (com «Turma» antes); senão, como antes
  let ano = pos("Ano/Turma");
  if (ano < 0) ano = pos("Ano");
  if (ano < 0 || ano >= sub) ano = sub >= 6 ? sub - 3 : 3;
  let anoLetivo = pos("Ano Letivo");
  if (anoLetivo < 0 || anoLetivo >= sub) anoLetivo = sub >= 6 ? sub - 2 : 4;
  const comentario = hdrs.indexOf("Comentário", nf + 1);
  return {
    n: n, nf: nf, sub: sub, contrib: contrib, peso: peso, nomes: nomes,
    ano: ano, anoLetivo: anoLetivo,
    ufcd: pos("Nº UFCD"), data: pos("Data Avaliação"),
    comentario: comentario, nAluno: pos("Nº Aluno")
  };
}

/**
 * Elimina uma folha de autoavaliação.
 * v3.7.1: só aceita folhas com o prefixo AA_ (nunca Configuração, Presenças, Votos…).
 */
function handleDeleteAutoAvSheet(ss, d) {
  const name = d && d.sheetName;
  if (!name) return { ok: false, msg: "sheetName em falta" };
  if (String(name).indexOf(AA_PREFIX) !== 0) return { ok: false, msg: "Só se podem eliminar folhas de autoavaliação (AA_)." };
  const sh = ss.getSheetByName(name);
  if (!sh) return { ok: false, msg: "Folha não encontrada: " + name };
  ss.deleteSheet(sh);
  return { ok: true, msg: "Folha [" + name + "] eliminada" };
}

/**
 * Limpa autoavaliações.
 * d.sheetName ou d.disciplina → limpa essa folha; sem parâmetros → limpa TODAS as folhas AA_.
 * v3.7.1: só aceita folhas com o prefixo AA_.
 */
function handleClearAutoAv(ss, d) {
  d = d || {};
  let targets = [];

  if(d.sheetName) {
    if (String(d.sheetName).indexOf(AA_PREFIX) !== 0) return { ok: false, msg: "Só se podem limpar folhas de autoavaliação (AA_)." };
    const sh = ss.getSheetByName(d.sheetName);
    if(sh) targets = [sh];
  } else if(d.disciplina) {
    const sh = ss.getSheetByName(disciplinaToSheetName(d.disciplina));
    if(sh) targets = [sh];
  } else {
    targets = ss.getSheets().filter(sh => sh.getName().startsWith(AA_PREFIX));
  }

  let cleared = 0;
  targets.forEach(sh => {
    if(sh.getLastRow() > 1) {
      sh.deleteRows(2, sh.getLastRow() - 1);
      cleared++;
    }
  });

  return {
    ok: true,
    msg: `${cleared} folha(s) de autoavaliação limpas`
  };
}

// ─────────────────────────────────────────────────────────────────────────
// PRESENÇAS DE ESTÁGIO
// ─────────────────────────────────────────────────────────────────────────
function handlePresencaRegisto(ss, d) {
  var sh = getOrCreate(ss, SH_PRESENCAS, HDR_PRESENCAS, "#153C22");
  garanteCabecalho_(sh, HDR_PRESENCAS, "#153C22");   // v3.10.0: coluna «No Estágio? (página)»
  var ts = timestamp();
  // v3.6.6: usa a hora da MARCAÇÃO (enviada pelo cliente em d.ts) quando presente,
  // para que reenvios da fila offline registem a hora real e não a da receção.
  var when = d.ts ? new Date(d.ts) : new Date();
  if (isNaN(when.getTime())) when = new Date();
  // v3.10.0 (M5): uma marcação não pode vir do futuro (relógio do telemóvel adiantado ou alterado)
  if (when.getTime() > Date.now() + 5 * 60000) when = new Date();
  // v3.8.1: data e hora sempre em Lisboa (antes a data seguia o fuso do projeto)
  var dataStr = Utilities.formatDate(when, FUSO, "dd/MM/yyyy");
  var horaStr = Utilities.formatDate(when, FUSO, "HH:mm:ss");
  var valid = d.valid ? "Sim" : "Não";

  // v3.8.1: a mesma marcação reenviada (fila, repetição) não cria outra linha
  if (d.ts) {
    var repetida = procuraLinha_(sh, function(row) {
      return (d.nAluno ? mesmoValor_(row[15], d.nAluno) : mesmoValor_(row[1], d.alunoId)) &&
             String(row[3] || "").trim().toLowerCase() === String(d.tipo || "").trim().toLowerCase() &&
             mesmoValor_(row[12], dataStr) && mesmoValor_(row[11], horaStr);
    });
    if (repetida) return {ok: true, repetido: true, msg: (d.alunoNome || "") + " " + (d.tipo || "") + " já registada às " + horaStr};
  }

  sh.appendRow(safeRow([
    ts,
    d.alunoId  || "",
    d.alunoNome|| "",
    d.tipo     || "",
    d.lat      || "",
    d.lng      || "",
    Math.round(d.acc || 0),
    Math.round(d.dist || 0),
    d.raio     || "",
    d.localNome|| "",
    valid,
    horaStr,
    dataStr,
    Number(d.atraso) || 0,
    d.pontualidade === "presente" ? "Presente" :
    d.pontualidade === "pontualidade" ? "Falta Pontualidade" :
    d.pontualidade === "falta" ? "Falta" : "",
    d.nAluno || "",
    d.validCliente || ""
  ]));

  var lastRow = sh.getLastRow();
  var bg = lastRow % 2 === 0 ? "#EAF2EC" : "#FFFFFF";
  sh.getRange(lastRow, 1, 1, HDR_PRESENCAS.length).setBackground(bg);

  // Cor da célula «No Estágio?»
  var validCell = sh.getRange(lastRow, 11);
  if (d.valid) {
    validCell.setFontColor("#1E5631").setFontWeight("bold");
  } else {
    validCell.setFontColor("#7E1811").setFontWeight("bold").setBackground("#F9EDED");
  }

  // Cor da célula Tipo
  var tipoCell = sh.getRange(lastRow, 4);
  if (String(d.tipo).toLowerCase() === "entrada") {
    tipoCell.setFontColor("#1E5631").setFontWeight("bold");
  } else {
    tipoCell.setFontColor("#7E1811").setFontWeight("bold");
  }

  // Cor da célula Pontualidade
  if (d.pontualidade) {
    var pontCell = sh.getRange(lastRow, 15);
    if (d.pontualidade === "presente") {
      pontCell.setFontColor("#1E5631").setFontWeight("bold");
    } else if (d.pontualidade === "pontualidade") {
      pontCell.setFontColor("#6B4E06").setFontWeight("bold").setBackground("#F8F3E7");
    } else if (d.pontualidade === "falta") {
      pontCell.setFontColor("#7E1811").setFontWeight("bold").setBackground("#F9EDED");
    }
  }

  var resp = {ok: true, msg: d.alunoNome + " " + d.tipo + " (" + valid + ") às " + horaStr};
  // v3.10.0 (M5): a página do aluno acerta o seu histórico com a decisão do servidor
  if (d.validCliente !== undefined) { resp.valid = !!d.valid; resp.dist = Number(d.dist); }
  return resp;
}

/**
 * Devolve os registos de presenças de estágio.
 * v3.7.1: um pedido com perfil «aluno» tem de indicar o nº de aluno e só recebe
 * os seus próprios registos (antes, sem filtro, recebia os de todos, com GPS).
 */
function handleGetPresencas(ss, d, soDoAluno) {
  d = d || {};
  var nAlunoFiltro = "";
  if (soDoAluno) {
    nAlunoFiltro = String(d.nAluno || "").trim();
    if (!nAlunoFiltro) return {ok: false, msg: "Nº de aluno obrigatório."};
  }
  var sh = ss.getSheetByName(SH_PRESENCAS);
  if (!sh || sh.getLastRow() < 2) return {ok: true, records: [], msg: "Sem presenças"};

  var data = sh.getDataRange().getValues();
  var records = [];

  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    if (!row[1]) continue;

    // Filtros
    if (nAlunoFiltro && !mesmoValor_(row[15], nAlunoFiltro)) continue;
    if (d.alunoId && !mesmoValor_(row[1], d.alunoId)) continue;
    if (d.data && !mesmoValor_(row[12], d.data)) continue;

    records.push({
      ts:        isoDe_(row[0]),
      alunoId:   String(row[1] || "").trim(),
      alunoNome: String(row[2] || "").trim(),
      tipo:      String(row[3] || "").trim(),
      lat:       Number(row[4]) || 0,
      lng:       Number(row[5]) || 0,
      acc:       Number(row[6]) || 0,
      dist:      Number(row[7]) || 0,
      raio:      Number(row[8]) || 0,
      localNome: String(row[9] || "").trim(),
      valid:     String(row[10] || "").trim() === "Sim",
      hora:      textoCelula_(row[11], "HH:mm:ss"),
      data:      textoCelula_(row[12], "dd/MM/yyyy"),
      atraso:    Number(row[13]) || 0,
      pontualidade: String(row[14] || "").trim(),
      nAluno:    textoCelula_(row[15], "")
    });
  }

  return {ok: true, records: records, msg: records.length + " registos de presenças"};
}

// ─────────────────────────────────────────────────────────────────────────
// PRESENÇAS EM AULAS PRÁTICAS (sem GPS)
// ─────────────────────────────────────────────────────────────────────────
function handleAulaRegisto(ss, d) {
  var sh = getOrCreate(ss, SH_AULAS, HDR_AULAS, "#173A5B");
  var ts = timestamp();

  // v3.8.1: uma presença por aluno e sessão — um reenvio, um segundo toque no cartão ou o
  // telemóvel e o cartão juntos não criam outra linha
  var jaTem = procuraLinha_(sh, function(row) {
    if (!mesmoValor_(row[1], d.sessaoId)) return false;
    return d.nAluno ? mesmoValor_(row[14], d.nAluno) : mesmoValor_(row[6], d.alunoId);
  });
  if (jaTem) {
    return {ok: true, repetido: true, msg: (d.alunoNome || "") + " já tinha presença nesta sessão (" + String(jaTem[10] || "") + ")"};
  }

  // Estado em português
  var estadoPT = d.estado === "presente" ? "Presente" :
                 d.estado === "pontualidade" ? "Falta de Pontualidade" :
                 "Falta de Presença";

  sh.appendRow(safeRow([
    ts,
    d.sessaoId    || "",
    d.disciplina  || "",
    d.modulo      || "",
    d.data        || "",
    d.horaInicio  || "",
    d.alunoId     || "",
    d.alunoNome   || "",
    d.horaMarcacao|| "",
    Number(d.atraso) || 0,
    estadoPT,
    d.sumario     || "",
    "",
    "",
    d.nAluno      || ""
  ]));

  var lastRow = sh.getLastRow();
  var bg = lastRow % 2 === 0 ? "#E9EDF2" : "#FFFFFF";
  sh.getRange(lastRow, 1, 1, HDR_AULAS.length).setBackground(bg);

  // Cor da célula Estado
  var estadoCell = sh.getRange(lastRow, 11);
  if (d.estado === "presente") {
    estadoCell.setFontColor("#1E5631").setFontWeight("bold");
  } else if (d.estado === "pontualidade") {
    estadoCell.setFontColor("#6B4E06").setFontWeight("bold").setBackground("#F8F3E7");
  } else {
    estadoCell.setFontColor("#7E1811").setFontWeight("bold").setBackground("#F9EDED");
  }

  return {ok: true, msg: d.alunoNome + " → " + estadoPT + " (atraso: " + d.atraso + "min)"};
}

/**
 * Devolve os registos de presenças nas aulas práticas.
 * v3.7.1: um pedido com perfil «aluno» tem de indicar o nº de aluno e só recebe
 * os seus próprios registos.
 */
function handleGetAulasRegistos(ss, d, soDoAluno) {
  d = d || {};
  var nAlunoFiltro = "";
  if (soDoAluno) {
    nAlunoFiltro = String(d.nAluno || "").trim();
    if (!nAlunoFiltro) return {ok: false, msg: "Nº de aluno obrigatório."};
  }
  var sh = ss.getSheetByName(SH_AULAS);
  if (!sh || sh.getLastRow() < 2) return {ok: true, records: [], msg: "Sem registos de aulas"};

  var data = sh.getDataRange().getValues();
  var records = [];

  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    if (!row[6]) continue; // ignora linhas sem ID de aluno

    // Filtros
    if (nAlunoFiltro && !mesmoValor_(row[14], nAlunoFiltro)) continue;
    if (d.alunoId && !mesmoValor_(row[6], d.alunoId)) continue;
    if (d.disciplina && String(row[2]).trim() !== String(d.disciplina).trim()) continue;
    if (d.sessaoId && !mesmoValor_(row[1], d.sessaoId)) continue;

    records.push({
      ts:           isoDe_(row[0]),
      sessaoId:     String(row[1] || "").trim(),
      disciplina:   String(row[2] || "").trim(),
      modulo:       String(row[3] || "").trim(),
      data:         textoCelula_(row[4], "yyyy-MM-dd"),
      horaInicio:   textoCelula_(row[5], "HH:mm"),
      alunoId:      String(row[6] || "").trim(),
      alunoNome:    String(row[7] || "").trim(),
      horaMarcacao: textoCelula_(row[8], "HH:mm:ss"),
      atraso:       Number(row[9]) || 0,
      estado:       String(row[10] || "").trim(),
      sumario:      String(row[11] || "").trim(),
      descricao:    String(row[12] || "").trim(),
      avaliacao:    row[13] !== "" && row[13] !== null ? Number(row[13]) : -1,
      nAluno:       textoCelula_(row[14], "")
    });
  }

  return {ok: true, records: records, msg: records.length + " registos de aulas"};
}

// ─────────────────────────────────────────────────────────────────────────
// FEEDBACK — "O que fizeste hoje?"
// ─────────────────────────────────────────────────────────────────────────

/**
 * Feedback das aulas: procura a linha por sessaoId + alunoId e atualiza,
 * no próprio lugar, as colunas Descrição e Avaliação.
 */
function handleAulaFeedback(ss, d) {
  var sh = ss.getSheetByName(SH_AULAS);
  if (!sh || sh.getLastRow() < 2) return {ok: false, msg: "Sem folha de aulas"};

  var data = sh.getDataRange().getValues();
  var found = false;

  for (var r = 1; r < data.length; r++) {
    if (mesmoValor_(data[r][1], d.sessaoId) && mesmoValor_(data[r][6], d.alunoId)) {
      // Atualiza as colunas 13 (Descrição) e 14 (Avaliação)
      sh.getRange(r + 1, 13).setValue(cellSafe(d.descricao || ""));
      var avalVal = Number(d.avaliacao);
      sh.getRange(r + 1, 14).setValue(avalVal >= 0 ? avalVal : "");
      if (avalVal >= 0) {
        sh.getRange(r + 1, 14).setFontWeight("bold").setFontColor("#173A5B");
      }
      found = true;
      break;
    }
  }

  if (!found) return {ok: false, msg: "Registo não encontrado"};
  return {ok: true, msg: d.alunoNome + " feedback atualizado"};
}

/**
 * Feedback do estágio: acrescenta ou atualiza o feedback diário na
 * folha própria «Feedback Estágio».
 */
var HDR_PRES_FB = ["Timestamp", "Aluno ID", "Nome Aluno", "Data",
                   "Descrição", "Avaliação (0-10)"];

function handlePresencaFeedback(ss, d) {
  var sh = getOrCreate(ss, SH_PRES_FB, HDR_PRES_FB, "#153C22");
  var ts = timestamp();

  // Se já existir uma linha deste aluno nesta data, atualiza-a
  if (sh.getLastRow() > 1) {
    var data = sh.getDataRange().getValues();
    for (var r = 1; r < data.length; r++) {
      // v3.8.1: o Sheets pode ter convertido a data num valor de data
      if (mesmoValor_(data[r][1], d.alunoId) && mesmoValor_(data[r][3], d.data)) {
        // Atualização no próprio lugar
        sh.getRange(r + 1, 1).setValue(ts);
        sh.getRange(r + 1, 5).setValue(cellSafe(d.descricao || ""));
        var av = Number(d.avaliacao);
        sh.getRange(r + 1, 6).setValue(av >= 0 ? av : "");
        if (av >= 0) {
          sh.getRange(r + 1, 6).setFontWeight("bold").setFontColor("#1E5631");
        }
        return {ok: true, msg: d.alunoNome + " feedback " + d.data + " atualizado"};
      }
    }
  }

  // Linha nova
  var avalVal = Number(d.avaliacao);
  sh.appendRow(safeRow([
    ts,
    d.alunoId   || "",
    d.alunoNome || "",
    d.data      || "",
    d.descricao || "",
    avalVal >= 0 ? avalVal : ""
  ]));

  var lastRow = sh.getLastRow();
  var bg = lastRow % 2 === 0 ? "#EAF2EC" : "#FFFFFF";
  sh.getRange(lastRow, 1, 1, HDR_PRES_FB.length).setBackground(bg);
  if (avalVal >= 0) {
    sh.getRange(lastRow, 6).setFontWeight("bold").setFontColor("#1E5631");
  }

  return {ok: true, msg: d.alunoNome + " feedback " + d.data + " registado"};
}

// ─────────────────────────────────────────────────────────────────────────
// CONFIGURAÇÃO — partilha entre Professor e Aluno
// ─────────────────────────────────────────────────────────────────────────

/**
 * Professor publica toda a configuração para o Sheets.
 * v3.8.1 (A6): JSON em blocos de BLOCO_CONFIG caracteres a partir de A4; B4 = n.º de blocos.
 * Antes ia tudo para A4 e o «📡 Publicar» falhava quando passasse os 50 000 caracteres.
 */
function handleSaveConfig(ss, d) {
  var json = JSON.stringify(d.config || {});
  var blocos = [];
  for (var i = 0; i < json.length; i += BLOCO_CONFIG) blocos.push(json.substring(i, i + BLOCO_CONFIG));
  if (!blocos.length) blocos.push("{}");
  if (blocos.length > MAX_BLOCOS_CONFIG) {
    return {ok: false, msg: "Configuração demasiado grande (" + Math.round(json.length / 1000) +
                            " mil caracteres). Apaga sessões ou modelos antigos e publica de novo."};
  }
  var sh = ss.getSheetByName(SH_CONFIG);
  if (!sh) {
    sh = ss.insertSheet(SH_CONFIG);
    sh.setTabColor("#1E5631");
  }
  // v3.8.1: os carimbos são datas do Sheets → a folha tem de estar no fuso de Lisboa
  try { if (ss.getSpreadsheetTimeZone() !== FUSO) { ss.setSpreadsheetTimeZone(FUSO); _fusoFolha = FUSO; } } catch (e) {}
  sh.clearContents();
  var quando = textoAgora_();
  sh.getRange("A1").setValue("Configuração Nexus — Última atualização: " + quando)
    .setFontWeight("bold").setFontColor("#1E5631").setFontSize(11);
  sh.getRange("A2").setValue("⚠️ Não editar manualmente — esta folha é gerida pela aplicação.")
    .setFontColor("#B42318").setFontSize(9);
  sh.getRange("A3").setValue("'" + new Date().toISOString()).setFontColor("#595959").setFontSize(9);
  // o apóstrofo obriga o Sheets a guardar cada bloco como texto (nunca como número, data ou fórmula)
  sh.getRange(4, 1, blocos.length, 1).setValues(blocos.map(function(b) { return ["'" + b]; })).setWrap(false);
  sh.getRange("B4").setValue(blocos.length).setFontColor("#595959");
  sh.setColumnWidth(1, 600);
  return {ok: true, blocos: blocos.length,
          msg: "Configuração publicada às " + quando + (blocos.length > 1 ? " (" + blocos.length + " blocos)" : "")};
}

/**
 * Carrega a configuração publicada pelo professor.
 * v3.8.0: um aluno recebe só o que é dele (ver configParaAluno_).
 */
function handleGetConfig(ss, sess) {
  var sh = ss.getSheetByName(SH_CONFIG);
  if (!sh) return {ok: false, msg: "Sem configuração publicada. O professor deve publicar primeiro."};
  var raw = lerConfigTexto_(sh);
  if (!raw) return {ok: false, msg: "Configuração vazia."};
  try {
    var config = JSON.parse(raw);
    if (sess && sess.t === "aluno") config = configParaAluno_(config, sess);
    var a3 = sh.getRange("A3").getValue();
    var ts = a3 instanceof Date ? a3.toISOString() : String(a3 || "");
    return {ok: true, config: config, updatedAt: ts, msg: "Configuração carregada"};
  } catch(e) {
    return {ok: false, msg: "Erro ao ler configuração: " + e.message};
  }
}

// ─────────────────────────────────────────────────────────────────────────
// FUNÇÕES AUXILIARES
// ─────────────────────────────────────────────────────────────────────────
function getOrCreate(ss, name, headers, bgColor) {
  let sh=ss.getSheetByName(name);
  if(!sh){
    // v3.8.1: as leituras já não esperam pelo bloqueio — dois pedidos podem criar a folha ao mesmo tempo
    try { sh=ss.insertSheet(name); if(headers.length) writeHeader(sh,headers,bgColor); }
    catch(e) { sh=ss.getSheetByName(name); if(!sh) throw e; }
  }
  return sh;
}

function ensureDynamicSheet(ss, name, expectedHeaders, bgColor) {
  let sh=ss.getSheetByName(name);
  if(!sh){ sh=ss.insertSheet(name); writeHeader(sh,expectedHeaders,bgColor); return sh; }
  const lastCol=Math.max(sh.getLastColumn(),1);
  const cur=sh.getRange(1,1,1,lastCol).getValues()[0].map(v=>String(v).trim());
  // v3.10.0 (B8): compara sem as células vazias do fim e, se o cabeçalho encolher (menos critérios),
  // apaga as células antigas que sobravam à direita (baralhavam as leituras)
  let fimCab=cur.length;
  while(fimCab>0 && cur[fimCab-1]==="") fimCab--;
  const atual=cur.slice(0,fimCab);
  const same=expectedHeaders.length===atual.length&&expectedHeaders.every((h,i)=>h===atual[i]);
  if(!same){
    if(expectedHeaders.length>lastCol)
      sh.insertColumnsAfter(lastCol,expectedHeaders.length-lastCol);
    writeHeader(sh,expectedHeaders,bgColor);
    if(atual.length>expectedHeaders.length)
      sh.getRange(1,expectedHeaders.length+1,1,atual.length-expectedHeaders.length).clearContent();
  }
  return sh;
}

// v3.10.0: acrescenta ao cabeçalho de uma folha já criada as colunas novas (no fim), sem mexer nas outras
function garanteCabecalho_(sh, headers, bgColor) {
  var n = sh.getLastColumn();
  if (n >= headers.length) return;
  if (sh.getMaxColumns() < headers.length) sh.insertColumnsAfter(sh.getMaxColumns(), headers.length - sh.getMaxColumns());
  var falta = headers.slice(n);
  sh.getRange(1, n + 1, 1, falta.length).setValues([safeRow(falta)])
    .setFontWeight("bold").setBackground(bgColor || HDR_BG).setFontColor(HDR_COLOR);
}

function writeHeader(sh, headers, bgColor) {
  // v3.7.1: os cabeçalhos incluem nomes vindos do cliente (critérios, vetores) → cellSafe
  sh.getRange(1,1,1,headers.length).setValues([safeRow(headers)])
    .setFontWeight("bold").setBackground(bgColor||HDR_BG).setFontColor(HDR_COLOR);
  sh.setFrozenRows(1);
}

function styleLastRow(sh, numCols, evenColor) {
  const lastRow=sh.getLastRow();
  sh.getRange(lastRow,1,1,numCols)
    .setBackground(lastRow%2===0?(evenColor||"#EAF2EC"):"#FFFFFF");
}

function appendLog(sh, type, msg, detail) {
  sh.appendRow(safeRow([timestamp(),type,msg,detail]));
  styleLastRow(sh,HDR_LOG.length);
}

// v3.8.1: carimbo como data do Sheets (ordenável). Antes era texto «dd/mm/aaaa, hh:mm:ss»,
// que as leituras não conseguiam converter (new Date(...) inválida → o pedido falhava).
function timestamp() {
  return new Date();
}

function jsonResp(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─────────────────────────────────────────────────────────────────────
// REGISTO RFID NAS AULAS — sessão de hoje (v3.8.1)
// ─────────────────────────────────────────────────────────────────────
// Entre as sessões abertas com a data de hoje (Lisboa), escolhe a que está a decorrer; senão,
// a que começa nos 30 min seguintes; senão, a última que já começou. O estado usa as
// tolerâncias da sessão (tolPont, tolFalta), como a marcação no telemóvel. Antes usava a
// primeira sessão aberta, mesmo de outro dia, e tolerâncias fixas de 10 e 15 min (achado M4).
function sessaoAulaAtual_(cfg, agora) {
  var hoje = Utilities.formatDate(agora, FUSO, "yyyy-MM-dd");
  var agoraMin = minutosLisboa_(agora);
  var inicio = function(s) {
    var p = String(s.horaInicio || "00:00").split(":");
    return Number(p[0]) * 60 + Number(p[1] || 0);
  };
  var cand = ((cfg && cfg.aulas && cfg.aulas.sessoes) || []).filter(function(s) {
    return s && s.aberta && String(s.data || "") === hoje;
  });
  var aDecorrer = cand.filter(function(s) { var i = inicio(s); return agoraMin >= i && agoraMin <= i + (Number(s.duracao) || 90); });
  if (aDecorrer.length) return aDecorrer.sort(function(x, y) { return inicio(y) - inicio(x); })[0];
  var proxima = cand.filter(function(s) { var i = inicio(s); return i > agoraMin && i - agoraMin <= 30; });
  if (proxima.length) return proxima.sort(function(x, y) { return inicio(x) - inicio(y); })[0];
  var passadas = cand.filter(function(s) { return inicio(s) <= agoraMin; });
  if (passadas.length) return passadas.sort(function(x, y) { return inicio(y) - inicio(x); })[0];
  return null;
}

function handleRfidAulaRegisto(ss, d) {
  var agora = new Date();
  var s = sessaoAulaAtual_(lerConfig_(ss), agora);
  if (!s) return {ok: false, msg: "Sem aula aberta hoje."};

  // Hora e pontualidade (minutos de Lisboa, tolerâncias da sessão)
  var horaMarcacao = Utilities.formatDate(agora, FUSO, "HH:mm:ss");
  var atraso = 0;
  var estado = "presente";
  if (s.horaInicio) {
    var p = String(s.horaInicio).split(":");
    atraso = Math.max(0, minutosLisboa_(agora) - (Number(p[0]) * 60 + Number(p[1] || 0)));
    var tolPont = Number(s.tolPont) || 10, tolFalta = Number(s.tolFalta) || 15;
    estado = atraso <= tolPont ? "presente" : atraso <= tolFalta ? "pontualidade" : "falta";
  }

  // Usa o registo normal das aulas (que não duplica a presença)
  var result = handleAulaRegisto(ss, {
    sessaoId:     s.id || "",
    disciplina:   s.disciplina || "",
    modulo:       s.modulo || "",
    data:         s.data || Utilities.formatDate(agora, FUSO, "yyyy-MM-dd"),
    horaInicio:   s.horaInicio || "",
    alunoId:      d.alunoId || "rfid_" + (d.uid || ""),
    alunoNome:    d.alunoNome || "",
    horaMarcacao: horaMarcacao,
    atraso:       atraso,
    estado:       estado,
    sumario:      s.sumario || "",
    nAluno:       d.nAluno || ""
  });
  result.sessao = (s.disciplina || "") + (s.modulo ? " — " + s.modulo : "");
  return result;
}

// ═══════════════════════════════════════════════════════════════════════════
// TOMADA DE CONHECIMENTO (v3.10.0, B9: imagem da assinatura guardada no Drive)
// ═══════════════════════════════════════════════════════════════════════════
// A página envia a assinatura como PNG (data URL). O servidor confere o PNG e guarda-o numa pasta
// privada do Drive de quem implementou o script — «Nexus Assinaturas» / <nome desta planilha> —
// antes do bloqueio, para não atrasar as outras escritas. A folha guarda a ligação.
// Uma nova assinatura do mesmo aluno (mesma disciplina, UFCD e ano letivo) atualiza a linha;
// a imagem anterior vai para o lixo do Drive (recuperável durante 30 dias).
// Dados pessoais de alunos, quase todos menores (RGPD): não partilhar a pasta e apagá-la no fim
// do prazo de conservação definido pela escola.
var SH_TOMA = "Tomada Conhecimento";
var HDR_TOMA = ["Timestamp","Nome","Nº Aluno","Disciplina","Nº UFCD","Ano/Turma",
                "Ano Letivo","Docs Consultados","Assinatura","Imagem da Assinatura"];
var PASTA_ASSINATURAS = "Nexus Assinaturas";
var PROP_PASTA_ASSINATURAS = "NEXUS_PASTA_ASSINATURAS";
var MAX_ASSINATURA_BYTES = 200000;   // o campo tem 120 px de altura e a largura do ecrã

// Confere o PNG: {bytes, largura, altura} ou {erro}
function pngDaAssinatura_(dataUrl) {
  var s = String(dataUrl || "");
  if (s.length > Math.ceil(MAX_ASSINATURA_BYTES / 3) * 4 + 32) return {erro: "imagem demasiado grande"};
  var m = /^data:image\/png;base64,([A-Za-z0-9+\/]+={0,2})$/.exec(s);
  if (!m) return {erro: "formato inválido (só PNG)"};
  var bytes;
  try { bytes = Utilities.base64Decode(m[1]); } catch (e) { return {erro: "conteúdo inválido"}; }
  var b = function(i) { return (bytes[i] + 256) % 256; };
  var PNG = [137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82];   // assinatura + bloco IHDR
  if (bytes.length < 33) return {erro: "não é um PNG"};
  for (var i = 0; i < PNG.length; i++) if (b(i) !== PNG[i]) return {erro: "não é um PNG"};
  var u32 = function(o) { return ((b(o) * 256 + b(o + 1)) * 256 + b(o + 2)) * 256 + b(o + 3); };
  var largura = u32(16), altura = u32(20);
  if (!largura || !altura || largura > 4000 || altura > 2000) return {erro: "dimensões inválidas"};
  return {bytes: bytes, largura: largura, altura: altura};
}

// Pasta desta turma («Nexus Assinaturas» / <nome da planilha>); o ID fica nas propriedades do script
function pastaAssinaturas_(ss) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(PROP_PASTA_ASSINATURAS);
  if (id) {
    try { var guardada = DriveApp.getFolderById(id); if (!guardada.isTrashed()) return guardada; } catch (e) {}
  }
  var primeira = function(it) { while (it.hasNext()) { var f = it.next(); if (!f.isTrashed()) return f; } return null; };
  var raiz = primeira(DriveApp.getFoldersByName(PASTA_ASSINATURAS)) || DriveApp.createFolder(PASTA_ASSINATURAS);
  var nome = ss.getName();
  var pasta = primeira(raiz.getFoldersByName(nome)) || raiz.createFolder(nome);
  props.setProperty(PROP_PASTA_ASSINATURAS, pasta.getId());
  return pasta;
}

// Correr uma vez no editor (▶ Executar) depois de colar a v3.10.0: autoriza o Drive e cria a pasta
function configurarAssinaturas() {
  var pasta = pastaAssinaturas_(SpreadsheetApp.getActiveSpreadsheet());
  Logger.log("Pasta das assinaturas (privada — não partilhar): " + pasta.getUrl());
  return pasta.getUrl();
}

function parteNomeFicheiro_(v) {
  var s = String(v === undefined || v === null ? "" : v).replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return s.substring(0, 40) || "sem";
}
// ID de um ficheiro do Drive a partir da ligação (…/d/<ID>/… ou …?id=<ID>)
function idDriveDeUrl_(url) {
  var s = String(url || "");
  var m = /\/d\/([A-Za-z0-9_-]{10,})/.exec(s) || /[?&]id=([A-Za-z0-9_-]{10,})/.exec(s);
  return m ? m[1] : "";
}
// Como procuraLinha_, mas devolve também o número da linha: {n, row}
function procuraNumLinha_(sh, pred, max) {
  var ultima = sh.getLastRow();
  if (ultima < 2) return null;
  var n = Math.min(ultima - 1, max || 2000);
  var ini = ultima - n + 1;
  var dados = sh.getRange(ini, 1, n, Math.max(sh.getLastColumn(), 1)).getValues();
  for (var i = dados.length - 1; i >= 0; i--) if (pred(dados[i])) return {n: ini + i, row: dados[i]};
  return null;
}

// Chamada no doPost antes do bloqueio: guarda a imagem e deixa o resultado em d.__imagem
function preparaAssinatura_(ss, d) {
  var png = d.assinaturaPng;
  delete d.assinaturaPng;   // a imagem não segue para a folha nem para o registo
  d.__imagem = {nota: "—"};
  if (!png) return;
  var p = pngDaAssinatura_(png);
  if (p.erro) { d.__imagem = {nota: "Imagem recusada: " + p.erro}; return; }
  try {
    var pasta = pastaAssinaturas_(ss);
    var nomeF = "TC_" + parteNomeFicheiro_(d.nAluno) + "_" + parteNomeFicheiro_(d.ufcd || d.disciplina) + "_" +
                Utilities.formatDate(new Date(), FUSO, "yyyyMMdd-HHmmss") + ".png";
    var f = pasta.createFile(Utilities.newBlob(p.bytes, "image/png", nomeF));
    f.setDescription("Tomada de conhecimento · " + String(d.nome || "") + " (n.º " + String(d.nAluno || "") + ") · " +
                     String(d.disciplina || "") + (d.ufcd ? " · UFCD " + d.ufcd : "") + (d.anoLetivo ? " · " + d.anoLetivo : ""));
    d.__imagem = {url: f.getUrl(), id: f.getId()};
  } catch (e) {
    d.__imagem = {nota: "Imagem por guardar: " + String((e && e.message) || e).substring(0, 120)};
  }
}

function handleTomaConhecimento(ss, d) {
  var sh = getOrCreate(ss, SH_TOMA, HDR_TOMA, "#6B4E06");
  garanteCabecalho_(sh, HDR_TOMA, "#6B4E06");
  var img = d.__imagem || {nota: "—"};
  delete d.__imagem;
  var linha = safeRow([
    timestamp(),
    d.nome || "",
    d.nAluno || "",
    d.disciplina || "",
    d.ufcd || "",
    d.ano || "",
    d.anoLetivo || "",
    d.docs || "",
    d.assinatura || "Sim",
    img.url || img.nota
  ]);

  // Nova assinatura do mesmo aluno (disciplina, UFCD e ano letivo) → atualiza a linha
  var achada = d.nAluno ? procuraNumLinha_(sh, function(row) {
    return mesmoValor_(row[2], d.nAluno) && mesmoValor_(row[3], d.disciplina || "") &&
           mesmoValor_(row[4], d.ufcd || "") && mesmoValor_(row[6], d.anoLetivo || "");
  }) : null;
  var lastRow;
  if (achada) {
    var antiga = String(achada.row[9] || ""), idAntiga = idDriveDeUrl_(antiga);
    if (!img.url && idAntiga) linha[9] = antiga;   // sem imagem nova, fica a anterior
    sh.getRange(achada.n, 1, 1, HDR_TOMA.length).setValues([linha]);
    if (img.url && idAntiga && idAntiga !== img.id) {
      try { DriveApp.getFileById(idAntiga).setTrashed(true); } catch (e) {}
    }
    lastRow = achada.n;
  } else {
    sh.appendRow(linha);
    lastRow = sh.getLastRow();
  }

  var bg = lastRow % 2 === 0 ? "#F8F3E7" : "#FFFFFF";
  sh.getRange(lastRow, 1, 1, HDR_TOMA.length).setBackground(bg);
  sh.getRange(lastRow, 9).setFontColor("#1E5631").setFontWeight("bold");

  return {ok: true, imagem: !!img.url,
          msg: d.nome + " assinou — " + (d.disciplina || "") + " UFCD " + (d.ufcd || "") +
               (achada ? " (atualizada)" : "") + (img.url || img.nota === "—" ? "" : " · " + img.nota)};
}


/* ═══════════════════════════════════════════════════════════════════
   BACKUP AUTOMÁTICO SEMANAL (v3.6.5)
   Instalação (uma única vez, no editor do Apps Script):
     1. Selecionar a função "setupBackupTrigger" no dropdown do topo
     2. ▶ Executar → autorizar os novos acessos (Drive)
     3. (Opcional) Correr "weeklyBackup" para criar já a primeira cópia
   Cria uma cópia datada do Sheets todos os domingos (~03:00) na pasta
   "Nexus Backups" do Drive e mantém apenas as últimas BACKUP_KEEP.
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

  // Registo (HDR_LOG: Timestamp, Tipo, Mensagem, Detalhe)
  try {
    var logSh = ss.getSheetByName(SH_LOG);
    if (logSh) logSh.appendRow([new Date(), "backup", "Backup semanal criado", name]);
  } catch (e) {}

  // v3.8.1 (M7): o registo guarda os últimos ARQUIVO_DIAS dias; o resto vai para o arquivo anual
  try {
    var n = arquivarRegistos_();
    if (n) ss.getSheetByName(SH_LOG).appendRow([new Date(), "arquivo", n + " linhas do registo arquivadas", ""]);
  } catch (e) {
    try { ss.getSheetByName(SH_LOG).appendRow([new Date(), "ERRO", "Arquivo do registo: " + e.message, ""]); } catch (_) {}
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
   A folha «Registo» guarda os últimos ARQUIVO_DIAS dias. As linhas mais antigas passam para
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
  // as linhas estão por ordem: arquiva o bloco inicial anterior ao limite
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
    (porAno[ano] = porAno[ano] || []).push(safeRow(dados[i]));   // safeRow: um texto «=…» não vira fórmula
  }
  Object.keys(porAno).forEach(function(ano) {
    var folha = abrirArquivo_(ss, ano, HDR_LOG, ncol).getSheets()[0];
    var linhas = porAno[ano];
    folha.getRange(folha.getLastRow() + 1, 1, linhas.length, ncol).setValues(linhas);
  });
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
