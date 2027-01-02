# Nexus ESECCinfãesCTE — Referência Completa do Projeto

**Versão:** 3.11.1  
**Data:** janeiro 2027  
**Autor:** Avelino A. Colaço  
**Escola:** ES/3 Prof. Dr. Flávio F. Pinto Resende — Cinfães  
**Curso:** Profissional de Técnico de Eletrónica, Automação e Computadores (EAC)  
**Repositório:** `https://cte-secundariacinfaes.github.io/NEXUS_ESECCinfaesCTE/`

**Versões dos componentes:**
- Plataforma de avaliação: v3.11.1
- Perfboard Designer: v4.2
- Esquemas de Ligação: v2.1
- Firmware do terminal ESP32 RFID: v1.1

---

# PARTE I — PLATAFORMA DE AVALIAÇÃO E PRESENÇAS

## 1. Arquitetura

```
index.html (login gateway)
  │
  ├→ Mestre (Code_Mestre.gs + Sheets Mestre)
  │   ├─ Folha "Utilizadores" (12 colunas)
  │   ├─ Folha "Turmas" (4 colunas)
  │   └─ Folha "Log Acessos"
  │
  ├→ Professor.html → 📡 Publicar → Google Sheets turma (Code.gs)
  ├→ Aluno.html → auto-config from session → Google Sheets turma
  └→ ESP32 RFID terminal → Mestre → rfidPresenca → turma Sheets

Sessões (v3.8.0): o Mestre assina, no login, uma sessão para si próprio e outra para a turma
(o professor recebe uma por turma). Cada Apps Script verifica a assinatura em cada pedido.

Ferramentas (100% offline):
  ├→ Perfboard Designer (Perfboard.html) — React 18.2.0 embebido
  ├→ Esquemas de Ligação (Esquemas.html) — React 18.2.0 embebido
  └→ Manuais dedicados (3 manuais + 1 guia)
```

## 2. Ficheiros do Sistema

| Ficheiro | Tamanho | Descrição | Deploy |
|---|---|---|---|
| `index.html` | 127K | Gateway login + mudar palavra-passe + painel ferramentas (≈ 80K de imagens embebidas) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Professor.html` | 562K | Área professor completa (≈ 90K de identidade embebida) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Aluno.html` | 461K | Área aluno completa (≈ 90K de identidade embebida) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Code.gs` | 93K | Apps Script turma (25 actions) | Apps Script turma |
| `Nexus_ESECCinfaesCTE_Code_Mestre.gs` | 57K | Apps Script mestre (12 actions) | Apps Script mestre |
| `Nexus_ESECCinfaesCTE_Migracao_v36.gs` | 8K | Script migração one-shot (correr 1x após v3.6) | Apps Script turma |
| `Nexus_ESECCinfaesCTE_ESP32_RFID.html` | 129K | Guia terminal RFID + firmware v1.1 (≈ 70K de imagens) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Perfboard.html` | 683K | Perfboard Designer v4.2 (≈ 320K de React, letras e imagens embebidos) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Esquemas.html` | 638K | Esquemas de Ligação v2.1 (≈ 139K de React e ≈ 172K de letras, logótipo e banners embebidos) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Manual.html` | 144K | Manual principal (30 secções) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Manual_Perfboard.html` | 1090K | Manual Perfboard (14 secções, 20 figuras) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Manual_Esquemas.html` | 866K | Manual Esquemas v2.1 (16 secções; ≈ 565K de figuras) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Guia_Perfboard.html` | 219K | Guia de montagem em placas perfuradas (12 secções) | GitHub Pages |
| `Nexus_ESECCinfaesCTE_Guia_Aluno.html` / `.pdf` | 100K / 202K | Guia do Aluno (ecrã e A4, 4 páginas) | GitHub Pages |
| `assets/identidade/` | 0,64 MB | Manifesto, ícones do ecrã principal e fotografia do destaque do index (opcionais, v3.9.0) | GitHub Pages |
| `README.md` | 28K | Documentação repositório | GitHub |
| `perfboard-designer.jsx` | 342K | Fonte JSX do Perfboard v4.2 (8 414 linhas) | Repositório |
| `schematic-designer.jsx` | 324K | Fonte JSX dos Esquemas v2.1 (8 569 linhas) | Repositório |
| `compila_ferramenta.py` | 6K | Gera o HTML de uma ferramenta a partir da fonte `.jsx` (TypeScript por omissão; `--babel`) | Repositório |
| `embute_react.py` + `react-18.2.0/` | 5K + 140K | Embute o React 18.2.0 (conferido pelo SHA-256) no HTML de uma ferramenta | Repositório |
| `embute_identidade.py` + `identidade-ferramentas/` | 6K + 133K | Embute as letras, o logótipo e os banners no HTML de uma ferramenta | Repositório |

---

## 3. Módulos da Plataforma

### 3.1 Login Centralizado (Opção C)
- Sheets Mestre com folha "Utilizadores" (12 colunas)
- Sessão em localStorage (`nexus_session`) com as sessões assinadas e a validade (`expira`): aluno até às 23:59 (Lisboa); professor 12 h, ou 7 dias com «Manter sessão iniciada neste dispositivo» (v3.8.0)
- Professor e Aluno sem sessão → `index.html`, que guarda a página de origem (`sessionStorage.nexus_volta`, só páginas do próprio site) e regressa a ela depois do login
- **🚪 Sair** (`terminarSessao()`) no Professor e no Aluno; **🔑 Mudar palavra-passe** no index (ação `mudarPwd` do Mestre)
- Aluno faz login → Mestre valida → devolve sheetsUrl → redirect auto-configurado
- `HARDCODED_MESTRE_URL` no index.html
- URL do Mestre persistido em localStorage no login
- Painel `?config` para configuração avançada
- Acesso direto (fallback) **removido** — login obrigatório
- "Esqueci a senha" no login: instruções diferenciadas para aluno e professor

### 3.2 Segurança (v3.8.0)
1. **Sessões assinadas** — formato `v1.<dados>.<assinatura>` (base64url), HMAC-SHA-256 sobre os dados. Dados: `u` (ID), `t` (`aluno`/`prof`/`terminal`), `n` (nome), `a` (destino: `mestre` ou o ID de implementação da turma), `ce`/`ca` (códigos de estágio/aulas do Mestre), `iat`, `exp`. Comparação em tempo constante.
2. **Segredos nas Propriedades do Script** — Mestre: `NEXUS_SEGREDO_MESTRE`, `NEXUS_PIMENTA_PWD`, `NEXUS_CHAVE_TERMINAL` (criados por `configurarSeguranca()`); cada turma: `NEXUS_SEGREDO` = HMAC(segredo-mestre, `nexus:turma:<ID de implementação>`), mostrado por `mostrarSegredosTurmas()`. Uma sessão de uma turma não serve noutra; sem segredo, só o *ping* (e, no Mestre, o login) respondem.
3. **Permissões pela sessão** — turma: aluno → `ACOES_ALUNO`; terminal → `presencaregisto`, `rfidaularegisto`; professor → todas. Mestre: `ping`/`login` abertas; `rfidlookup`/`rfidpresenca` com a chave do terminal; `mudarpwd` com qualquer sessão; o resto só com sessão de professor. O `_requesterTipo` e o token já não dão permissões (continuam a ser enviados para os Apps Script antigos).
4. **Identidade no servidor** — para alunos, `nAluno`/`alunoNome` (presenças, aulas, feedback), `record.nAluno`/`record.nome` (autoavaliação, «Primeiro Último») e os da tomada de conhecimento vêm da sessão; o `alunoId` tem de corresponder a uma entrada da configuração publicada cujo código seja o nº ou o código do Mestre. `getconfig` devolve aos alunos só a própria entrada, o próprio local e os próprios registos, sem palavras-passe.
5. **Palavras-passe** — `s1$<sal>$<HMAC-SHA-256(sal:pwd, NEXUS_PIMENTA_PWD)>`; migração automática de `h_…` (djb2) e de texto simples no login; o servidor recusa hashes `h_…` enviados pelo cliente. Mudança voluntária: ≥ 6 caracteres, diferente do ID e da atual.
6. **Limite de tentativas** — 5 / 15 min no login e na mudança de palavra-passe (só as tentativas erradas contam).
7. **Registos** — `logPayload()` substitui token, palavras-passe, sessões e chaves por `***`; proteção contra fórmulas (`cellSafe`/`safeRow`).
8. **Sheets privado** — Partilhar → Restrito.
9. **Falhas de token no registo (v3.10.0, B8)** — o Mestre («Log Acessos») e as turmas («Registo») registam os pedidos com o token errado (ação `token-invalido`, sem o token), no máximo 20 por janela de 10 minutos (`CacheService`); acima disso, uma linha avisa que as seguintes não ficam registadas. Estas linhas não contam para o limite de tentativas do login.
10. **Sem senhas locais (v3.10.0)** — ver 3.3.
11. **Validação GPS no servidor (v3.10.0, M5)** — nas marcações de estágio (`entrada`/`saida`) de uma sessão de aluno, a turma recalcula a distância ao local de estágio do aluno na configuração publicada (`distanciaM_`, Haversine, R = 6 371 km) com o raio do local, a tolerância geral ou 100 m, e é essa decisão que fica no «No Estágio?» (com a distância, o raio e o nome do local do servidor). O valor da página fica na coluna «No Estágio? (página)» (Q). Sem local publicado, sem coordenadas válidas ou com (0, 0): «Não» e distância −1. Tipos aceites: `entrada`, `saida`, `pausa_inicio`, `pausa_fim` (normalizados; os outros são recusados); as pausas não têm GPS. A hora da marcação (`ts`) não pode passar mais de 5 minutos da hora do servidor. O atraso e a pontualidade continuam a vir da página; a coluna Timestamp (receção) permite conferir.

O token `nexus_eac_2026_token` está no código público: **não é um segredo** (achado B3).

### 3.3 Acesso às áreas de gestão (v3.10.0 — sem senhas locais)
- As senhas locais do Professor e do Aluno (três chaves `pap_pwd_*` no localStorage, com valores predefinidos documentados no Manual) **saíram** no lote 4, com as janelas de senha, o cartão «🔑 Senhas de Acesso» e o restauro das senhas na importação da configuração.
- Professor: `_acessoProfessor()` = sessão de professor (`getNexusSession().tipo === 'prof'`) e fora do modo aluno (`window._appMode !== 'student'`); `isAdminUnlocked`, `isStatsUnlocked`, `isProfUnlocked` e `isAutoAvProfUnlocked` devolvem esse valor. As portas (`askAdmin`, `askDraw`, `askStats`, `askProf`, `askStatsProf`, `openAutoAvProfSection`, `openVoteCfg`, `openAulasProf`, `openPresProf`) abrem a área ou mostram «🔒 Área reservada ao professor.» (`areaReservada()`).
- Aluno: as mesmas funções devolvem `false` (a gestão faz-se no Professor) — B7 parcial: as funções de administração que sobram no clone ficam inalcançáveis.
- O servidor continua a recusar as ações de gestão a quem não tiver sessão de professor (3.2, ponto 3). Professor pode alterar a palavra-passe de um aluno via 🔑; cada utilizador pode mudar a sua no index (v3.8.0).

### 3.4 Tomada de Conhecimento
- Estado por UFCD: `inativa` / `conhecimento` / `autoav` / `ambas`
- Links Google Drive por UFCD
- Critérios expansíveis + links clicáveis + checkbox + **assinatura digital táctil**
- Registo no Sheets: folha "Tomada Conhecimento" (10 colunas desde a v3.10.0: … «Assinatura», «Imagem da Assinatura»)
- **Imagem da assinatura no Drive (v3.10.0, B9)** — a página envia `assinaturaPng` (data URL PNG do campo de assinatura). O `doPost` da turma chama `preparaAssinatura_()` **antes do bloqueio**: confere o PNG (`pngDaAssinatura_`: cabeçalho PNG + IHDR, até 200 000 bytes, até 4000 × 2000 px), grava-o em `Nexus Assinaturas / <nome do Sheets da turma>` (ID da pasta na propriedade `NEXUS_PASTA_ASSINATURAS`; `configurarAssinaturas()` cria-a e autoriza o Drive) com o nome `TC_<nº>_<UFCD>_<aaaammdd-hhmmss>.png` e uma descrição com o nome, a disciplina, a UFCD e o ano letivo, e tira a imagem do pedido (não vai para o registo). A coluna J guarda a ligação; se a imagem for recusada ou o Drive falhar, o registo fica e a coluna diz porquê («Imagem recusada: …», «Imagem por guardar: …»).
- **Nova assinatura** do mesmo aluno (nº + disciplina + UFCD + ano letivo) atualiza a linha; a imagem anterior vai para o lixo do Drive (recuperável durante 30 dias); sem imagem nova, mantém-se a ligação anterior.
- **RGPD** — dados pessoais de alunos, quase todos menores: a pasta é privada (Drive de quem implementou o script da turma), não se partilha, e apaga-se no fim do prazo de conservação definido pela escola.

### 3.5 Autoavaliação
- Campo Nº UFCD separado → tab `AA_UFCD{nº}`
- **Descrições opcionais por característica** (`caracteristicasDesc`) — professor escreve no botão `ℹ️`, aluno vê em caixa azul-clara colapsável
- **Resubmissão atualiza linha existente** (chave: Nome + Nº UFCD + Ano/Turma)
- Flag "já submetida" por UFCD (`Nome|sheetName`), não global
- Botão desativa durante envio + AbortController 25s + toast erro
- **Sistema de Templates** — `📋 Exportar Template` (só vetores) / `📂 Importar Template` (preserva identificadores). Distinto do `📥 JSON` (UFCD completa)
- **Import JSON gera novo `id`** — não sobrescreve UFCD original na lista
- Botão "Guardar Alterações" (renomeado de "Guardar Rascunho") + legenda
- **🖨️ Documento para assinar (v3.11.0)** — no cartão dos resultados: registo A4 com os banners institucionais (`_instBannerA4`), uma página por UFCD (domínios, nota final, data da submissão) ou resumo da turma numa página (nota final de cada UFCD), rubrica por aluno e assinatura do professor; opção sem classificações. Alunos do Mestre (`fetchAlunosFromMestre`, como o «Quem falta?»), cruzados pelo nº de aluno (ou pelo nome, nos registos antigos sem nº). Campo opcional `designacao` na UFCD

### 3.6 Horário Semanal
- Horário flexível: qualquer hora/duração
- Gerar sessões automáticas (detecta duplicados); desde a v3.8.1, com a data local (antes, no horário de verão, ficavam com a data do dia anterior)
- Export/import `.horario.json`
- Auto-publish ao toggle sessão (para RFID)

### 3.7 Gestão de Utilizadores
- Painel "👥 Utilizadores (Sheets Mestre)"
- Adicionar individual + lote (📋) + toggle + remover + 🔑 alterar senha
- **Validação no Mestre (v3.10.0, B8)** — `addUser`: tipo `aluno` ou `prof` (o que começa por «prof» fica `prof`); URL do Sheets, se indicado, começado por `https://script.google.com/`; aluno com turma ou URL; turma da folha «Turmas» (fica com o nome registado) ou, se não estiver lá, só com URL (aceite com aviso `aviso`). `updateUser` confere a turma e o URL da mesma forma quando mudam. O Professor mostra o aviso e, no lote, o último erro.
- "📥 Importar do Mestre" em Aulas e Presenças

### 3.8 Turmas no Mestre
- Folha "Turmas" (Turma, SheetsURL, AnoLetivo, CriadoEm)
- `removeTurma` recusa enquanto houver utilizadores com essa turma (v3.10.0, B8). `getturmas`, `saveturma` e `removeturma` não são usadas pelas páginas: ficam para manutenção.
- Login resolve URL pela turma → fallback user row
- Sincronização via 📡 no Professor
- URL manual oculto em "⚙️ Configuração Avançada"

### 3.9 Terminal ESP32 RFID
- ESP32 + RC522 + OLED SH1106 + Buzzer + LEDs (~12€)
- Firmware v1.1: `TERMINAL_KEY` (= `NEXUS_CHAVE_TERMINAL` do Mestre) no campo `chave`; o Mestre reencaminha para a turma com uma sessão `terminal` de 120 s; sem a propriedade, o Mestre aceita terminais sem chave e regista um AVISO (saída de emergência)
- `TERMINAL_MODE` ("aula"/"estagio") + `TERMINAL_NAME`
- Modo "aula": lê sessão aberta, calcula pontualidade
- Modo "estagio": registo direto

---

## 4. Decisões Técnicas da Plataforma

### 4.1 HTML Standalone
- CSS+JS inline, zero dependências (exceto Google Fonts DM Sans)
- Identidade visual (v3.9.0) embebida em cada página: tema `<style id="inst-identidade">`, favicon, logótipos e banners em `data:`. A pasta `assets/identidade` só tem o que tem de ser ficheiro — manifesto, ícones do ecrã principal — e a fotografia do destaque do index; sem ela, as páginas funcionam e mantêm as cores
- Comunicação via `fetch()` + `POST` JSON
- Estado local em `localStorage` (turma-prefixed via `getTurmaPrefix()`)

### 4.2 Rebuild Aluno
- Derivado do Professor com secções admin removidas
- 79+ null-guards + 21 emoji fixes + `node --check`

### 4.3 getURL() Flow
```
0. (Aluno, v3.8.0) getNexusSession().sheetsUrl de uma sessão de aluno ← sempre a turma da conta
1. ls(KEY_URL)                              ← turma-prefixed
2. localStorage('nexus_session_sheets_url')  ← do login no index
3. getNexusSession().sheetsUrl               ← do objeto de sessão
4. getActiveTurma().sheetsUrl                ← da config de turma
5. HARDCODED_URL                             ← fallback
```

### 4.4 Login Flow (dispositivo novo)
```
index.html → HARDCODED_MESTRE_URL → fetch(login, palavra-passe tal como escrita)
  → Mestre valida → devolve {sheetsUrl, nome, turma, códigos, expira, sessao,
                             sessaoTurma (aluno) | sessoesTurma {ID: sessão} (professor), pwdFraca}
  → localStorage stores: nexus_session_sheets_url, nexus_session, nexus_mestre_url
  → regressa à página de origem (nexus_volta) ou mostra o painel
  → getURL() encontra URL; postToSheet() junta a sessão da turma (sessaoParaTurma(url))
```

### 4.5 Fila de reenvio e computadores partilhados (v3.8.0)
- v3.8.1: `postToSheet` e `_mestrePost` repetem até 2 vezes quando a resposta é `err: "ocupado"` (esperas de 1,5–3 s e 3–4,5 s); `err: "servidor"` também fica na fila
- Cada envio pendente do Aluno guarda o `dono` (ID da sessão); `flushPending()` só reenvia os da conta com sessão; sem sessão, mostra «Entrar novamente» e guarda a fila
- Um pedido recusado por sessão (`err: "sessao"`) fica na fila, porque traz `err`
- A cache da configuração (`_config_cache_ts`) só vale para a conta que a carregou (`_config_cache_dono`); `terminarSessao()` apaga-a

---

## 5. Actions — Code.gs (25 Turma) + Code_Mestre.gs (12 Mestre)

**Bloqueio (v3.8.1):** só as ações que escrevem esperam pelo `LockService` (`tryLock`, `ESPERA_BLOQUEIO_MS = 10000`); sem bloqueio a tempo → `{ok:false, err:"ocupado"}`. Turma: `ACOES_ESCRITA` (vote, membervote, profvote, profsummary, draw, summary, clearvotes, autoavsubmit, clearautoav, deleteautoavsheet, presencaregisto, aularegisto, aulafeedback, presencafeedback, saveconfig, rfidaularegisto, tomaconhecimento). Mestre: adduser, updateuser, removeuser, saveturma, removeturma, mudarpwd — o login, as leituras e o RFID não esperam. Exceções → `{ok:false, err:"servidor"}`.

**Idempotência (v3.8.1):** `aularegisto`/`rfidaularegisto` — uma linha por sessão e aluno (nº de aluno, ou alunoId); `presencaregisto` com `ts` — a mesma marcação (aluno, tipo, data e hora) não se repete. Respostas repetidas: `{ok:true, repetido:true}` (no terminal: «Já registado»).

**Datas (v3.8.1):** `FUSO = "Europe/Lisbon"`; `timestamp()` devolve um `Date`; `dataDe_`, `isoDe_`, `textoCelula_`, `mesmoValor_` aceitam datas do Sheets, texto antigo e números convertidos; `saveConfig` (turma) e `configurarSeguranca` (Mestre) põem a folha no fuso de Lisboa.

### Code.gs — 25 Actions
Desde a v3.8.0, o perfil vem da sessão assinada. Terminal RFID (sessão `terminal`): só `presencaregisto` e `rfidaularegisto`.

| Action | Whitelist Aluno |
|---|---|
| vote, membervote | ✅ |
| profvote, profsummary | ❌ |
| draw, summary, clearvotes | ❌ |
| ping | ✅ |
| getvotes, getprofvotes | ❌ — v3.10.0: colunas lidas pelo nome do cabeçalho («Média (0–20)», «Comentário», «Sessão ID»; «Nota Final Ponderada (/20)», «Observações») |
| autoavsubmit | ✅ |
| getautoav, listautoavsheets, clearautoav, deleteautoavsheet | ❌ |
| presencaregisto, getpresencas | ✅ — v3.10.0: validação GPS no servidor para as marcações dos alunos (3.2, ponto 11) |
| aularegisto, getaulasregistos | ✅ |
| aulafeedback, presencafeedback | ✅ |
| saveconfig | ❌ |
| getconfig | ✅ |
| rfidaularegisto | ❌ (terminal ✅) — v3.8.1: sessão aberta de hoje (a decorrer, a começar em 30 min, ou a última que começou) e tolerâncias da sessão |
| tomaconhecimento | ✅ — v3.10.0: imagem da assinatura no Drive antes do bloqueio (3.4) |

### Code_Mestre.gs — 12 Actions
| Action | Quem |
|---|---|
| ping, login | Abertas (o login tem limite de tentativas) |
| mudarpwd | Qualquer sessão válida do Mestre (v3.8.0) |
| rfidlookup, rfidpresenca | Terminal com `chave` = `NEXUS_CHAVE_TERMINAL` |
| getusers, adduser, updateuser, removeuser, getturmas, saveturma, removeturma | Sessão de professor |

Funções para correr no editor: `configurarSeguranca`, `mostrarSegredosTurmas`, `renovarSegredoMestre` (emergência), `emergencyResetRateLimit`. Na turma: `configurarAssinaturas` (v3.10.0), `arquivarRegistosAgora`, `setupBackupTrigger`.

---

## 6. Sheets Mestre — Estrutura

### Folha "Utilizadores" (12 colunas)
| Col | Campo | Notas |
|---|---|---|
| A | Tipo | `prof` / `aluno` |
| B | ID | Nº aluno ou identificador |
| C | Nome | Nome completo |
| D | Password | `s1$…` (v3.8.0); `h_xxxxx` ou texto claro são convertidos no login |
| E | Turma | Da folha Turmas (sem distinguir maiúsculas; desde a v3.10.0 o `addUser` grava o nome registado) |
| F | Sheets URL | Fallback se Turmas vazia |
| G | Código Estágio | Opcional; identifica o aluno no estágio além do nº |
| H | Código Aulas | Opcional; identifica o aluno nas aulas além do nº |
| I | Pwd Aulas | Sem uso desde a v3.8.0 (as aulas já não têm palavra-passe) |
| J | Ativo | `Sim` / `Não` |
| K | UID RFID | Ex: `A3B2C1D4` |
| L | Criado Em | Timestamp |

### Folha "Turmas" (4 colunas)
Turma | SheetsURL | Ano Letivo | Criado Em

---

# PARTE II — FERRAMENTAS TÉCNICAS

## 7. Stack Técnico (Perfboard + Esquemas)

- **React 18.2.0** embebido, sem CDN (`embute_react.py`; licença MIT no ficheiro)
- **Identidade** embebida (`embute_identidade.py`): DM Sans e JetBrains Mono (licença SIL OFL 1.1), logótipo e banners A4. Nenhuma das ferramentas pede ficheiros à rede
- **Armazenamento:** `localStorage`, com cópia automática de 30 em 30 s
- **Compilação:** `python3 compila_ferramenta.py <fonte.jsx> <ferramenta.html> <Componente> [--babel]` tira o `import` e o `export default`, compila e troca só o `<script>` da aplicação no HTML. O Perfboard (`PerfboardDesigner`) usa o TypeScript, por omissão; o Esquemas (`SchematicDesigner`), o `--babel`
- **Padrões:** Modal top-level, keyboard ignora inputs, useCallback/useMemo, History (40 snapshots + redo), changedTouches, URL.revokeObjectURL

## 8. Perfboard Designer v4.2

**15 ferramentas:** Selecionar, Deslocar, Borracha, Fio, Barramento, Ponte, Resistência, Condensador, LED, Díodo, Integrado, Pinos, Terminais, Etiqueta e Biblioteca. Cada uma tem uma tecla

**7 placas:** perfuradas de 2×8 cm (28 × 6 furos), 3×7 (24 × 10), 4×6 (20 × 14), 5×7 (24 × 18) e 7×9 (31 × 26), e breadboards de 400 e 830 pontos; mais as criadas pelo utilizador

**36 componentes na biblioteca**, com as medidas reais em furos de 2,54 mm e os pinos com número ou nome: DIP de 8 a 40 pinos, Arduino Nano, barras do Arduino UNO, ESP32 DevKit V1 e DevKitC, relé, OLED I2C, LCD com I2C, leitor RFID RC522, sensores HC-SR04 e DHT11, transístores TO-92 e TO-220, 7805, buzzer, display de 7 segmentos, LDR, NTC, bobina, componente de 2 pinos, potenciómetro, cristal, botão, SIP-6 e SIP-8; mais os criados pelo utilizador (até 30 × 20 furos)

**Opções:** «Ordem dos pinos» (TO-92, TO-220, OLED e módulo DHT11), «Furos entre pinos» (buzzer, LDR, NTC, bobina e 2 pinos), «Com suporte» (DIP e placas com duas filas, que entra na lista de material) e «Com polaridade» (condensador). Campos novos no ficheiro, todos facultativos: `polar`, `suporte`, `forma` e `mm`

**Blocos de terminais:** de 2 a 12 pinos, com 5 mm (furos alternados, 8 mm de fundo) ou 2,54 mm (furos seguidos, 6,2 mm de fundo) entre pinos; o corpo desenha-se no tamanho verdadeiro e pode passar do bordo da placa. No ficheiro: `{"type": "terminal", "origin", "len", "passo": 2 ou 1, "rot": 0, 90, 180 ou 270, "label"}`, com `passo` em furos e `origin` no pino da esquerda ou no de cima. Medidas em `BLOCOS`

**Desenho:** referências automáticas e valores, rotação, troca de polos, barramento numa só peça, histórico de 40 passos

**Verificação:** vista do verso espelhada, redes (só ligam fios, pontes, barramentos e as tiras da breadboard), alertas onde se encontram ligações de cores diferentes e avisos de montagem (pernas no mesmo furo, componentes no mesmo sítio e o que ficou por ligar), no painel e na folha

**Impressão e exportação:** folha A4 institucional com o timbre, o rodapé e o número em todas as páginas; quadro de identificação; desenho com as ligações numeradas e legenda; tabela de ligações e lista de material agrupada, com a coluna «Feito», o código de cores e o comprimento dos fios; avisos de montagem; verso e tamanho real opcionais; placas largas em partes; impressão também pelo menu do navegador; HTML, SVG e PNG, também em cores claras

**Projetos:** `localStorage`, cópia automática de 30 em 30 s, recuperação ao abrir; ficheiros `.perfboard.json` no formato 4, que levam a placa e os componentes criados. Lê o formato 3: as placas, as pegadas e as breadboards antigas ficam em `PERFBOARDS_V3`, `BIBLIOTECA_V3` e `BREADBOARDS_V3`, só para abrir esses projetos como foram desenhados. No menu: cinco exemplos, «Descarregar todos os projetos» num só ficheiro e «Apagar todos…»

**Segurança:** o que vem de um ficheiro é validado ao abrir (`normalizaProjeto`) e escapado na folha impressa, que tem a sua própria política de segurança (CSP)

## 9. Esquemas de Ligação v2.1

**10 placas:** Arduino Nano, UNO e Mega, ESP32 DevKit, ESP8266 NodeMCU, STM32 Blue Pill, ATtiny85, Raspberry Pi Pico, PLC genérico, FPGA genérica

**52 componentes e módulos:** LED, resistências de 220 Ω, 1 kΩ, 4,7 kΩ e 10 kΩ, condensadores de 100 nF e de 10 µF, díodo 1N4148, transístor BC337; DHT22, HC-SR04, BME280, MPU-6050, MAX30102, PN532, RC522, HC-SR501, DS18B20, sensor de solo capacitivo; teclado 4×4, teclado I2C (PCF8574), botão com pull-up interno, botão de painel, interruptor, potenciómetro; OLED 128×64 e 1,3" (SH1106), LCD 16×2 I2C; relé de 1, 2 e 4 canais, servo, motor DC, A4988, L298N, 28BYJ-48 com ULN2003, buzzer ativo e passivo, LED RGB; cartão SD; NRF24L01, HC-05; fonte, 7805, LM2596, TP4056, MT3608, suporte de 18650; RTC DS3231, conversor de nível de 4 canais, blocos de terminais de 2 e de 3 polos

**Funcionalidades chave:** vistas em cabos ou em etiquetas; cabos que contornam os componentes e se afastam dos pinos alheios, com nome e cor automáticos; edição de cada cabo (nome, cor, AWG, cor real, comprimento, tensão, corrente); componentes que se viram (tecla R); biblioteca com procura, criador e editor de pinos, que também os reordena; anular e refazer (40 passos); tela clara ou escura; ecrã estreito e toque; teclas para as ferramentas

**Verificação das ligações:** pelos pinos que os cabos juntam, e não pelos nomes. A vermelho, curto-circuito, tensões que danificam (também os 24 V de um PLC) e eletrolítico ao contrário; a amarelo, o que não funciona ou só funciona com uma condição (LED ao contrário, barramentos trocados, pinos reservados, ligações incompletas). As peças simples reconhecem-se mesmo com outro nome. Avisos de corrente (acima de 80 % e de 100 % da capacidade) e de queda de tensão (acima de 5 % e de 10 %), e recomendações de montagem. O programa avisa, mas não impede

**Folha impressa:** A4 ou A3, ao alto ou ao baixo, em cabos ou em etiquetas, a cores ou a preto e branco; em todas as páginas, banners, título, aluno, n.º, turma e número da folha; na primeira, também data, disciplina ou UFCD, professor e visto; desenho, legendas, tabela de ligações, lista de material com quantidades, avisos e notas. A impressão pelo menu do navegador dá a mesma folha. Política de segurança própria (CSP) e todo o texto escapado

**Dados no navegador:** `schema:<nome>` (projetos), `schema:__autosave__` (cópia automática), `schema:__anterior__` (trabalho por guardar que foi trocado por outro projeto), `schema_custom_comps` e `schema_custom_mcus` (biblioteca pessoal), `schema_tela` (tela clara ou escura), `schema_folha` (folha a cores ou a preto e branco). O «🧹 Limpar Dados Locais e Cache» do index não lhes mexe

**Ficheiros:** `nome.schema.json` (`_format: schema-designer`, `_version: 1`, igual ao da v1.2), `nome_esquema.html`, `nome_esquema.svg` e `nome_esquema.png` (com fundo branco quando a tela está clara)

**Alterar o programa:** editar o `schematic-designer.jsx` e correr `python3 compila_ferramenta.py schematic-designer.jsx Nexus_ESECCinfaesCTE_Esquemas.html SchematicDesigner --babel`. O React 18.2.0, as letras, o logótipo e os banners já estão no HTML, em blocos próprios. Sem `--babel`, com o TypeScript, a árvore sintática é a mesma (46 173 nós). A versão está em dois sítios: a constante `VERSAO`, na fonte, e a `<meta name="nexus-version">`, no HTML, que a compilação não muda

---

# PARTE III — UNIFORMIDADE E ESTILO

## 10. Uniformidade Estética

| Elemento | Padrão |
|---|---|
| Fonte | DM Sans (Google Fonts nas páginas; embebida nas ferramentas) |
| Código | JetBrains Mono |
| Cores | :root com --navy, --accent, --card, --muted, --border, --bg; desde a v3.9.0, tokens `--inst-*` do CODEX 2026/2027 (tema embebido, com compatibilidade das variáveis do NEXUS) |
| Ícones | Favicon «N» do NEXUS embebido (32 px) em todas as páginas, e `favicon-16/32/48.png` e `favicon.ico` na pasta `icones/` (desde 14.12.2026; antes, o barco da escola); ícone da aplicação instalada (o «N») no manifesto (`nexus-icon-192/512/maskable-512.png`) e no `apple-touch-icon.png`; `theme-color` `#1E5631`; fundo do arranque `#F4F9F5` |
| Banners | Cabeçalho (com filete) e rodapé institucionais nos documentos; banners A4 nos relatórios impressos e nas folhas das ferramentas |
| Contraste | WCAG AA: âmbar, verde de acento e cobre só em ícones, contornos e texto grande; em texto normal sobre fundos tingidos, verde institucional ou âmbar escuro; texto secundário em `#595959` |
| Footer | Escola + autor em todos (exceto index) |
| Print CSS | @media print em todos |
| Manuais | Hero gradient + TOC grid + sec-num + print + footer |
| Index | Painéis colapsáveis uniformes (tools-btn-icon/text/arrow) |

## 10.1 Convenções de Código

| Ficheiro | Convenção | Nota |
|---|---|---|
| `Code_Mestre.gs` | `var` apenas, sem arrow functions | Escrito em ES5 puro |
| `Code.gs` | `const`/`let` + arrow functions + template literals | **Exige runtime V8** |
| `Professor.html` / `Aluno.html` | ES6+ livre (browsers modernos) | — |
| Ferramentas React | JSX compilado com o `compila_ferramenta.py` | React, letras e identidade embebidos |

> ⚠️ **Correção de convenção (v3.6.3).** A regra histórica *"usar apenas `var` nos ficheiros `.gs` para compatibilidade com runtimes legacy"* **não é aplicável ao `Code.gs`**: este usa 46 arrow functions e 14 template literals, que o runtime **Rhino** (legacy) não suporta de todo. O `Code.gs` **sempre** exigiu o runtime **V8** — que é o predefinido no Apps Script desde 2020. Converter as suas declarações para `var` não traria qualquer compatibilidade adicional.
>
> **Regra corrigida:** o `Code_Mestre.gs` mantém ES5 puro (não custa nada e é conservador); o `Code.gs` pode usar ES6+ à vontade. Ambos correm em V8. Se algum dia o projeto Apps Script for configurado para Rhino, o `Code.gs` deixa de funcionar — verificar em *Definições do projeto → Runtime*.

---

# PARTE IV — HISTÓRICO

## 11. Bugs Corrigidos

### v3.11.1 (impressão sem cabeçalhos do navegador; cópias semanais sem duplicar o Apps Script)

- **Documento para assinar:** `@page{margin:0}` — sem área de margem, o Chrome não imprime os seus cabeçalhos e rodapés (data, título, «about:blank», n.º da página) e esconde a opção; as margens de 12 mm passam para o `padding` da folha, com `box-decoration-break: clone` para se repetirem em cada página quando a tabela continua (medido: 12 mm em todas as páginas, também numa turma de 26 alunos).
- **`weeklyBackup` (Code.gs e Mestre):** `File.makeCopy` duplicava também o projeto Apps Script ligado ao Sheets (já havia um segundo «Nexus_ESECCinfãesCTE_Code_Mestre», da cópia de 11.12). A cópia passa a ser um Sheets novo com as folhas copiadas (`copiaSemScript_`: `Sheet.copyTo`, nomes originais, folhas ocultas, fuso e região do original), na mesma pasta, com o mesmo nome e a mesma rotação de 8. O gatilho semanal usa o código guardado (não a implementação).
- Versão 3.11.1 em `APP_VERSION` e nos dois `SCRIPT_VERSION`.

**Verificação:** 22 testes novos no Sheets simulado (`testes_lote6.js`, Mestre e turma: sem `makeCopy`, folhas e dados iguais, folha oculta, folha «Folha1»/«Sheet1» no original, rotação; falham na v3.11.0) e os anteriores repetidos (17 + 50 + 37 + 26 + 35 + 19); Chromium: os 3 formatos do documento com as mesmas páginas e margens de 12 mm medidas em cada página (turma de 10 e de 26 alunos), 0 erros de JavaScript.

### v3.11.0 (fase 8 — documento para assinar)

- **`handleGetAutoAv` (Code.gs) lia mal as folhas `AA_` atuais.** Contava os vetores a partir do fim da linha (`total − 1 − índice da Nota Final`), e as colunas «Comentário» e «Nº Aluno», acrescentadas depois dos pesos, davam 5 vetores em vez de 3: o Professor mostrava domínios como «Nº UFCD 6061/20», a turma com o nº da UFCD e o CSV com colunas trocadas (só a nota final saía certa). Os dados no Sheets estavam certos. Agora as posições vêm do cabeçalho (`colunasAutoAv_`: subtotais e contribuições antes da «Nota Final», pesos «… peso%» depois), com os formatos antigos (5 a 7 colunas fixas, «Turma»/«Ano» separados, «Nº Aluno» logo a seguir aos pesos); os registos trazem também `ufcd`, `data` e `comentario`.
- **Novo: 🖨️ Documento para assinar** (Professor) — ver 3.5; campo «Designação da UFCD» na configuração.
- **`syncSingleTurma` (📡 na lista de turmas)** lia a chave antiga `nexus_turmas` e respondia sempre «Turma não encontrada»; passa a usar `getTurmas()`.
- Versão 3.11.0 em `APP_VERSION` e nos dois `SCRIPT_VERSION` (no Mestre só muda a versão, por causa da verificação de versão do Professor).

**Verificação:** 19 testes novos no Sheets simulado (`testes_lote5.js`: formato atual e 4 formatos antigos, segurança e resubmissão; 11 falham na v3.10.1) e os anteriores repetidos (50 + 17 + 37 + 26 + 35); teste no Chromium com dados fictícios (3 formatos, PDF A4 com uma página por UFCD, «não submeteu», registo fora da lista, aluno inativo excluído, designação guardada, 0 erros de JavaScript); sintaxe e auditoria estática.

### v3.10.1 (correções antes da publicação)

Correções pedidas pela comparação das duas entregas da fase 4 (`NEXUS_comparacao_fase4_v3.9.0_v3.8.2_2026-11-28.md`, documento do projeto), sobre a v3.10.0:
- **Guia do terminal RFID:** o `body` é flex e a barra lateral é fixa, por isso os banners fora do `<main>` ficavam atrás da barra (cabeçalho) e numa coluna estreita à direita (rodapé) — passaram para dentro do `<main>`, com margens negativas iguais ao preenchimento da coluna; `.main{min-width:0}`.
- **Guia do terminal RFID:** `.code-block{white-space:pre}` (o diagrama e o firmware apareciam como texto corrido e, copiados da página, davam uma linha só); quebras de linha à volta do conteúdo retiradas; na impressão, `pre-wrap`. A etiqueta de cada bloco passou de `<span class="code-lang">` para o atributo `data-lang`, desenhado com `::before` (fora do texto copiado), com contraste AA (`#A6ADC8`, 7,4:1). O firmware copiado da página é igual ao da v3.10.0 e compila (verificação com cabeçalhos simulados).
- **Index:** «Esqueci a senha» sem a opacidade de 70 % (contraste 4,9:1; estava a 2,8:1).
- **Manuais e guias:** sem deslocamento horizontal a 390 px — `td,th{overflow-wrap:anywhere}` abaixo de 600 px (Manual, manuais do Perfboard e do Esquemas, Guia do Perfboard, guia do terminal) e `.mono{overflow-wrap:anywhere}` no Guia do Aluno (endereço do site). Medido no Chromium a 1280 e a 390 px: nenhuma página passa a largura da janela.
- Versão 3.10.1 em `APP_VERSION` e nos dois `SCRIPT_VERSION` (só a versão muda nos Apps Script). Guia do Aluno em PDF regenerado (4 páginas).

**Verificação:** os mesmos testes da v3.10.0 (50 + 17 + 37 + 26 + 35 no Sheets simulado; 26 ponta a ponta no Chromium, 0 erros de JavaScript), sintaxe e auditoria estática; contraste: 10 textos abaixo do mínimo (as cores funcionais do Manual do Perfboard; as etiquetas do guia do terminal saíram da lista).

### v3.10.0 (fase 5 — pendentes e lote 4 da auditoria de 21.11.2026)

**Professor e Aluno:**
- **Senhas locais retiradas (B7, «Manual público sem senhas por defeito»)** — 4 janelas, o cartão «🔑 Senhas de Acesso» (Professor), as funções das senhas (23 no Professor, 20 no Aluno) e as constantes; as áreas de gestão abrem com a sessão de professor (3.3).
- **Assinatura (B9)** — `tcSign` envia `assinaturaPng` com a imagem do campo.
- **Estágio (M5)** — com a resposta do servidor (`valid`, `dist`), `presAplicaValidadeServidor` acerta o histórico deste dispositivo e avisa quando o servidor não confirma a localização.
- **Utilizadores (B8)** — o Professor mostra o aviso do Mestre ao criar um aluno com uma turma fora da folha «Turmas» e o último erro do lote.

**Code.gs:**
- M5 — `validaPresencaGps_`, `distanciaM_`, `coordenada_`; coluna «No Estágio? (página)»; hora da marcação limitada a +5 min; `confirmaAlunoId_` aceita a configuração já lida (uma leitura por pedido).
- B9 — `preparaAssinatura_` (antes do bloqueio), `pngDaAssinatura_`, `pastaAssinaturas_`, `configurarAssinaturas`, `procuraNumLinha_`, `idDriveDeUrl_`; coluna «Imagem da Assinatura»; atualização da linha numa nova assinatura; `assinaturaPng` e `__imagem` fora do registo.
- B8 — falhas de token no «Registo»; `getVotes`/`getProfVotes` pelo cabeçalho; `ensureDynamicSheet` compara sem as células vazias do fim e apaga as que sobram quando o cabeçalho encolhe; `garanteCabecalho_` acrescenta as colunas novas às folhas existentes.

**Code_Mestre.gs (só `var`):**
- B8 — `registaFalhaToken_` (com `CacheService`), `turmaRegistada_`, `validaTurmaUtilizador_`; `addUser`/`updateUser` conferem tipo, turma e URL; `removeTurma` recusa com utilizadores.

**Documentação:** Manual sem as senhas predefinidas (§5 e §26) e com a validação GPS (§9) e a nota RGPD das assinaturas (§24); DEPLOY com `configurarAssinaturas()` e as colunas novas; README; nota do `setInsecure` no guia do terminal (B10); «Justificações» corrigida em 12 (B2).

**Ferramentas (M8):** `perfboard-designer.jsx` (PerfboardDesigner) e `schematic-designer.jsx` (SchematicDesigner) reconstruídos a partir do HTML publicado (inverso do `React.createElement` do Babel, formatado com o Prettier) e confirmados por um compilador independente (TypeScript, `jsx: react`): árvores sintáticas idênticas (19 780 e 17 125 nós), comentários preservados. `compila_ferramenta.py` volta a gerar o HTML (TypeScript por omissão; `--babel` com o `@babel/preset-react`).

**Verificação:** testes do lote 4 (35 verificações: falhas de token e limite, utilizadores e turmas, votos pelo cabeçalho, GPS no servidor, assinaturas no Drive, imagem fora do bloqueio e do registo; 32 delas falham na v3.9.0) e os anteriores (50 + 17 + 37 + 26), também noutros fusos do projeto; testes E2E no Chromium (26, cinco novos: Gerir sem senha, modo aluno fechado, token errado no registo, assinatura do canvas no Drive, página adulterada no estágio; 0 erros de JavaScript); XSS no navegador sem execuções; contraste igual à v3.9.0 (18 textos, cores funcionais); fontes das ferramentas recompiladas = HTML atual; sintaxe (`node --check`) e auditoria estática sem erros; Guia do Aluno em PDF regenerado (4 páginas).

- Versão 3.10.0 em `APP_VERSION` e nos dois `SCRIPT_VERSION`.

### v3.9.0 (fase 4 — identidade visual CODEX 2026/2027)

Aplicação do kit de identidade visual de 21.11.2026 (`KIT_NEXUS_Identidade_Visual_2026-11-21.zip`, CODEX 2026/2027 §4 e §5.5) sobre a versão corrigida, conciliada com a identidade da v3.7.0. A entrega de 21.11 tinha sido feita sobre a `e26d35b` e não se publica.

**Método:** o mapa de cores do kit foi reconstruído a partir da entrega de 21.11 (original `e26d35b` × resultado, linha a linha): reproduz exatamente as 1 084 substituições do relatório do kit, sem ambiguidades. As cores da v3.7.0 («Contrato Orientador») seguem o kit através da cor de origem, confirmada por alinhamento com a `e26d35b`. Script `aplica_identidade_v390.py`: parte sempre dos originais e para se faltar alguma âncora.

**Cores — 1 048 substituições em 11 ficheiros** (Perfboard e Esquemas sem alterações: paleta funcional):
- mapa do kit, por grupo (comum, Manual do Esquemas, Manual e Guia do Perfboard);
- conciliação da v3.7.0: `#143D22` → `#153C22`; `#1F4E79` → `#3F7D53` (o acento da v3.7.0 era o azul institucional, o kit usa o verde de acento); `#BFD8C4` → `#CFE3D4`; `#EAF2EC` → `#F4F9F5` (fundo do index, Professor, Aluno e Terminal); `#2E7A45` e `#16A34A` → `#3F7D53`; `#E8EFF6` → `#E9EDF2`; `#0E2A16` → `#153C22`;
- contraste: o texto secundário (`--muted`, `#64748B`) fica em `inst-cinzento` (`#595959`), porque o `inst-texto-sec` do kit fica abaixo de 4,5:1 nos painéis tingidos;
- Guia do Aluno e Guia do Perfboard (fora do kit): decisão por família (tinta → verde escuro, papel → painel, linhas → linha, avisos → âmbar/azul claros); cobre mantido;
- `Code.gs` (59) e `Code_Mestre.gs` (5): cores da formatação das folhas — **B10 (cores) resolvido**.

**Elementos:**
- Tema `nexus-tema.css` do kit embebido em cada página; sem a compatibilidade de variáveis no Manual do Perfboard (os cartões de informação ficam azuis, como o mapa do kit pede) e no Guia do Aluno (variáveis próprias).
- Favicon: o barco da escola, embebido, em todas as páginas (a partir de 14.12.2026, o «N» do NEXUS). **N9:** o favicon da v3.7.0, documentado como «do barco», era o logótipo da República Portuguesa a 64 px, ilegível no separador.
- Banners: os da v3.7.0, iguais aos do kit (diferença média abaixo de 3 níveis, só da compressão JPEG), com a estrutura do kit (cabeçalho com filete, rodapé).
- Index: fotografia da escola no destaque (opcional), logótipo numa pastilha branca, logótipo do CTE no rodapé (a partir de 29.12.2026, o «N» do NEXUS); cabeçalho oculto abaixo de 600 px.
- Professor e Aluno: logótipo na barra superior e no ecrã inicial; `--navy` e `--text` definidas; banners A4 embebidos em `printOrder`, `aulasImprimirRelatorio` e `presImprimirRelatorio`.
- Contraste: âmbar escuro (`#6B4E06`) sob texto branco (regras do kit, `.toast.warn` e os botões com fundo âmbar em linha — 4 no Professor, 1 no Aluno); verde institucional no texto em verde de acento sobre fundos tingidos; âmbar escuro no texto em cobre.
- Versão 3.9.0 em `APP_VERSION` e nos dois `SCRIPT_VERSION`.

**Verificação:** contraste WCAG AA no Chromium (index, Professor, Aluno, manuais, guias e Terminal, a 1280 e 390 px) — textos abaixo do mínimo de 375 para 18, todos cores funcionais (legenda dos fios no Manual do Perfboard, etiquetas dos blocos de código no Terminal); capturas antes/depois e pré-visualizações de impressão (banners nos 3 relatórios); diferenças além das cores só nas inserções previstas; sintaxe, auditoria, token nos 6 ficheiros, Mestre só com `var`; testes 26 (lote 3, três fusos), 37 (lote 2), 17 (lote 1), 21 ponta a ponta, XSS 0; PDF do Guia do Aluno gerado de novo (4 páginas).

### v3.8.1 (lote 3 da auditoria de 21.11.2026 — robustez e escala)

Terceiro lote do plano de correções (A6, M2, M3, M4, M7; M5 fica para a fase 5). A v3.8.0 não chegou a ser publicada: publicam-se as duas juntas (`DEPLOY.md`).

**Code.gs (`SCRIPT_VERSION = "3.8.1"`):**
- **M2** — `doPost` só pede o bloqueio para as escritas (`tryLock` 10 s → `err: "ocupado"`); exceções → `err: "servidor"`; `getOrCreate` tolera a criação simultânea da mesma folha. Presenças idempotentes (`procuraLinha_` nas últimas 2 000 linhas).
- **M3** — secção DATAS E HORAS: `FUSO`, `dataDe_` (Date, «dd/mm/aaaa[, hh:mm:ss]», «aaaa-mm-dd[ hh:mm:ss]», ISO), `isoDe_`, `textoCelula_`, `mesmoValor_`, `minutosLisboa_`, `textoAgora_`; carimbos como `Date`; data e hora das presenças de estágio com `Utilities.formatDate(…, FUSO, …)`; leituras de `getvotes`, `getprofvotes`, `getautoav`, `getpresencas` e `getaulasregistos` sem `new Date(…).toISOString()` (que fazia falhar o pedido inteiro com um carimbo em texto); `cellSafe` preserva zeros à esquerda.
- **A6** — configuração em blocos de 45 000 caracteres a partir de A4 (`B4` = n.º de blocos, até 40); `lerConfigTexto_`/`lerConfig_` aceitam o formato antigo; cada bloco gravado com apóstrofo (nunca número, data ou fórmula).
- **M4** — `sessaoAulaAtual_`: o RFID usa a sessão aberta de hoje e as tolerâncias dela (antes: a primeira sessão aberta, de qualquer dia, com 10 e 15 min fixos); `getaulasregistos` aceita `sessaoId`.
- **M7** — `arquivarRegistos_`/`arquivarRegistosAgora`: a folha «Registo» guarda 60 dias (`ARQUIVO_DIAS`); o resto vai para «<Sheets> — Arquivo de registos <ano>» na pasta «Nexus Backups», no `weeklyBackup`.
- **N6 (corrigido)** — o feedback diário do estágio comparava a data com `String(data)`; como o Sheets converte «aaaa-mm-dd» numa data, cada envio criava uma linha nova em vez de atualizar a do dia.
- **N7 (corrigido)** — a resubmissão da autoavaliação não encontrava a linha quando o Sheets tinha convertido o nº da UFCD em número (UFCD com zero à esquerda, como 0349).

**Code_Mestre.gs (`SCRIPT_VERSION = "3.8.1"`, só `var`):** bloqueio só nas alterações (o reencaminhamento RFID já não prende o bloqueio); `err: "ocupado"` e `err: "servidor"`; carimbos como `Date` e `dataDe_`; `checkRateLimit` lê só as últimas 1 000 linhas (`MAX_LINHAS_LIMITE`); `emergencyResetRateLimit` tolera as datas antigas e inclui a mudança de palavra-passe; `configurarSeguranca` põe a folha no fuso de Lisboa; arquivo do «Log Acessos» como na turma; «Já registado» no terminal.

**Professor e Aluno (`APP_VERSION = '3.8.1'`):** repetição automática com `err: "ocupado"`; `dataLocalISO()` em vez de `toISOString().substring(0,10)` (18 sítios no Professor e 17 no Aluno) — **N8 (corrigido)**: no horário de verão, as sessões geradas pelo Horário ficavam com a data do dia anterior (a meia-noite local ainda é o dia anterior em UTC); configuração publicada sem os registos das aulas; Professor: «🔄 Importar do Sheets» no Painel das aulas (`aulasImportSheets`), importação automática da sessão ativa a cada 30 s com o Painel aberto (`aulasAtualizaPainel`), `alunoLocalDoRegisto` (por ID, nº de aluno ou nome) também na importação do estágio (os registos do terminal, «rfid_…», passam a contar para o aluno da lista).

**ESP32_RFID.html:** mensagens «Sem aula aberta hoje.» e «Já registado» na resolução de problemas; o firmware continua na v1.1.

**Verificação:** 26 verificações novas no Sheets simulado (agora com as conversões automáticas do Sheets, fusos, bloqueio ocupado e Drive), corridas com o «projeto» em America/Los_Angeles, Asia/Tokyo e Europe/Lisbon (na v3.8.0 falham 24 das 26); 37 verificações do lote 2 e 17 testes auxiliares do lote 1; ponta a ponta no Chromium com o servidor em America/Los_Angeles e em Europe/Lisbon (21 verificações: servidor ocupado com repetição automática, configuração em vários blocos, importação das aulas com telemóvel e cartão); XSS no navegador (0 execuções); auditoria de sintaxe, handlers e tags.

### v3.8.0 (lote 2 da auditoria de 21.11.2026 — autenticação no servidor)

Segundo lote do plano de correções (achados C1 e C2 completos, A1, A4, M6 e chave do terminal). Desenho em `NEXUS_desenho_v3.8.0_autenticacao_2026-11-22.md`. Decisões: login obrigatório para todos os alunos; mudança da palavra-passe **voluntária** (aviso quando é igual ao nº); validade, QR do modo aluno com login e regras da palavra-passe como propostas.

**Code_Mestre.gs (`SCRIPT_VERSION = "3.8.0"`, só `var`):**
- Secção SEGURANÇA: segredo-mestre, pimenta das palavras-passe e chave do terminal nas Propriedades do Script; `configurarSeguranca()`, `mostrarSegredosTurmas()`, `renovarSegredoMestre()`; `emitirSessao_`/`verificarSessao_` (HMAC-SHA-256, tempo constante).
- `handleLogin`: palavra-passe tal como escrita (sem `trim`); recusa hashes `h_…` vindos do cliente; confere `s1$`, `h_` e texto simples e converte para `s1$`; devolve as sessões (`sessao`, `sessaoTurma` ou `sessoesTurma`), `expira` e `pwdFraca`.
- Ação nova `mudarPwd`; `addUser`/`updateUser` guardam `s1$`; limite de tentativas por ação (`login`, `mudarpwd`).
- Controlo de acessos pela sessão; terminal com chave (`err: "chave"`); reencaminhamento RFID com sessão `terminal` de 120 s e mensagens curtas para o ecrã quando a turma recusa («Turma sem segredo», «Segredo turma errado»).
- **N3 (corrigido)** — o `rfidLookup` só usava o URL da linha do aluno (coluna F): alunos sem URL próprio davam «Sem URL do Sheets», mesmo com a turma na folha «Turmas». Novo `urlTurmaDoUtilizador_()`, partilhado com o login.

**Code.gs (`SCRIPT_VERSION = "3.8.0"`):**
- `NEXUS_SEGREDO` nas Propriedades do Script; `verificarSessao_`; `ACOES_ALUNO` e `ACOES_TERMINAL`; sem segredo → `err: "configuracao"`; sem sessão válida → `err: "sessao"`.
- `aplicarIdentidadeAluno_()`: nº e nome da sessão nos registos dos alunos; `alunoId` ligado à conta pela configuração publicada.
- **N2 (corrigido)** — a configuração publicada chegava completa a todos os alunos (registos das aulas e códigos dos colegas). `getconfig` passa a filtrar para alunos (`configParaAluno_`).
- *Ping* indica `seguranca` (`ativa`/`por configurar`) e `sessao` (`aceite`/`recusada`/`ausente`).

**index.html:** login sem hash no cliente; «Manter sessão iniciada neste dispositivo» (professor); sessão com `expira`; regresso à página de origem; aviso de palavra-passe igual ao nº e 🔑 Mudar palavra-passe; texto de recuperação com o formato `s1$`.

**Professor e Aluno (`APP_VERSION = '3.8.0'`):**
- Sessão obrigatória (Professor: de professor, ou qualquer uma no modo aluno por QR); `postToSheet` e `_mestrePost` juntam a sessão; faixa «Entrar novamente» quando a sessão é recusada; 🚪 Sair.
- Aulas e estágio com identificação automática pela sessão (`sessaoIdentifica`); sem campos de código nem palavra-passe; listas com o nº de aluno; «📥 Importar do Mestre» atualiza os códigos antigos na mesma linha.
- Configuração publicada e QR sem palavras-passe das aulas (`configParaPublicar()`); gerar o QR publica primeiro a configuração; avisos de segurança no *ping*.
- Aluno: URL da turma da sessão; sem introdução manual do URL; fila de reenvio por conta e cache da configuração por conta (computadores partilhados).

**ESP32_RFID.html — firmware v1.1:** `TERMINAL_KEY` no pedido; «Chave inválida» no ecrã; fontes com acentos (`_tf` + `drawUTF8`) e corte de texto sem partir carateres; **N4 (corrigido)** — o visto `"\x2713"` era um escape fora do intervalo (o compilador avisava e o ecrã não mostrava nada); passa a ser desenhado. Guia: chave, saída de emergência, testes, API e resolução de problemas («Reimplementar Code.gs (apagar → nova implementação)» trocado por «Nova versão»).

**Guia do Aluno (+ PDF, 4 páginas A4):** sessão até ao fim do dia, 🚪 Sair, 🔑 Mudar palavra-passe, aulas e estágio sem códigos, novas perguntas frequentes; ao imprimir, as respostas das perguntas frequentes ficam à vista (`beforeprint`) — o CSS de impressão não chegava, porque o navegador não desenha o conteúdo de um `<details>` fechado, e o PDF da v3.7.1 saía só com as perguntas.

**Correções de desenho feitas durante a implementação:** a pimenta das palavras-passe deixou de ser derivada do segredo-mestre (`renovarSegredoMestre` teria invalidado todas as palavras-passe); a fila de reenvio passou a ter dono (com a identidade carimbada no servidor, um envio pendente sairia em nome do aluno seguinte); a cache da configuração filtrada passou a ser por conta.

**Verificação:** 37 verificações dos dois Apps Script num Sheets simulado (sessões, permissões, identidade, configuração filtrada, palavras-passe, terminal, renovação do segredo); teste ponta a ponta no Chromium com as páginas reais e o código real dos Apps Script (20 verificações: professor, aluno, aulas, estágio, fila sem rede, sessão expirada, computador partilhado, QR, mudança de palavra-passe); firmware compilado no PC contra interfaces simuladas (`g++ -Wall -Wextra`, sem avisos) e teste do corte UTF-8; repetição dos testes de XSS do lote 1 (0 execuções) e dos testes auxiliares (17).

### v3.7.1 (lote 1 da auditoria de 21.11.2026 — segurança e regressões, sem mudança de arquitetura)

Primeiro lote do plano de correções do relatório `NEXUS_auditoria_v3.7.0_2026-11-21.md` (achados C1, C2, A2, A3, A5, A7, M1, B1, B4, B5, B6). A autenticação validada no servidor (C1 completo, A1, A4, M6) fica para a v3.8.0.

**Apps Script (Code.gs e Code_Mestre.gs → `SCRIPT_VERSION = "3.7.1"`):**
- **C1 (mitigação)** — perfil por defeito `"aluno"` em vez de `"prof"` quando o pedido não traz `_requesterTipo` nem `tipo`. Fecha o caso do campo omitido; o campo forjado só se resolve com a sessão assinada (v3.8.0). O reencaminhamento RFID do Mestre para a turma identifica-se com `_requesterTipo: "terminal"`.
- **C2 (mitigação)** — `handleGetPresencas` e `handleGetAulasRegistos` recebem `soDoAluno`: para alunos exigem `nAluno` e filtram por ele (coluna 16 das presenças, 15 das aulas).
- **A3** — `logPayload()` substitui `token`, `pwd`, `password`, `pass`, `novaPwd`, `newPwd` e `pwdAulas` por `***` antes de gravar o pedido no registo (Mestre e turma); os erros de parsing passam por `redactRaw()`.
- **A5** — `getAutoAv` (com `sheetName`), `deleteAutoAvSheet` e `clearAutoAv` só aceitam folhas começadas por `AA_`.
- **A7** — `cellSafe()`/`safeRow()` antepõem um apóstrofo a textos começados por `=`, `+`, `@` ou `-` não numérico, em todas as escritas com dados do cliente (votos, resumos, autoavaliações, presenças, aulas, feedback, tomada de conhecimento, utilizadores, turmas, registo). O `HYPERLINK` das evidências só é criado para URL `http(s)` e com as aspas duplicadas.
- **Bug do limite de tentativas** — o `handleLogin` devolve «Login OK», mas o `checkRateLimit` só reconhecia sucessos começados por «bem-vindo» ou «ok»: cada login certo contava como falha e 5 entradas em 15 min bloqueavam a conta. Passa a reconhecer «login ok».
- **B1/B5** — `doGet` mostra `SCRIPT_VERSION`; comentários traduzidos para PT-PT; instruções de atualização («Nova versão», nunca «Nova implementação») no cabeçalho.

**Professor e Aluno (`APP_VERSION = '3.7.1'` no Professor):**
- **A2** — `escHtml` escapa também a plica e devolve `"0"` para o número 0. Codemod guiado por AST (`xss_codemod.js`): todos os valores interpolados em HTML (innerHTML, insertAdjacentHTML, document.write, modelos e concatenações com etiquetas, acumuladores, funções que devolvem HTML, callbacks de `.map`) passam por `escHtml` — 271 no Professor, 263 no Aluno. Exceções revistas à mão: `noData(m)` (mensagens fixas com `<br>`) e o HTML lido com `.innerHTML` para imprimir relatórios.
- **A2 (JavaScript em atributos)** — 20 `onclick`/`onchange` com identificadores (`fn('${x.id}')`) passaram a `data-id`/`data-key`/`data-vid` + `this.dataset`, conforme a convenção do projeto.
- **A2 (URL)** — `safeUrl()` para `href`/`src` das evidências: aceita `http(s)`, `mailto`, `tel`, `blob`, imagens em `data:` e endereços relativos; troca `javascript:` e semelhantes por `#`.
- **A7** — `csvCell()` nas 5 exportações CSV (aspas duplicadas, proteção contra fórmulas; as colunas de texto deixam de partir com vírgulas).
- **C2** — o Aluno deixa de ter `presImportSheets()` e o botão «🔄 Importar do Sheets»; o `_mestrePost` do Aluno identifica-se como `aluno`.
- **B4/B5/B6** — `lang="pt-PT"`; removido o `id="info-banner"` repetido; «atualizado», «atualizadas», «Atualmente»; `anoLetivoAtual()` (muda em setembro) no `prompt` e no campo «Nova Turma».

**Outros ficheiros:**
- **M1** — Perfboard, Esquemas e Guia do Aluno: removido o resto do favicon SVG antigo na linha 9, que fechava o `<head>` antes do tempo e mostrava `⊞">`, `🔌">` ou `🎓">`. PDF do Guia do Aluno regenerado (3 páginas A4, DM Sans).
- **index.html** — `escHtml` no nome da turma do cartão «Entrar».
- **ESP32_RFID.html** — `"<<"`/`">>"` do firmware escapados; exemplo do `rfidLookup` com `"_requesterTipo": "terminal"` e nota sobre o perfil por defeito.
- `lang="pt-PT"` em todas as páginas, incluindo os modelos de exportação do Perfboard e do Esquemas.

**Verificação:** `node --check` nos 4 scripts; reanálise com o `xss_codemod.js` (0 valores por escapar, exceto `noData`); teste no Chromium com dados maliciosos semeados no localStorage e 40 funções de renderização chamadas — o payload corria 43 vezes no Professor e 36 no Aluno da v3.7.0 e 0 vezes na v3.7.1, sem erros novos.

### v3.7.0 (update visual — identidade institucional)

**Aplicado o kit institucional** (`Template_Institucional.zip`: paleta "Contrato Orientador", banners e favicon do barco) a **todo o projeto** — 11 ficheiros HTML, 267 substituições de cor.

**Mapeamento de cores (case-insensitive, vars `:root` + estilos inline):**

| Antes | Depois | Papel |
|---|---|---|
| `#1B3A6B` (azul) | **`#1E5631`** | Primário — verde institucional |
| `#0F2447` | `#143D22` | Escuro (gradientes/heros) |
| `#2A5298` | `#2E7A45` | Secundário médio |
| `#0284C7` | **`#1F4E79`** | Acento — azul científica |
| `#64748B` | `#595959` | Texto secundário — cinza institucional |
| `#E2E8F0` / `#d4dde8` | **`#BFD8C4`** | Bordas — verde linha |
| `#D97706` | `#B8860B` | Avisos — âmbar institucional |
| `#EEF2F7` / `#F0F4F8` / `#e8eef8` | **`#EAF2EC`** | Fundos — verde fundo |

Cores **semânticas** preservadas: vermelho de erro, verde vivo de sucesso (`#059669`, distinto do primário escuro), roxo funcional das Aulas.

**Assets embebidos (base64 — mantém os ficheiros standalone):**
- 🚢 **Favicon do barco** (64 px, ~3 KB) em **todos** os 11 HTML — substituiu os 3 favicons antigos e foi adicionado aos 8 que não tinham
- 🏫 **Banners institucionais** (cabeçalho 1568×196 + rodapé 1568×112, ~62 KB/ficheiro) no topo e fim de: `index`, os 4 manuais, `Guia_Aluno` e `ESP32_RFID`. **Não** aplicados a Professor/Aluno (apps funcionais com topbar própria) nem às ferramentas React
- Guia do Aluno: paleta própria ajustada (tinta e verde institucionais; **cobre mantido** como acento PCB) e PDF regenerado com o banner

**Fonte:** o kit define Arial para documentos Word ("Margens Word", padrão Contrato Orientador); a plataforma **mantém DM Sans + JetBrains Mono** — convenção codificada do projeto para a web. A paleta e os assets são a identidade transversal.

**Versões sincronizadas:** `APP_VERSION` e `SCRIPT_VERSION` → **3.7.0** em conjunto (sem alterações funcionais nos `.gs`; exigência do version-check da v3.6.7 para não gerar falsos avisos). **É preciso reimplementar os Apps Script** (Nova versão) para o estado "Ligado · v3.7.0" ficar verde.

### v3.6.7 (painel "Quem falta?" + verificação de versão)

**📋 Painel "Quem falta?" (Professor → Autoavaliação → 🛠️ Dados e Controlo).** Cruza a lista oficial de alunos da turma (via `fetchAlunosFromMestre()`, reutilizada da v3.6.4) com as submissões de todas as UFCDs configuradas (`getAutoAv` por sheet). Tabela aluno × UFCD com ✅/❌ e totais; botão **💬 Copiar mensagem Teams** gera o texto PT-PT pronto a colar com a lista de quem falta por UFCD e o link da plataforma.
- **Matching:** primário por **Nº de Aluno** (fiável — o `submitAutoAv` grava o `nAluno` do login desde v3.6); fallback por nome normalizado (trim+lowercase) para registos antigos.
- **Servidor:** `handleGetAutoAv` passou a devolver `nAluno` em cada record — lido **pelo header** ("Nº Aluno"), posição-independente, porque o `ensureDynamicSheet` appenda colunas novas no fim e a posição varia entre sheets antigas e novas.
- Nomes renderizados com `escHtml` (convenção do projeto).

**🔢 Verificação de versão frontend↔backend.** Constante `SCRIPT_VERSION` nos dois Apps Script, devolvida no `ping`; `APP_VERSION` no Professor. No arranque, o `pingSheet` compara:
- Versões diferentes → aviso com instrução exata ("Gerir implementações → Nova versão")
- `ping` sem campo `version` → backend anterior a 3.6.7 → mesmo aviso
- Igual → estado "Ligado ao Google Sheets · v3.6.7"
- Verifica também o **Mestre** (aviso só se divergir)
Mitiga o risco de dessincronização entre turmas quando se publica nova versão: a turma esquecida denuncia-se sozinha ao professor.

**Manutenção:** ao lançar nova versão, atualizar `APP_VERSION` (Professor) e `SCRIPT_VERSION` (ambos os .gs) em conjunto.

### v3.6.6 (fila de reenvio offline no Aluno)

**Problema.** Com Wi-Fi instável, submissões dos alunos falhavam e perdiam-se: a autoavaliação pedia "Tenta novamente" (formulário longo!), os votos eram enfileirados por `sendVote` mas **nunca reenviados** (o `flushQueue` do Aluno estava desligado desde a derivação — meio-mecanismo), e presenças/feedbacks falhavam silenciosamente com "Guardado localmente" sem nunca sincronizar. O badge `q-count` referenciado pelo código **nem existia** no HTML do Aluno.

**Solução — fila genérica de reenvio (`nexus_pending_v1`, prefixada por turma):**
- **`addPending(payload)`** com **deduplicação semântica** (chave: action + sheetName + nome/alunoId/groupId + tipo + sessaoId) — re-cliques substituem o item em vez de duplicar
- **`flushPending()`** reenvia os payloads tal e qual; remove os `ok:true`; **mantém** falhas de rede (`res.err`); **descarta** rejeições do servidor (`ok:false` sem `err`) — reenviar um pedido inválido repetir-se-ia para sempre
- **Auto-flush:** no arranque, a cada 2 min, e no evento `online` do browser
- **Badge 📤 no topbar** (novo elemento), clicável para reenvio manual
- **Migração:** itens da fila antiga de votos (`pap_send_queue`) são convertidos e a fila antiga esvaziada

**Pontos protegidos (9):** autoavaliação, voto de pares, voto de membros, presença em aula, entrada/saída de estágio, pausas (×2), feedback de aulas, feedback de estágio, tomada de conhecimento.

**Fidelidade temporal dos reenvios:**
- Os payloads de aulas já levavam `horaMarcacao` + `estado` calculados no cliente → reenvio fiel por construção
- 🔴 **Corrigido no servidor:** `handlePresencaRegisto` gravava Hora/Data com `new Date()` da **receção**, ignorando o `d.ts` que o cliente já enviava — um reenvio tardio registaria a hora errada. Agora usa `d.ts` quando presente (fallback para a hora de receção se ausente/ inválido). As pausas passaram também a enviar `ts`.

**Regra de desenho:** enfileirar **apenas** falhas de rede. `res.err` = rede/timeout; `ok:false` com `msg` = decisão do servidor (não reenfileirável).

### v3.6.5 (backup automático semanal)

**Novo — resiliência de dados.** Até aqui, uma eliminação acidental de linhas num Sheets só era recuperável pelo histórico de versões do Google (limitado no tempo). Agora ambos os Apps Script (`Code.gs` e `Code_Mestre.gs`) incluem:

- **`weeklyBackup()`** — copia o Sheets para a pasta **"Nexus Backups"** no Drive (criada automaticamente), com nome datado (`<nome> — Backup yyyy-MM-dd`). Mantém apenas as **8 cópias mais recentes** por sheet (~2 meses), enviando as antigas para o lixo. Regista a operação na folha de log respetiva.
- **`setupBackupTrigger()`** — agenda o backup para **todos os domingos ~03:00**. Idempotente (remove triggers antigos da mesma função antes de criar).

**Instalação (uma vez por Apps Script — Mestre e cada turma):** no editor, escolher `setupBackupTrigger` no dropdown → ▶ Executar → autorizar. A autorização pede novos scopes (**Drive**) — isto **não muda o URL** da implementação; o fluxo "Gerir implementações → Nova versão" mantém-se igual.

**Âmbito:** cada script faz backup apenas do seu próprio Sheets (mínimo de permissões; sem dependências entre projetos).

### v3.6.4 (funcionalidade "Importar do Mestre" — ligada e corrigida)

**Contexto.** A auditoria v3.6.3 detetou que `aulasImportFromMestre()`, `presImportFromMestre()` e `fetchAlunosFromMestre()` existiam, estavam completas, tinham **backend a suportá-las** (`handleGetUsers` no Mestre, com filtro por turma) e estavam até **documentadas no Manual (§25)** — mas **nunca foram ligadas a nenhum botão**. Um esquecimento de implementação: tudo estava pronto menos a UI.

**Ao reimplementar, foram encontrados 2 bugs de schema no código original** (que teriam produzido registos inválidos se o botão tivesse existido):

1. **🔴 Campo de palavra-passe errado nas Aulas.** O código escrevia `pwd:` mas todo o resto do sistema lê `a.password` (6 usos). Os alunos importados ficariam **sem palavra-passe e incapazes de entrar** nas aulas.
2. **🔴 Campo `localId` em falta nas Presenças.** O `presAddAluno()` cria `{id, nome, codigo, localId}`, mas a importação omitia o `localId` (usado em 20 sítios) — os alunos importados ficariam sem local de estágio atribuível.
3. Prefixos de ID inconsistentes: usava `al_`/`pa_` em vez de `aal_`/`al_` (convenção do `aulasAddAluno`/`presAddAluno`).

**Implementação (Professor.html):**
- `fetchAlunosFromMestre()` reescrita sobre o helper canónico **`_mestrePost()`** em vez de `fetch` cru — herda token, `_requesterTipo:'prof'`, timeout de 25 s (AbortController) e tratamento de erros
- Filtra alunos **inativos** (`ativo !== false`) e o próprio professor (`tipo === 'aluno'`)
- Evita duplicados **dentro do próprio lote** (o original só comparava com a lista pré-existente)
- Respeita o limite de **20 alunos**, avisando quando é atingido
- *Fallbacks* seguros: sem código → usa o nº de aluno; sem `pwdAulas` → usa o próprio código. **Nenhum aluno importado fica sem credenciais.**
- Botão desativa-se durante o pedido e reativa-se em `finally`
- **Botões novos:** `📥 Importar do Mestre` no painel 👥 Alunos das **Aulas Práticas** e das **Presenças de Estágio**

**Documentação:** §25 do `Manual.html` reescrita com o comportamento exato (fallbacks, inativos, limite, requisito de login pelo index).

### v3.6.3 (auditoria final — limpeza de código morto + Guia do Aluno)

**Metodologia:** auditoria conduzida com parser AST (acorn), não regex — permitiu apanhar `async function` (que o scan por regex ignorava) e distinguir chamadas reais de referências dentro de strings.

**🔴 Bug latente eliminado:**
1. **`buildShareURL()` — referência a função inexistente.** O `generateShareLink()` (Professor e Aluno) chamava `buildShareURL()`, que **não está definida em lado nenhum**. Seria um `ReferenceError` em runtime. Nunca se manifestou porque o próprio `generateShareLink` era código morto (nenhum botão o chamava). Ambos removidos.

**🧹 Código morto removido (validado: zero handlers órfãos, 100% das chamadas resolvem via AST):**

| Ficheiro | Funções removidas | Linhas | Redução |
|---|---|---|---|
| `Professor.html` | 26 | ~413 | −3.9% |
| `Aluno.html` | 96 | ~1 549 | −15.6% |

- **Professor:** legado de QR/partilha (`generateAutoAvQR`, `generateShareLink`, `copyShareLink`, `openShareLink`, `nativeShare`, `shareWhatsApp` — substituídos por `generateCombinedQR`/`buildCombinedURL`), utilitários nunca ligados (`startInterval`, `stopInterval`, `stopAllIntervals`, `timeAgo`, `starsToScore`), config nunca ligada (`showSheetsSetup`, `setupConnect`, `recoverAdminPwd`, `startConfigAutoRefresh`, `syncTurmaToMestre`), e os resíduos das features v3.6.2 (`exportTemplate`/`importTemplate`, substituídas por `exportAutoAvTemplate`/`importAutoAvTemplate`).
- **Aluno:** sobretudo resíduos da derivação a partir do Professor — quando as secções admin foram retiradas da UI, as respetivas funções ficaram para trás (`publishConfig`, `novaTurma`, `mestreAddUser`, `mestreBulkAdd`, `savePwds`, `resetPwds`, `clearAllData`, `submitProfEval`, fotos/câmara, etc.). Removida também a **arquitetura de URL legacy** (`tryLoadFromURL`, `tryLoadAutoAvFromURL`, `tryLoadCombinedFromURL`, `decodePayload`, `b64url`), substituída em v3.x pelo carregamento de config a partir do servidor (`getConfig`).

**⚠️ Funcionalidade programada mas nunca ligada à UI (removida — ver §12):**
2. **`aulasImportFromMestre()` / `presImportFromMestre()`** — importariam a lista de alunos da turma diretamente do Sheets Mestre (via `fetchAlunosFromMestre()`). Estavam completas e funcionais, mas **nenhum botão as chamava**. Hoje o professor adiciona alunos com `aulasAddAluno()` / `presAddAluno()` (manual) ou `presImportSheets()`. Removidas na limpeza; ver §12 se se pretender reativar.

**📐 Correções documentais:**
3. Convenção `var`-only nos `.gs` corrigida (ver §10.1) — o `Code.gs` sempre exigiu runtime V8.
4. Footer semântico `<footer>` (em vez de `<div class="footer">`) nos 4 manuais.
5. `href="#"` vazio removido do `Manual.html`.

**📄 Novo: Guia do Aluno**
6. `Nexus_ESECCinfaesCTE_Guia_Aluno.html` (+ versão PDF A4, 3 páginas) — guia de utilização para distribuir aos alunos: passo-a-passo de entrada, descrição das 4 tarefas, resolução de problemas. Checklist interativa com progresso guardado, botão de copiar endereço, FAQ expansível. Imprime a preto-e-branco com o FAQ já aberto.

### v3.6.2 (auditoria final pós-deploy — 11 fixes/melhorias)

**Bugs corrigidos pós-deploy v3.6:**
1. **Rate limit contava sucessos** — após o fix v3.6 do `appendRow`, o `checkRateLimit` começou a contar todas as tentativas (incluindo bem-sucedidas), bloqueando o professor após 5 logins. Fix: só conta tentativas com `result.msg` que NÃO começa por "bem-vindo" ou "ok"
2. **`emergencyResetRateLimit()`** — função utilitária adicionada ao Mestre para desbloquear manualmente (correr no editor Apps Script)
3. **Modal "Senhas de Acesso" inútil** — mostrava `••••••` sem contexto. Agora: "✓ predefinida" (verde) ou "•••••• (personalizada)" + botão "↻ Repor" individual *(as senhas locais saíram na v3.10.0)*
4. **`resetPwds` mostrava hashes** — o diálogo de confirmação mostrava o hash em vez da senha predefinida. Fix: constantes em texto + mostrar o texto *(idem)*
5. **Menu Welcome do Professor com textos de aluno** — "Avalia as apresentações dos teus colegas" / "Marca a tua entrada e saída" exibidos ao professor. Redesign completo com mode-aware rendering, novos botões "⚙️ Configurar Pares/Autoavaliação/Estágio/Aulas" e indicadores de estado
6. **Botão "Guardar Rascunho"** — confuso e isolado. Renomeado "Guardar Alterações" + legenda explicativa + toast "✅ Alterações guardadas localmente"
7. **Import JSON sobrescrevia UFCD original** — `importAutoAvJSON` mantinha o `id` do export → ao guardar substituía a UFCD original na lista. Fix: gera novo `id` ao importar

**Funcionalidades novas:**
8. **Descrição opcional por característica** — schema novo `caracteristicasDesc: ['','','','']` (array paralelo). Professor edita via botão `ℹ️` por característica (fica `📝` quando preenchido), aluno vê caixa azul-clara colapsável ao clicar no `ℹ️`. URL space-efficient: omite o campo `cd` se todas vazias. Retrocompatível 100%.
9. **Sistema de Templates** — `exportAutoAvTemplate()` e `importAutoAvTemplate()`. Template = apenas `{template:true, vetores:[...]}` sem disciplina/UFCD/ano. Importar template preserva campos identificativos e substitui só vetores. Aceita 3 formatos no decoder (template explícito, JSON top-level com vetores, backup JSON).
10. **Botão "🧰 Ferramentas"** — header do Professor e Aluno volta ao `index.html` mantendo sessão. Index pós-login agora simétrico: ambos os perfis vêem cards de Perfboard, Esquemas, ESP32 RFID e Manual (antes só o aluno via).
11. **Secção "🧹 Resolver Problemas"** no index — botão `cleanAllData()` limpa em 5 camadas: localStorage seletivo (`nexus_*`+`pap_*`), sessionStorage, cookies, service workers, Cache API. Hard reload com `?clean=timestamp`. Confirmação dupla, contadores por camada, tolerante a falhas individuais.

**Manual.html atualizado:**
- §5: documenta as senhas predefinidas do Professor e dos Alunos numa caixa info *(retiradas do Manual na v3.10.0)*
- §5: corrige "🔑 Senhas — 3 senhas independentes" → "Professor + Alunos (resultados)"
- §5: adiciona nota sobre botão "🧰 Ferramentas"
- §8 Autoavaliação: nova subsecção "📋 Descrições opcionais por característica"
- §8: nova subsecção "📂 Reutilizar critérios (Templates)" com tabela explicativa e fluxo passo-a-passo
- §29: 3 entradas novas (rate limit, ecrã em branco, dados antigos) + nota sobre 🧹 Limpar Dados Locais
- §29: corrige "Nova implementação" → "Nova versão" (criar nova implementação muda URL!)

**React tools (Perfboard v3.0 e Esquemas v1.2):**
- Title HTML inclui "· Nexus ESECCinfãesCTE"
- Google Fonts DM Sans no `<head>` (substituía Segoe UI no print CSS)
- `<meta name="nexus-version">` para identificação de versão
- Overlay discreto `#nexus-brand` no canto inferior direito (semi-transparente, escondido em print)
- Print CSS: `'DM Sans','Segoe UI',Arial,sans-serif` (fallback chain)

**Limpeza:**
- `Manual2.html` identificado como duplicado byte-a-byte de `Manual.html` (mesmo MD5) — recomendado eliminar do repositório

### v3.6 (auditoria completa — 13 correções críticas)
1. **Bug `tipo` overwrite cross-file** — postToSheet sobrescrevia `payload.tipo` (entrada/saida/pausa) com 'aluno'/'prof'. Coluna "Tipo" das presenças corrompida. Fix: cliente envia `_requesterTipo`, servidor faz role check em `_requesterTipo`, `payload.tipo` fica disponível para os handlers (Code.gs L114, Professor postToSheet, Aluno postToSheet)
2. **Rate limit do login quebrado** — `appendRow` do log no Mestre tinha ordem trocada vs HDR_LOG; `checkRateLimit` lia row[4] como "Ação" mas estava lá `result.msg`. Fix: reordenar appendRow para coincidir com HDR_LOG
3. **Lock timeout 12s → 30s** em ambos os Apps Script (Referência v3.5 só foi aplicada parcialmente)
4. **`handleListAutoAvSheets` duplicada** — segunda definição sobrepunha a primeira com schema errado. Eliminada a duplicada
5. **Resubmissão autoavaliação duplicava** — `handleAutoAvSubmit` fazia `appendRow` sempre. Fix: update in-place por chave Nome + Nº UFCD + Ano/Turma
6. **CSS utilitário órfão** — classes `.text-center`, `.mt-*`, `.confirm-overlay`, `.confirm-box` indevidamente coladas em 4 templates de impressão (Professor x3, Aluno x3). Removido
7. **Funções duplicadas no Aluno** — `showSheetsSetup` e `setupConnect` definidas 2 vezes. Eliminada a primeira (mais incompleta)
8. **AbortController 25s** — adicionado a `postToSheet` e `_mestrePost` em Professor e Aluno (v3.5 fix #4 finalmente aplicado)
9. **OLED chip — "SSH1106" → "SH1106"** — chip "SSH1106" não existe (typo histórico). Corrigido em ESP32_RFID.html (8 sítios) e na Referência
10. **`TERMINAL_ID` dead code** — definido no firmware mas nunca enviado no JSON. Removido
11. **Modos de Operação ambíguos** — adicionada secção em ESP32_RFID.html a distinguir `currentMode` (Entrada/Saída/Registo, botão BOOT) de `TERMINAL_MODE` (aula/estagio, compile-time)
12. **Flag por UFCD usa `Nome|sheetName`** — não `Nome|disciplina` (v3.5 fix #8 finalmente alinhado)
13. **`hashPwd` SHA-256 dead code** — função async definida mas nunca usada (apenas `hashPwdSync` djb2 é usada). Removida em Professor e Aluno
14. **Outras melhorias agrupadas**:
    - `doGet` do Mestre anuncia agora as 11 actions (faltavam 3 de turmas)
    - `handleGetUsers` do Mestre comparação de turma case-insensitive
    - `String()` cast em `d.pwd.startsWith` (defensivo)
    - `nAluno` incluído nos retornos de `handleGetPresencas` e `handleGetAulasRegistos`
    - `<div>` footer → `<footer>` semântico em Professor, Aluno, ESP32_RFID
    - `index.html`: `@media print`, labels com `for=`, mini `escHtml()`, removido `href="#"`
    - `submitAutoAv` do Aluno: `finally` para reativar botão
    - `catch` do Code.gs usa `msg:` (consistente, em vez de `error:`)
    - `SH_AUTOAV` órfã removida do Code.gs

**Script de migração one-shot** (`Nexus_ESECCinfaesCTE_Migracao_v36.gs`) fornecido para corrigir dados antigos onde a coluna "Tipo" foi gravada com "aluno"/"prof".

### v3.5 (8 bugs)
1. Lock timeout 12s → 30s (concorrência)
2. Resubmissão duplicava → update in-place (chave: Nome + UFCD + Ano)
3. Botão submeter não desativava → disabled + finally
4. "A enviar..." eternamente → AbortController 25s + toast
5. "Guardar Rascunho" confuso → removido
6. Import alterava disciplina original → export só vetores
7. Sem campo justificação → textarea opcional + coluna "Justificações"
8. Uma submissão bloqueava todas → flag por UFCD (Nome|sheetName)

### v3.4 (10 bugs)
1. unlockAdmin() recursão infinita → sessionStorage.setItem direto
2. _requesterTipo vs tipo → campo separado
3. Template literal escapado no QR → removido `\$`
4. tomaconhecimento não em ALUNO_ACTIONS → adicionado
5. ufcd não no appendRow → adicionado
6. SH_TURMAS not defined → constante adicionada
7. const em vez de var no Mestre → convertido
8. getURL() não lia session URL → verifica nexus_session_sheets_url
9. Mestre não enviava token à turma → adicionado token: API_TOKEN
10. Sessão aula não publicada → auto-publish ao toggle

### Ferramentas — Perfboard v4.2 (01.01.2027)

Auditoria pedida pelo docente («na impressão, sai no estilo da escola?») e correção por fases. Relatórios no projeto do Claude: `NEXUS_perfboard_auditoria_v4.1_2027-01-01.md` e `NEXUS_perfboard_fase4_v4.2_2027-01-01.md`.

- **Folha impressa:** refeita com timbre, rodapé e número em todas as páginas, ligações numeradas, coluna «Feito», legenda, identificação, placas largas em partes e impressão pelo menu do navegador.
- **Avisos de montagem**, condensador com polaridade, 13 componentes novos, suportes, código de cores, cinco exemplos e cópia de todos os projetos (fecha o PB-M14).
- O formato dos ficheiros continua a ser o 4. A v4.1 abre um projeto da v4.2 sem os campos novos.

**Verificação:** 46 testes novos (folha, avisos e biblioteca), 57 verificações do manual e do guia no programa e as baterias anteriores repetidas sobre a v4.2. Ensaiada também no Firefox 162. Por ensaiar: impressão em papel, montagem numa placa real e um tablet verdadeiro.

### Ferramentas — Perfboard v4.1 (01.01.2027)

Ferramenta «Terminais», pedida pelo docente: blocos de terminais de parafuso de 5 mm e de 2,54 mm. Relatório no projeto do Claude: `NEXUS_perfboard_v4.1_terminais_2027-01-01.md`.

- O formato dos ficheiros continua a ser o 4, com um tipo de componente novo (`terminal`). A v4.0 avisa que não o conhece e abre o resto.
- Os números e as letras da placa que o bloco tapa escrevem-se por cima dele, na frente, no verso e na folha.
- Corrigido na folha impressa: com as tabelas a encher a página, o rodapé passava sozinho para a seguinte. Agora leva a última tabela com ele.

**Verificação:** 24 testes da v4.1, e as baterias da v4.0 repetidas sobre a v4.1. Sete projetos sem blocos dão o mesmo desenho e o mesmo conteúdo nas folhas das duas versões.

### Ferramentas — Perfboard v4.0 (01.01.2027)

Auditoria da v3.0 em 12.12.2026, com 27 achados; v3.1 com as correções, v4.0 com o novo visual e as melhorias. Relatórios no projeto do Claude: `NEXUS_perfboard_auditoria_v3.0_2026-12-12.md` e fases 2 a 5.

- **Segurança:** o texto de um ficheiro de projeto podia correr como código na janela de impressão. Passa a ser validado ao abrir e escapado na folha.
- **Perda de trabalho:** «Guardado!» mesmo quando a gravação falhava, cópia automática que não corria enquanto se trabalhava, desenhos apagados sem perguntar e ecrã em branco com um ficheiro mal formado.
- **Medidas:** as placas tinham mais furos do que as do kit, os integrados, o Nano e o ESP32 tinham as filas de pinos coladas, e a breadboard não correspondia a uma verdadeira.
- **Sem rede:** React, letras e imagens embebidos (M9).
- **Ecrã e toque:** interface com a identidade da escola, contraste AA, tablet e telemóvel.

**Verificação:** 57 testes de regressão (falham todos na v3.0), 74 do que já funcionava e de projetos da v3.0 e da v3.1, 12 de projetos antigos comparados forma a forma, 41 de visual e acessibilidade, 44 das funções novas, 11 do acerto final (placas, ecrã tátil e sinais), 12 no motor WebKit e 50 do que o manual e o guia afirmam.

### Ferramentas — Perfboard até à v3.0 (30+ bugs corrigidos)
Keyboard handler, drag holes cleanup, coord() >26 linhas, breadboard min 6, BOM custom, header bounds, IC pinos impressão, touchEnd changedTouches, URL.revokeObjectURL, modal top-level, save/export v3 format, dual view scale, rail vertical, confirmação limpar/mudar placa, nets O(1)

### Ferramentas — Esquemas v2.1 (01.01.2027)

Auditoria da v2.0.1 em 01.01.2027, com 28 achados (1 alto, 12 médios e 15 baixos; nenhum de segurança). Relatórios no projeto do Claude: `NEXUS_esquemas_auditoria_v2.0.1_2027-01-01.md` e fases 2 a 6 da v2.1.

- **Folha impressa (IM-1 a IM-10):** banners, aluno, n.º, turma e número da folha em todas as páginas; projeto pequeno em 2 folhas; escolha da vista, da orientação, do papel (A4 ou A3) e do preto e branco; componentes repetidos numerados.
- **Desenho (DU-1 a DU-5):** cabos mais afastados dos pinos de outros componentes; «Virar»; o nome escrito em «Próximo cabo» já não passa para os cabos seguintes; etiquetas que não se tapam; GND a preto.
- **Verificação elétrica (VE-1 a VE-5):** as regras passam a olhar para os pinos ligados, e os avisos iguais juntam-se no painel. Inclui a polaridade do LED e do eletrolítico e os 24 V de um PLC.
- **Biblioteca (BI-1 a BI-5):** componentes discretos, botões, buzzer passivo, MT3608, 18650 e blocos de terminais; nomes SPI nas placas; «Buzzer ativo» com o pino SIG; OLED SH1106 com a ordem GND, VCC, SCL, SDA; pinos que se reordenam no editor.

**Verificação:** 77 testes de regressão, 36 das funções da v2.0, 28 da folha impressa, 12 do desenho, 15 das regras elétricas, 53 circuitos de polaridade, 24 V e nomes, 15 da biblioteca, 22 de compatibilidade com projetos antigos e 21 que seguem o manual no programa; 20 no Firefox e 16 no motor WebKit; sem violações no axe-core. Um projeto guardado na v2.1 abre na v2.0.1.

**Limites:** os avisos não cobrem um motor ligado diretamente a um pino, dois módulos no mesmo pino, um díodo ao contrário nem sinais de 5 V num módulo de 3,3 V. Por ensaiar: impressora, tablet verdadeiro e a ordem dos pinos com o material da escola.

### Ferramentas — Esquemas v2.0.1 (01.01.2027)

Os nomes dos cabos podiam tapar pinos. `dispoeFios` procura agora um sítio livre em mais pontos de cada cabo, com o nome ao centro ou encostado a um lado, e pesa mais a sobreposição com os pinos. A procura nos pontos habituais não mudou: só quando nenhum está livre é que se experimentam outros. Verificação: 673 esquemas gerados (5550 nomes), de 125 nomes sobre pinos para 3, e repetição dos ensaios da v2.0.

### Ferramentas — Esquemas v2.0 (01.01.2027)

Auditoria da v1.2 em 12.12.2026, com 30 achados; v1.3 (interna) com as correções, v2.0 com o novo visual e as melhorias. Relatórios no projeto do Claude: `NEXUS_esquemas_auditoria_v1.2_2026-12-12.md` e fases 2 a 4.

- **Segurança (ES-A1):** os nomes e as cores de um ficheiro de projeto podiam correr como código na janela de impressão. Passam a ser validados ao abrir e escapados na folha.
- **Ligações trocadas (ES-A2):** remover um pino deixava os cabos dos pinos seguintes a apontar para outro. Agora apaga os cabos desse pino, com aviso, e mantém os restantes.
- **Perda de trabalho (ES-A3 a ES-A7):** «Guardado!» mesmo quando a gravação falhava, cópia automática só com o trabalho parado, componentes pessoais apagados ao abrir um projeto, arrasto que não se anulava e ecrã em branco com um ficheiro incompleto.
- **Cabos tapados:** um cabo podia passar por trás de um componente e parecer ligado a outro pino. Passam a contornar os blocos.
- **Sem rede (ES-M11):** sem o CDN do React, a ferramenta não arrancava. O React, as letras e os banners passam para dentro do ficheiro.
- **Ecrã e toque:** interface com a identidade da escola, contraste AA, tablet e telemóvel.

**Verificação:** 77 testes de regressão (72 com defeito na v1.2, 0 na v2.0), 36 das funções novas, 22 de compatibilidade com as versões anteriores, nos dois sentidos, 17 que seguem o manual passo a passo no programa e 16 no motor WebKit; contraste, nomes e alvos em 57 ecrãs, sem violações no axe-core. Por ensaiar: Firefox, tablet verdadeiro, impressora e a ordem dos pinos dos 13 módulos novos.

### Ferramentas — Esquemas até à v1.2 (8 bugs corrigidos)
Drag undo só se moveu, touch+pinch zoom, pan não desseleciona, viewBox ResizeObserver, bloqueia fios duplicados, pinsR vazio, rename getScreenCTM, grid adaptativo

---

## 12. Pendentes / Futuro

### Ferramentas — Alta prioridade
1. Vista pinagem frontal/traseira em componentes do Esquemas
2. Exportar Esquema → Perfboard (bridge entre ferramentas)

### Ferramentas — Média prioridade
3. Arrastar as pontas de um fio para o alongar ou encurtar (Perfboard, PB-M11)
4. Seleção múltipla (Perfboard, PB-M12)

### Plataforma

Os pendentes da plataforma estão no relatório `NEXUS_auditoria_v3.7.0_2026-11-21.md` (§7 e §9). O lote 1 foi aplicado na v3.7.1, o lote 2 na v3.8.0, o lote 3 na v3.8.1 e o lote 4 na v3.10.0 (B2, B3, B7 parcial, B8, B9, B10, M5 e M8); faltam:

- **B7 (resto)** — reavaliar a limpeza das funções de administração que sobram no Aluno (inalcançáveis desde a v3.10.0).

**Nota de manutenção — rebuild do Aluno:**
O `Aluno.html` é derivado do `Professor.html` com as secções admin removidas. Esse processo deixava para trás as funções órfãs (~1 500 linhas em v3.6.2). Se voltar a fazer-se um rebuild a partir do Professor, **correr novamente a limpeza AST** para não reintroduzir o código morto.

### Fora de scope (decisão consciente)
- **Coluna "Justificações" na folha da autoavaliação** — foi codificada na conversa da v3.5 (fix #7), mas essa alteração não chegou às versões seguintes (B2: antes dizia-se aqui que «nunca foi codificada»). Decidido em v3.6 manter fora de scope (implicaria mudanças em Code.gs + Professor + Aluno UI); se um dia for necessária, implementa-se de novo, incrementalmente.
- **Limpeza profunda do Aluno.html** — funções e markup admin existem mas estão atrás de placeholders vazios e das portas de acesso (sempre fechadas no Aluno desde a v3.10.0). Removê-los implicaria desviar o Aluno do Professor (mais difícil de manter sincronizado). v3.6 mantém o clone fiel.

---

# PARTE V — DEPLOY

## 13. Checklist de Deploy

### Sheets Mestre
1. ☐ Sheets criado com folha "Utilizadores" (12 colunas)
2. ☐ Professor adicionado (tipo=prof, password texto claro)
3. ☐ Code_Mestre.gs instalado (1169 linhas, var)
4. ☐ `configurarSeguranca()` executado; chave do terminal e segredos das turmas guardados (sem publicar)
4a. ☐ `arquivarRegistosAgora` executado uma vez; `setupBackupTrigger` se o backup semanal não estiver agendado
5. ☐ Implementado como App da Web (Eu, Qualquer pessoa)
6. ☐ URL no `HARDCODED_MESTRE_URL` do index.html

### Sheets Turma (por turma)
1. ☐ Sheets criado
2. ☐ Code.gs instalado (1896 linhas)
3. ☐ Implementado como App da Web; turma na folha «Turmas» do Mestre com o URL `…/exec`
4. ☐ Propriedade `NEXUS_SEGREDO` com o valor de `mostrarSegredosTurmas()`
4a. ☐ `arquivarRegistosAgora` executado uma vez; `setupBackupTrigger` se o backup semanal não estiver agendado
4b. ☐ `configurarAssinaturas()` executado uma vez (v3.10.0: autoriza o Drive e cria a pasta privada das assinaturas)
5. ☐ URL registado + 📡 sincronizado com Mestre

### Terminal RFID
1. ☐ Firmware v1.1 com `TERMINAL_KEY` = `NEXUS_CHAVE_TERMINAL`

### GitHub Pages
1. ☐ Repositório público com todos os ficheiros e a pasta `assets/identidade`
2. ☐ Settings → Pages → main / root
3. ☐ Testar login aluno + professor

### Apps Script — Atualizar
⚠️ **Gerir implementações → ✏️ → Nova versão → Implementar** (nunca criar nova implementação — muda o URL)

## 14. URLs de Produção

| Recurso | URL |
|---|---|
| GitHub Pages | `https://cte-secundariacinfaes.github.io/NEXUS_ESECCinfaesCTE/` |
| Sheets Mestre | `https://script.google.com/macros/s/AKfycbyKY7oHWdkkkmrPElA9zXQRjF9NRGETWZioDt_pV0WkYi0jfjf2fva4Ta0fwEz26Nx4/exec` |

---

*Documento de referência v3.10.1 — novembro 2026*
