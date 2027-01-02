# 🏫 Nexus ESECCinfãesCTE

**Sistema de avaliação, presenças e ferramentas técnicas** para o Curso Profissional de Eletrónica, Automação e Computadores (EAC) da ES/3 Prof. Dr. Flávio F. Pinto Resende.

Desenvolvido por **Avelino A. Colaço** — Diretor de Curso EAC.

---

## Visão Geral

O Nexus é uma plataforma web que funciona inteiramente no browser — sem instalação, sem servidor, sem base de dados. Os dados são armazenados no Google Sheets via Apps Script. O acesso é feito via login centralizado no `index.html`, que autentica contra um Sheets Mestre e redireciona automaticamente para a área do Professor ou do Aluno.

```
index.html (login)
  │
  ├→ Sheets Mestre (Code_Mestre.gs) — utilizadores, turmas, autenticação
  │
  ├→ Professor.html → 📡 Publicar → Sheets Turma (Code.gs)
  ├→ Aluno.html → auto-config → Sheets Turma
  └→ ESP32 RFID → Mestre → Sheets Turma

Ferramentas (100% offline):
  ├→ Perfboard Designer
  ├→ Esquemas de Ligação
  └→ Manuais dedicados
```

---

## Funcionalidades

### 🔑 Login Centralizado
- Autenticação contra o Sheets Mestre, que emite **sessões assinadas** (v3.8.0): aluno até às 23:59 do próprio dia; professor 12 h, ou 7 dias com «Manter sessão iniciada neste dispositivo»
- URL da turma resolvido automaticamente (folha "Turmas")
- **🔑 Mudar palavra-passe** no `index.html` (voluntário; aviso quando a palavra-passe é igual ao nº)
- **🚪 Sair** no Professor e no Aluno (computadores partilhados); abrir uma página sem sessão leva ao login e regressa depois
- Gestão de utilizadores pelo professor (adicionar, lote, toggle, alterar senha)
- Recuperação de senha para alunos e professores

### 🔒 Segurança (v3.8.0 a v3.10.0)
- **Sessões assinadas** (HMAC-SHA-256) emitidas pelo Mestre; cada turma verifica-as com o seu próprio segredo (`NEXUS_SEGREDO`, derivado do segredo-mestre e do ID de implementação) — uma sessão de uma turma não serve noutra
- **Permissões pela sessão**, não pelo que a página declara: alunos só usam as ações seguras; o professor, todas; o terminal RFID, só as de presença
- **Identidade carimbada no servidor:** o nº e o nome gravados nas presenças, aulas, autoavaliações e tomadas de conhecimento vêm da sessão
- **Configuração filtrada** para cada aluno (só a sua entrada, sem códigos nem registos dos colegas) e sem palavras-passe das aulas
- **Palavras-passe** guardadas como `s1$…` (sal + HMAC-SHA-256 com chave secreta do Mestre); conversão automática das antigas no login
- **Terminal RFID** com chave própria (`TERMINAL_KEY` = `NEXUS_CHAVE_TERMINAL`)
- Limite de tentativas no login e na mudança de palavra-passe (5 / 15 min); Sheets privado (Partilhar → Restrito)
- Registos sem palavras-passe, sessões, chaves nem token; proteção contra fórmulas e XSS (v3.7.1)
- O token `nexus_eac_2026_token` continua a ser enviado, por compatibilidade, mas **não é secreto** (está no código público) e já não dá permissões; os pedidos com o token errado ficam no registo (ação `token-invalido`, até 20 por 10 minutos — v3.10.0)
- **Sem senhas locais** (v3.10.0): as áreas de gestão do Professor abrem só com a sessão de professor; no modo aluno (QR) e no Aluno ficam fechadas
- **Presenças de estágio validadas no servidor** (v3.10.0): o «No Estágio?» gravado é calculado pelo Apps Script a partir do local publicado; o valor da página fica à parte

### 🗳️ Avaliação de Pares
- Grupos com membros, critérios dinâmicos (1–5★ → 0–20 valores)
- Avaliação individual por membro do grupo
- Comentários anónimos, ranking automático
- Sorteio de ordem de apresentação

### 📋 Tomada de Conhecimento
- Estado por UFCD: inativa / conhecimento / autoavaliação / ambas
- Links Google Drive para planificações e documentos por UFCD
- Critérios de avaliação expansíveis
- Assinatura digital táctil (dedo no telemóvel, rato no PC)
- Registo no Sheets com timestamp; a imagem da assinatura (PNG) fica numa pasta privada do Drive, com a ligação na folha (v3.10.0)
- Nova assinatura do mesmo aluno para a mesma UFCD e ano letivo atualiza a linha (a imagem anterior vai para o lixo do Drive)

### ✍️ Autoavaliação Multi-UFCD
- Campo Nº UFCD separado — tab nomeado `AA_UFCD{nº}`
- Vetores configuráveis com pesos e características
- Justificação opcional por característica
- Resubmissão atualiza linha existente (não duplica)
- Flag de submissão por UFCD (independente)
- Export/import de critérios em JSON (só vetores, sem ID)
- Timeout 25s com feedback claro
- **🖨️ Documento para assinar** (v3.11.0): registo A4 no formato dos documentos da escola, uma página por UFCD ou resumo da turma, com a rubrica de cada aluno e a assinatura do professor

### 📍 Presenças de Estágio (GPS)
- O aluno é identificado pela conta (nº de aluno ou «Código Estágio» do Mestre) — sem códigos para distribuir
- Locais com coordenadas GPS e raio configurável
- Verificação automática de posição (Haversine) na página e, desde a v3.10.0, confirmada no servidor (o «No Estágio?» gravado é o do servidor; o da página fica na coluna «No Estágio? (página)»)
- Pontualidade automática com tolerâncias
- Pausas com cronómetro, feedback diário
- Relatórios por aluno com impressão e CSV

### 📝 Aulas Práticas
- O aluno é identificado pela conta (nº de aluno ou «Código Aulas» do Mestre) — sem códigos nem palavras-passe das aulas
- Sessões com disciplina, módulo, sumário, horário e tolerâncias
- QR code por sessão ativa (projetável na sala)
- Painel da sessão ativa com **🔄 Importar do Sheets**: presenças marcadas nos telemóveis e no terminal; atualiza-se sozinho de 30 em 30 s (v3.8.1)
- Terminal ESP32 RFID para marcação por cartão (sessão de hoje e tolerâncias da sessão; um segundo toque não duplica)

### 📅 Horário Semanal
- Definir horário flexível (qualquer hora/duração)
- Gerar sessões automáticas para a semana
- Exportar/importar como `.horario.json`

### 🏫 Gestão de Turmas
- Múltiplas turmas com localStorage isolado
- Folha "Turmas" no Sheets Mestre (URL por turma)
- Sincronização via botão 📡
- Importar/exportar backups por turma

### 📡 Terminal ESP32 RFID
- ESP32 + RC522 + OLED + Buzzer + LEDs (~12€)
- Firmware v1.1: chave do terminal (`TERMINAL_KEY`), nomes com acentos no ecrã
- Modo "aula" (sessão aberta, pontualidade) e "estagio" (direto)
- Guia completo de montagem e firmware

### ⊞ Perfboard Designer
- Planear montagens, furo a furo, em placas perfuradas e em breadboards de 400 e 830 pontos
- 15 ferramentas e 36 componentes com as medidas reais e os pinos identificados (integrados, Arduino, ESP32, módulos, transístores…), blocos de terminais de 5 mm e de 2,54 mm, além de placas e componentes à medida
- Referências automáticas (R1, U1…), vista do verso espelhada, redes, alertas e avisos de montagem
- Folha A4 institucional com o desenho de ligações numeradas, a tabela de ligações e a lista de material, com a coluna «Feito» e a identificação do aluno; verso e tamanho real opcionais
- Cinco projetos de exemplo; todos os projetos num só ficheiro
- Computador, tablet e telemóvel; funciona sem Internet

### 🔌 Esquemas de Ligação
- Ligações entre placas e módulos, pino a pino, em cabos ou em etiquetas; os componentes podem virar-se
- Biblioteca com 10 placas e 52 componentes e módulos, com procura por nome, pino ou palavra relacionada, e criador de componentes
- Nome e cor automáticos em cada cabo; secção (AWG), cor real, comprimento, tensão e corrente editáveis
- Verificação das ligações (curto-circuito, tensões, barramentos, pinos reservados), avisos de corrente e de queda de tensão, e recomendações de montagem
- Folha da escola em A4 ou A3, a cores ou a preto e branco: desenho, tabela de ligações, lista de material, avisos e identificação do aluno
- Exportação em HTML, SVG e PNG; cópia automática e recuperação do trabalho
- Computador, tablet e telemóvel; 100% offline

---

## Ficheiros

| Ficheiro | Descrição | Tamanho |
|---|---|---|
| `index.html` | Gateway de login + painel ferramentas | 127K |
| `Nexus_ESECCinfaesCTE_Professor.html` | Área do professor completa | 562K |
| `Nexus_ESECCinfaesCTE_Aluno.html` | Área dos alunos completa | 461K |
| `Nexus_ESECCinfaesCTE_Code.gs` | Apps Script turma (25 ações) | 93K |
| `Nexus_ESECCinfaesCTE_Code_Mestre.gs` | Apps Script mestre (12 ações) | 57K |
| `Nexus_ESECCinfaesCTE_Perfboard.html` | Perfboard Designer v4.2 (React, letras e identidade embebidos) | 683K |
| `Nexus_ESECCinfaesCTE_Esquemas.html` | Esquemas de Ligação v2.1 (React, letras e banners embebidos) | 638K |
| `Nexus_ESECCinfaesCTE_ESP32_RFID.html` | Guia terminal RFID + firmware v1.1 | 129K |
| `Nexus_ESECCinfaesCTE_Manual.html` | Manual principal (30 secções) | 144K |
| `Nexus_ESECCinfaesCTE_Manual_Perfboard.html` | Manual Perfboard (14 secções, com figuras) | 1090K |
| `Nexus_ESECCinfaesCTE_Manual_Esquemas.html` | Manual Esquemas v2.1 (16 secções, com figuras) | 866K |
| `Nexus_ESECCinfaesCTE_Guia_Perfboard.html` | Guia de montagem em placas perfuradas (12 secções) | 219K |
| `Nexus_ESECCinfaesCTE_Guia_Aluno.html` / `.pdf` | Guia do Aluno (ecrã e A4) | 100K / 202K |
| `assets/identidade/` | Manifesto, ícones do ecrã principal e fotografia do destaque do index (opcionais) | 0,64 MB |
| `perfboard-designer.jsx` | Fonte do Perfboard Designer v4.2 (JSX) | 342K |
| `schematic-designer.jsx` | Fonte dos Esquemas de Ligação v2.1 (JSX) | 324K |
| `compila_ferramenta.py` | Gera o HTML de uma ferramenta a partir da fonte `.jsx` (TypeScript ou Babel) | 6K |
| `embute_react.py` + `react-18.2.0/` | Embute o React 18.2.0 no HTML de uma ferramenta | 5K + 140K |
| `embute_identidade.py` + `identidade-ferramentas/` | Embute as letras, o logótipo e os banners no HTML de uma ferramenta | 6K + 133K |
| `README.md` | Este ficheiro | — |

---

## Instalação

### 1. GitHub Pages

1. Cria um repositório **público** no GitHub
2. Faz upload de todos os ficheiros HTML + README
3. **Settings → Pages → main / root → Save**
4. URL: `https://teuuser.github.io/nome-repo/`

### 2. Sheets Mestre

1. Cria um Google Sheets ("Nexus Mestre")
2. Cria folha "Utilizadores" com 12 colunas: Tipo, ID, Nome, Password, Turma, Sheets URL, Código Estágio, Código Aulas, Pwd Aulas, Ativo, UID RFID, Criado Em
3. Adiciona o professor (tipo=prof, password em texto claro — converte automaticamente)
4. **Extensões → Apps Script** → cola `Code_Mestre.gs` → **Guardar** → no menu das funções, **`configurarSeguranca`** → ▶ Executar → autorizar
5. No **Registo de execução**, guarda (sem publicar) a **chave do terminal** e o **`NEXUS_SEGREDO`** de cada turma da folha «Turmas»
6. **Implementar** (App da Web, Eu, Qualquer pessoa) → copia o URL → edita `HARDCODED_MESTRE_URL` no `index.html`

### 3. Sheets Turma (por turma)

1. Cria um Google Sheets ("Nexus 2ºB EAC")
2. **Extensões → Apps Script** → cola `Code.gs` → **Implementar** → copia o URL
3. No Sheets Mestre, acrescenta a turma à folha **«Turmas»** com esse URL; no Mestre, corre **`mostrarSegredosTurmas`**
4. No Apps Script da turma: **⚙️ Configurações do projeto → Propriedades do script** → `NEXUS_SEGREDO` = o segredo indicado para esta turma
5. No Professor → ⚙️ Configuração Avançada → cola URL → Guardar; clica **📡** na turma para sincronizar com o Mestre

### 4. Adicionar alunos

No Professor → ⚙️ Gerir → 👥 Utilizadores → 📋 Adicionar em Lote:
```
nº ; nome
nº ; nome
```
Password = nº do aluno. O aluno vê um aviso para a mudar (🔑 Mudar palavra-passe, no `index.html`), mas não é obrigado.

Nas listas de **Aulas** e **Presenças**, o código de cada aluno é o **nº de aluno** (ou o «Código Aulas»/«Código Estágio» do Mestre): usa **📥 Importar do Mestre** para preencher.

### 5. Distribuir aos alunos

Partilha o **link do index.html**. Os alunos fazem login com nº + password — tudo auto-configurado.

### 6. Terminal ESP32 RFID (opcional)

Ver guia completo em `Nexus_ESECCinfaesCTE_ESP32_RFID.html`. O firmware v1.1 precisa da **chave do terminal** (`TERMINAL_KEY`), mostrada por `configurarSeguranca()`.

---

## Arquitetura

```
┌─────────────┐                      ┌──────────────────┐
│  index.html  │ ── login ─────────→ │  Code_Mestre.gs  │
│  (gateway)   │ ←── session ─────── │  (Sheets Mestre) │
└──────┬───────┘                      └────────┬─────────┘
       │ redirect                              │ resolve URL
       ▼                                       ▼
┌─────────────┐     POST (JSON)      ┌──────────────────┐
│  Professor   │ ──────────────────→  │  Code.gs         │
│  .html       │ ←────────────────── │  (Sheets Turma)  │
└─────────────┘     JSON response     └────────┬─────────┘
                                               │
┌─────────────┐     POST (JSON)                │ read/write
│  Aluno       │ ──────────────────→           │
│  .html       │ ←──────────────────  ┌────────▼─────────┐
└─────────────┘     JSON response     │  Google Sheets    │
                                      │  (13+ folhas)     │
┌─────────────┐                       └──────────────────┘
│  ESP32 RFID  │ ── POST → Mestre → Code.gs turma
└─────────────┘

┌─────────────┐
│  Perfboard   │  (100% offline — localStorage)
│  Esquemas    │
└─────────────┘
```

### Folhas do Sheets Mestre

| Folha | Conteúdo |
|---|---|
| Utilizadores | 12 colunas: tipo, id, nome, password, turma, sheetsUrl, códigos, ativo, RFID |
| Turmas | Turma → SheetsURL → Ano Letivo |
| Log Acessos | Timestamp, ação, resultado (sem palavras-passe, sessões nem chaves); guarda 60 dias, o resto vai para o arquivo anual (v3.8.1) |

### Folhas do Sheets Turma

| Folha | Criada por | Conteúdo |
|---|---|---|
| Configuração | Professor (📡 Publicar) | JSON da configuração, em blocos a partir de A4 (B4 = n.º de blocos, v3.8.1) |
| Votos | Alunos | Avaliações de pares |
| Votos Individuais | Alunos | Avaliação por membro |
| Avaliação Professor | Professor | Notas do professor |
| Resumo Pares / Professor | Professor | Rankings |
| Sorteio | Professor | Ordem de apresentação |
| AA_UFCD{nº} | Alunos | Autoavaliação por UFCD |
| Tomada Conhecimento | Alunos | Tomadas de conhecimento, com a ligação da imagem da assinatura (Drive, pasta privada — v3.10.0) |
| Presenças Estágio | Alunos | Entrada/saída com GPS; «No Estágio?» decidido pelo servidor (v3.10.0) |
| Presenças Aulas | Alunos | Presença com pontualidade |
| Feedback Estágio | Alunos | Descrição e avaliação diária |
| Registo | Sistema | Log interno; guarda 60 dias, o resto vai para «<Sheets> — Arquivo de registos <ano>» na pasta «Nexus Backups» (v3.8.1) |

---

## Acesso e palavras-passe

| Entrada | Quem | Acede a |
|---|---|---|
| **Login (index)** | Aluno: nº + palavra-passe · Professor: id + palavra-passe | Autenticação central (sessão assinada pelo Mestre) |
| **Sessão de professor** | Só o professor | ⚙️ Gerir, 🎲 Sorteio, 📋 Avaliação, 📊 Resultados e as áreas do professor (sem senhas locais desde a v3.10.0) |
| **Sessão de aluno** | Alunos | As suas tarefas (autoavaliação, pares, presenças, aulas, tomada de conhecimento) |

- Passwords guardadas como `s1$…` (sal + HMAC-SHA-256 com a `NEXUS_PIMENTA_PWD` do Mestre); as antigas (`h_…` djb2 ou texto claro escrito à mão) são convertidas no login seguinte
- Cada utilizador pode mudar a sua no `index.html` (🔑 Mudar palavra-passe: mínimo 6 caracteres, diferente do nº e da atual)
- Professor pode alterar senha de aluno via 🔑 na tabela de utilizadores
- «Esqueci a palavra-passe» disponível no login (index)

---

## Atualizar o sistema

### Ficheiros HTML
Upload no repositório GitHub → commit → esperar 1–2 min.

### Apps Script
**Gerir implementações → ✏️ → Nova versão → Implementar** (não criar nova implementação — muda o URL).

### Atualização v3.5 → v3.6 (migração de dados)
Após reimplementar `Code.gs` e atualizar `Professor.html` + `Aluno.html`, há uma migração one-shot para corrigir registos de presença antigos onde a coluna "Tipo" ficou gravada com `"aluno"`/`"prof"` em vez de `entrada`/`saida`/`pausa_inicio`/`pausa_fim`:

1. Abre o Sheets da turma → **Extensões → Apps Script**
2. Cria um ficheiro novo (File → +) chamado `Migracao_v36.gs`
3. Cola o conteúdo de `Nexus_ESECCinfaesCTE_Migracao_v36.gs`
4. **Faz backup do Sheets** (Ficheiro → Fazer uma cópia)
5. Executa `contarPresencasCorrompidas` para ver quantas linhas precisam de fix
6. Executa `migrarTipoPresencas` **UMA VEZ**
7. Apaga o ficheiro `Migracao_v36.gs` para evitar correr novamente

⚠️ **Importante:** os ficheiros `Code.gs`, `Professor.html` e `Aluno.html` da v3.6 devem ser implementados em conjunto — os contratos cruzados usam `_requesterTipo` (cliente envia, servidor lê). Implementar só um lado quebra a autenticação dos alunos.

### Atualização v3.6 → v3.6.2 (pós-deploy fixes + features)

Esta versão **não precisa de migração de dados** (apenas correções, melhorias UX e features adicionais). Substitui os ficheiros conforme listado abaixo e está pronto.

**Ficheiros a substituir no GitHub:**
- `index.html` — secção "🧹 Resolver Problemas" + cards simétricos (Perfboard/Esquemas para todos)
- `Nexus_ESECCinfaesCTE_Professor.html` — welcome redesign + senhas modal + templates + descrições + Ferramentas
- `Nexus_ESECCinfaesCTE_Aluno.html` — templates + descrições + Ferramentas
- `Nexus_ESECCinfaesCTE_Code_Mestre.gs` — rate limit corrigido + `emergencyResetRateLimit()`
- `Nexus_ESECCinfaesCTE_Perfboard.html` — branding DM Sans + meta versão (v3.0)
- `Nexus_ESECCinfaesCTE_Esquemas.html` — branding DM Sans + meta versão (v1.2)
- `Nexus_ESECCinfaesCTE_Manual.html` — pwds documentadas + templates doc + 🧹 Limpar Dados
- `Nexus_ESECCinfaesCTE_Manual_Perfboard.html` — versão atualizada v3.0

**Limpeza recomendada:**
- 🗑️ Eliminar `Nexus_ESECCinfaesCTE_Manual2.html` — é um duplicado byte-a-byte do Manual.html (53KB redundantes)
- Comando GitHub: ir ao ficheiro → 🗑️ ícone de lixo → commit

**Se algum utilizador (aluno/professor) reportar problemas após o deploy** (ecrã em branco, dados antigos, login que não funciona), instrui-o a:
1. Abrir `index.html`
2. Expandir **🧹 Resolver Problemas**
3. Clicar **🧹 Limpar Dados Locais e Cache**
4. Fazer login novamente

### Atualização v3.6.2 → v3.6.4 (limpeza + Guia do Aluno + Importar do Mestre)

Sem migração de dados e sem alterações a Apps Script. Substituir no GitHub:

- `Nexus_ESECCinfaesCTE_Professor.html` — 26 funções mortas removidas (−3.9%)
- `Nexus_ESECCinfaesCTE_Aluno.html` — 96 funções mortas removidas (−15.6%)
- Os 4 manuais — `<footer>` semântico
- **Novo:** `Nexus_ESECCinfaesCTE_Guia_Aluno.html` — guia de utilização para os alunos

Auditoria feita com parser AST: **zero handlers órfãos**, **100% das chamadas resolvem**. Eliminado um `ReferenceError` latente (`buildShareURL()`, função inexistente chamada por código morto).

**Nova funcionalidade — 📥 Importar do Mestre.** Nos painéis 👥 Alunos das **Aulas Práticas** e das **Presenças de Estágio**, um botão puxa a lista de alunos da turma diretamente do Sheets Mestre. O código existia e o Manual já a documentava, mas o botão nunca tinha sido criado. Ao ligá-la, foram corrigidos 2 bugs de schema (campo `password` e campo `localId`) que teriam gerado alunos sem credenciais.

### Atualização v3.7.0 → v3.7.1 (correções de segurança — lote 1 da auditoria)

Sem migração de dados. Substituir todos os HTML no GitHub e colar os dois `.gs` (Mestre e cada turma) → **Gerir implementações → ✏️ → Nova versão**. O firmware do ESP32 não muda. Passos completos e lista de verificação no `DEPLOY.md`.

- **Apps Script:** perfil por defeito «aluno» (antes «prof»); alunos só recebem as próprias presenças; registos sem token nem palavras-passe; apagar/limpar só folhas `AA_`; proteção contra fórmulas em todas as escritas; corrigido o limite de tentativas, que contava os logins certos como falhas.
- **Professor e Aluno:** todos os textos mostrados passam por `escHtml`; identificadores dos botões em `data-*`; links das evidências filtrados; CSV com aspas corretas e protegidos contra fórmulas; ano letivo calculado; a área do aluno deixa de importar as presenças de toda a turma.
- **Perfboard, Esquemas, Guia do Aluno:** corrigido o favicon partido (texto `⊞">` no topo); PDF do Guia regenerado.

> ⚠️ O token continua visível no código das páginas e o perfil continua a ser declarado pelo cliente. A autenticação validada no servidor chega na **v3.8.0**.

### Atualização v3.7.1 → v3.8.0 (autenticação no servidor — lote 2 da auditoria)

**Publicação conjunta, no mesmo dia e por ordem:** GitHub → Mestre (colar, `configurarSeguranca()`) → firmware v1.1 nos terminais → Mestre «Nova versão» → cada turma (`NEXUS_SEGREDO`, colar, «Nova versão») → professor atualiza as listas (📥 Importar do Mestre) e 📡 Publica → todos entram de novo. Passos completos, verificação e como voltar atrás no `DEPLOY.md`. Sem migração de dados.

- **Apps Script:** sessões assinadas pelo Mestre (aluno, professor e terminal) verificadas em cada pedido; permissões pela sessão; nº e nome dos alunos carimbados pelo servidor; configuração filtrada para cada aluno; palavras-passe `s1$` com conversão automática; ação `mudarPwd`; chave do terminal; corrigida a resolução do URL da turma no terminal RFID.
- **index, Professor e Aluno:** login sem hash no cliente; sessões com validade; 🔑 Mudar palavra-passe; 🚪 Sair; regresso à página de origem depois do login; identificação automática nas aulas e no estágio; listas com o nº de aluno; QR e configuração publicada sem palavras-passe; fila de reenvio por conta (computadores partilhados).
- **Terminal:** firmware v1.1 (`TERMINAL_KEY`, acentos e visto no ecrã).

### Atualização v3.8.0 → v3.8.1 (robustez e escala — lote 3 da auditoria)

A v3.8.0 não chegou a ser publicada: publica-se a v3.8.1 pelo `DEPLOY.md` (mesma ordem), com mais um passo em cada Apps Script — correr `arquivarRegistosAgora` uma vez (e `setupBackupTrigger`, se o backup semanal ainda não estiver agendado).

- **Apps Script:** só as escritas esperam pelo bloqueio (10 s; `err:"ocupado"`), exceções com `err:"servidor"`; presenças idempotentes; datas e horas em Europe/Lisbon, carimbos como datas do Sheets e leituras tolerantes; configuração em blocos; RFID com a sessão de hoje e as tolerâncias dela; limite de tentativas no fim do registo; arquivo dos registos com mais de 60 dias; zeros à esquerda preservados.
- **Professor e Aluno:** repetição automática com o servidor ocupado; datas locais (o Horário gerava sessões com a data do dia anterior no horário de verão); configuração publicada sem os registos das aulas; «🔄 Importar do Sheets» nas aulas (Professor) e registos do terminal ligados ao aluno da lista (aulas e estágio).

### Atualização v3.8.1 → v3.9.0 (identidade visual — fase 4)

A v3.8.1 também não foi publicada: publica-se a v3.9.0 pelo `DEPLOY.md`, com a pasta `assets` no GitHub. A identidade não muda dados nem lógica; o `Code.gs` e o Mestre mudam só as cores da formatação das folhas e a versão.

- **Páginas:** paleta do CODEX 2026/2027 (mapa do kit de 21.11.2026, conciliado com as cores da v3.7.0); tema, favicon, logótipos e banners embebidos; banners A4 nos relatórios impressos; contraste AA (âmbar, verde de acento e cobre só em ícones, contornos e texto grande).
- **Perfboard e Esquemas:** só o favicon (as cores são funcionais).

### Atualização v3.9.0 → v3.10.0 (pendentes e manutenção — lote 4)

A v3.9.0 também não foi publicada: publica-se a v3.10.0 pelo `DEPLOY.md`, com um passo novo em cada turma — correr `configurarAssinaturas()` antes da «Nova versão» (autoriza o Drive e cria a pasta das assinaturas).

- **Professor e Aluno:** sem senhas locais (as áreas de gestão abrem com a sessão de professor); a assinatura da Tomada de Conhecimento segue como PNG; o histórico do estágio acompanha a decisão GPS do servidor.
- **`Code.gs`:** validação GPS das presenças de estágio no servidor (coluna nova «No Estágio? (página)»); imagem da assinatura no Drive antes do bloqueio (coluna nova «Imagem da Assinatura»); falhas de token no «Registo»; `getVotes` e `getProfVotes` pelo cabeçalho.
- **Mestre:** falhas de token no «Log Acessos»; `addUser`/`updateUser` conferem o tipo, a turma e o URL; `removeTurma` recusa com utilizadores.
- **Ferramentas:** fontes `perfboard-designer.jsx` e `schematic-designer.jsx` reconstruídas, com o `compila_ferramenta.py` (o HTML das ferramentas não muda nesta versão).

### Atualização v3.10.0 → v3.10.1 (correções antes da publicação)

A v3.10.0 também não foi publicada: publica-se a v3.10.1 pelo `DEPLOY.md`. Só mudam páginas (e a versão nos Apps Script):

- **Guia do terminal RFID:** banners na coluna do conteúdo; diagrama e código com as quebras de linha (o firmware copia-se tal como está); etiquetas dos blocos fora do texto copiado e com contraste AA.
- **Index:** «Esqueci a senha» com contraste AA.
- **Manuais e guias:** sem deslocamento horizontal a 390 px.

### Atualização v3.10.1 → v3.11.0 (documento para assinar)

Publicada sobre a v3.10.1 (ver a secção «Atualização v3.10.1 → v3.11.0» do `DEPLOY.md`):

- **Professor:** botão **🖨️ Documento para assinar** nos resultados da autoavaliação; campo «Designação da UFCD»; o 📡 da lista de turmas volta a funcionar.
- **`Code.gs`:** a leitura das autoavaliações passa a usar o cabeçalho (o Professor mostrava domínios trocados nas folhas com «Comentário» e «Nº Aluno»).
- **Mestre:** só a versão.

### Atualização v3.11.0 → v3.11.1 (pequenas correções)

- **Professor:** o documento para assinar imprime sem a data, o título e o «about:blank» que o navegador acrescentava nas margens.
- **`Code.gs` e Mestre:** a cópia semanal deixa de duplicar o projeto Apps Script (passa a ser um Sheets novo com as folhas copiadas).

### Ícone da aplicação instalada (13.12.2026, sem mudança de versão)

Só mudam ficheiros da pasta `assets/identidade/icones/` e a documentação; nenhuma página HTML, nenhum Apps Script e nenhum firmware é alterado.

- **Ícones novos:** `nexus-icon-192.png`, `nexus-icon-512.png` e `nexus-icon-maskable-512.png` (o «N» do NEXUS sobre a placa verde, com a versão de máscara do Android a toda a área) e `apple-touch-icon.png` (180 px, para o iPhone).
- **`site.webmanifest`:** aponta para os ficheiros novos (nomes novos de propósito: se os endereços dos ícones ficarem iguais, o Chrome não vê a mudança nas aplicações já instaladas) e o fundo do ecrã de arranque passa a `#F4F9F5`, igual ao fundo das páginas.
- **Ícones antigos eliminados** (já ninguém os usava): `icon-192.png`, `icon-512.png` e `icon-maskable-512.png`.
- **Correção do arranque da aplicação instalada:** `start_url` e `scope` passam de `../../` para `../../../`. Como o manifesto está em `assets/identidade/icones/`, `../../index.html` apontava para `assets/index.html`, que não existe: a aplicação instalada pelo Chrome abria uma página 404 (erro que vinha da v3.10.1).
- **Aplicações já instaladas com o barco:** no Android, aceitar a atualização que o Chrome propuser ou desinstalar e instalar de novo; no PC, desinstalar e instalar de novo; no iPhone, remover o atalho e adicioná-lo outra vez. As instalações novas já ficam com o ícone do NEXUS.

### Favicon do «N» (14.12.2026, sem mudança de versão)

O favicon dos separadores passa do barco da escola para o «N» do NEXUS, para que o separador, a aplicação instalada e os atalhos tenham o mesmo ícone. O logótipo da ES/3 e os banners institucionais (cabeçalho do index, Professor, Aluno e relatórios) não mudam.

- **As 11 páginas HTML:** só o `href` da linha `<link rel="icon">` (PNG de 32 px embebido; as páginas continuam autónomas). Mais nada nas páginas foi alterado; a versão da aplicação mantém-se.
- **`assets/identidade/icones/`:** `favicon-16.png`, `favicon-32.png`, `favicon-48.png` e `favicon.ico` (16, 32 e 48 px) passam a ser os do «N», desenhados ao píxel. Nenhuma página os referencia; ficam para quem os queira usar noutro sítio.

### Logótipo do NEXUS no rodapé (29.12.2026, sem mudança de versão)

No rodapé do `index.html`, o logótipo do CTE (a preto) dá lugar ao «N» do NEXUS, o mesmo do separador e da aplicação instalada (PNG de 88 px embebido, apresentado a 44 px). O resto da página não muda.

### Esquemas de Ligação v2.0 (01.01.2027, sem mudança da versão da plataforma)

Versão nova da ferramenta, no mesmo endereço. Os projetos guardados no navegador e os ficheiros `.schema.json` continuam a abrir. O Professor, o Aluno, o index e os Apps Script não mudam.

- **Segurança:** um ficheiro de projeto preparado para isso podia correr código na janela de impressão. O que vem de um ficheiro passa a ser validado e a sair sempre como texto.
- **Correções:** os 30 defeitos da auditoria de 12.12.2026. Entre eles, ligações trocadas depois de remover um pino, «Guardado!» quando a gravação falhava e uma cópia automática que só gravava com o trabalho parado.
- **Visual:** identidade da escola na interface e na folha impressa, contraste AA, tela clara ou escura, uso em tablet e telemóvel.
- **Novo:** cabos que se selecionam e editam, com nome e cor automáticos, e que contornam os componentes; 13 módulos; procura na biblioteca; lista de material com quantidades; identificação do aluno na folha; recuperação do trabalho por guardar; teclas para as ferramentas.
- **Autónoma:** o React 18.2.0, as letras e os banners vão dentro do ficheiro, que não pede nada à rede.
- **Manual** refeito, com figuras e um exemplo passo a passo.

### Esquemas de Ligação v2.0.1 (01.01.2027, sem mudança da versão da plataforma)

Correção na colocação dos nomes dos cabos: um nome podia tapar um pino (por exemplo, «PWM_D11» sobre o pino D2 do Arduino UNO). A ferramenta passa a procurar um sítio livre em mais pontos do cabo e, se algo tiver de ficar tapado, poupa os pinos. Em 673 esquemas gerados para ensaio (5550 nomes), os nomes que tapavam um pino descem de 125 para 3, em cabos muito curtos onde o programa não encontra sítio livre. Os projetos guardados e os ficheiros `.schema.json` não mudam, e o manual continua o da v2.0.

### Perfboard Designer v4.0 (01.01.2027, sem mudança da versão da plataforma)

Só mudam ficheiros do GitHub Pages; os Apps Script ficam como estão. Passos no `DEPLOY.md`.

- **Segurança:** o texto de um ficheiro de projeto podia correr como código na janela de impressão. Passa a ser validado e a sair sempre como texto.
- **Novo visual**, com a identidade da escola na interface e na folha impressa.
- **Funciona sem Internet:** o React e as letras passam a ir dentro do ficheiro. Na v3.0, sem rede, o programa não arrancava.
- **O desenho corresponde à montagem:** placas com os furos do kit, componentes com as medidas reais, breadboards fiéis, referências automáticas, rotação, verso espelhado e impressão em tamanho real.
- **O trabalho fica protegido:** cópia automática de 30 em 30 segundos, recuperação ao abrir e confirmação antes de apagar ou substituir.
- **Os projetos da v3.0** continuam a abrir, tal como foram desenhados, na placa antiga.
- **Manual** refeito e **guia de montagem** revisto.

### Perfboard Designer v4.1 (01.01.2027, sem mudança da versão da plataforma)

Só mudam ficheiros do GitHub Pages; os Apps Script ficam como estão. Passos no `DEPLOY.md`.

- **Ferramenta «Terminais»** (tecla X): blocos de terminais de parafuso de 5 mm, em furos alternados, e de 2,54 mm, em furos seguidos, com 2 a 12 pinos e a entrada dos fios para qualquer lado. Entram na vista do verso, na folha impressa e na lista de material, com as referências X1, X2…
- **Folha impressa:** o rodapé deixa de passar sozinho para uma página nova.
- **Manual** e **guia de montagem** com os blocos de terminais.
- **Os projetos já guardados** abrem e desenham-se como na v4.0.

### Esquemas de Ligação v2.1 (01.01.2027, sem mudança da versão da plataforma)

Versão nova da ferramenta, no mesmo endereço. Só mudam ficheiros do GitHub Pages; os Apps Script ficam como estão. Os projetos guardados no navegador e os ficheiros `.schema.json` continuam a abrir. Passos no `DEPLOY.md`.

- **Folha impressa:** banners, aluno, número, turma e número da folha em todas as páginas; a identificação da primeira passa a ter também a disciplina ou UFCD e o professor; um projeto pequeno passa de 3 para 2 folhas; escolhe-se entre cabos e etiquetas, ao alto ou ao baixo, A4 ou A3, e a cores ou a preto e branco.
- **Desenho:** cabos mais afastados dos pinos de outros componentes; botão «Virar» (tecla R); etiquetas que já não se tapam; GND a preto e MISO a cinzento.
- **Verificação das ligações:** avisos a vermelho e a amarelo, conforme os pinos que os cabos juntam (curto-circuito, tensões, LED e eletrolítico ao contrário, barramentos trocados, pinos reservados, ligações incompletas); um clique no aviso mostra o cabo ou o componente.
- **Biblioteca:** 16 componentes novos (entre eles LED, resistências, botões, buzzer passivo e blocos de terminais); nomes SPI nas placas; pinos que se podem reordenar no editor.
- **Manual** atualizado.

### Perfboard Designer v4.2 (01.01.2027, sem mudança da versão da plataforma)

Só mudam ficheiros do GitHub Pages; os Apps Script ficam como estão. Passos no `DEPLOY.md`.

- **Folha impressa:** o timbre da escola, o rodapé dos apoios e o número em todas as páginas; ligações numeradas no desenho e na tabela; coluna «Feito»; legenda; identificação do aluno, da turma e da disciplina; placas largas repartidas; impressão também pelo menu do navegador; imagens em cores claras.
- **Avisos de montagem:** pernas no mesmo furo, componentes uns por cima dos outros e o que ficou por ligar, no painel e na folha.
- **Biblioteca:** 13 componentes novos (leitor RFID, sensores, LCD, transístores TO-92 e TO-220, buzzer, display de 7 segmentos, bobina…), com a ordem dos pinos ou a distância entre pinos à escolha; condensador com polaridade; suportes; código de cores das resistências.
- **Projetos:** cinco exemplos no menu; todos os projetos num só ficheiro; «Apagar todos…» para os computadores partilhados.
- **Manual** e **guia de montagem** revistos.
- **Os projetos já guardados** abrem com os mesmos componentes.

---

## Guia do Aluno

`Nexus_ESECCinfaesCTE_Guia_Aluno.html` (e a versão **PDF**, 4 páginas A4) é o material a entregar aos alunos:

- Passo-a-passo de entrada, com checklist interativa (o progresso fica guardado)
- Descrição das 4 tarefas (Autoavaliação, Pares, Presenças, Aulas)
- Resolução de problemas em linguagem simples
- Botão para copiar o endereço do site
- Imprime com as respostas do FAQ à vista (desde a v3.8.0; antes saíam só as perguntas)
- v3.8.0: sessão até ao fim do dia, 🚪 Sair, 🔑 Mudar palavra-passe, aulas e estágio sem códigos

Distribuir em papel (PDF) ou partilhar o link do HTML.

---

## Resolução de Problemas

| Problema | Solução |
|---|---|
| GitHub Pages 404 | Settings → Pages → main / root |
| "Ação desconhecida" | Reimplementar: Gerir implementações → Nova **versão** |
| Aluno não carrega config | Professor deve 📡 Publicar primeiro |
| Faixa «🔒 A tua sessão terminou…» | **🔑 Entrar novamente** (os envios pendentes ficam guardados) |
| «Esta turma ainda não tem a segurança configurada» | Falta o `NEXUS_SEGREDO` no Apps Script da turma (ver `DEPLOY.md`) |
| «Não estás na lista de alunos…» (aulas ou estágio) | O código do aluno na lista do professor tem de ser o nº de aluno → 📥 Importar do Mestre → 📡 Publicar |
| "Sistema não configurado" | Verificar HARDCODED_MESTRE_URL no index.html |
| Aluno pede URL manualmente | Verificar folha "Turmas" no Mestre (nome exato) |
| Login dá erro | Verificar que o Code_Mestre.gs foi reimplementado (Nova versão) e que o runtime é V8 |
| "App não verificada" | Avançado → Ir para (nome do projeto) |
| Dados desaparecem | ⚙️ Gerir → 📥 Importar do Sheets |
| «Servidor ocupado — tenta outra vez dentro de instantes.» | Muitas escritas ao mesmo tempo (as páginas já repetiram); tentar de novo — no Aluno, o envio fica na fila 📤 |
| Painel das aulas sem as marcações dos alunos | Aulas → 📊 Painel → **🔄 Importar do Sheets** |
| **"Demasiadas tentativas falhadas"** | Aguardar 15 min ou correr `emergencyResetRateLimit()` no Apps Script Mestre. Desde a v3.7.1 só as tentativas erradas contam |
| **Ecrã em branco / dados antigos após update** | `index.html` → expandir **🧹 Resolver Problemas** → clicar **🧹 Limpar Dados Locais e Cache** |
| **«🔒 Área reservada ao professor.»** | A página está em modo aluno (QR) ou sem sessão de professor → 🚪 Sair e entrar com a conta de professor (já não há senhas locais) |
| **«Imagem da Assinatura» com «Imagem por guardar…»** | Correr `configurarAssinaturas()` no Apps Script da turma (autoriza o Drive) |
| **Voltar ao menu principal** | Em Professor/Aluno: clicar **🧧 Ferramentas** (topo direito) — leva ao index sem perder sessão |

---

## Identidade visual

Desde a v3.9.0, as páginas usam a identidade visual da escola: paleta institucional do CODEX 2026/2027 (§4 e §5.5), logótipo, banners de cabeçalho e rodapé e ícones da aplicação.

- **Embebido em cada página** (as páginas continuam autónomas): o tema (`<style id="inst-identidade">`, tokens `--inst-*`), o favicon, os logótipos e os banners.
- **Na pasta `assets/identidade/`** (opcional — sem ela, tudo funciona): `icones/` (manifesto e ícones do ecrã principal) e `img/escola_1600.jpg` (fotografia do destaque do index).
- **Ícone da aplicação instalada:** quem instala o NEXUS como aplicação (Chrome ou Edge no PC, Chrome no Android) ou o adiciona ao ecrã principal do iPhone fica logo com o ícone do NEXUS, sem o mudar à mão. Vem do manifesto (`site.webmanifest`: `nexus-icon-192.png`, `nexus-icon-512.png`, `nexus-icon-maskable-512.png`) e, no iPhone, do `apple-touch-icon.png`. O favicon dos separadores também é o «N» (PNG de 32 px embebido em cada página, a partir de 14.12.2026); a pasta `icones/` tem ainda `favicon-16.png`, `favicon-32.png`, `favicon-48.png` e `favicon.ico`.
- **Mudar o ícone no futuro:** gravar os ícones com nomes novos (por exemplo `nexus-icon-v2-512.png`) e atualizar o manifesto. O Chrome não compara imagens: se a lista `icons` do manifesto ficar igual, as aplicações já instaladas nunca veem o ícone novo.
- O Perfboard Designer (v4.2) e o Esquemas de Ligação (v2.1) também usam a identidade, com o logótipo, os banners e as letras dentro do ficheiro. Mantêm a paleta funcional da placa, dos fios e dos cabos.
- Não ligar diretamente a imagens do site da escola nem acrescentar fotografias de alunos sem a autorização prevista pela escola (RGPD).

---

## Licença

Projeto desenvolvido para uso interno da ES/3 Prof. Dr. Flávio F. Pinto Resende — Curso Profissional EAC.

---

<p align="center">
  <strong>Nexus ESECCinfãesCTE v3.11.1</strong><br>
  Plataforma v3.11.1 · Perfboard v4.2 · Esquemas v2.1 · Firmware RFID v1.1<br>
  ES/3 Prof. Dr. Flávio F. Pinto Resende · Curso EAC<br>
  Desenvolvido por Avelino A. Colaço
</p>
