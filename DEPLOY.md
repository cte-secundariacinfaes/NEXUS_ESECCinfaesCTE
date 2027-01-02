# 🚀 Deploy Nexus ESECCinfãesCTE v3.11.1

**Conteúdo do pacote:** 22 ficheiros, as pastas `assets/identidade`, `identidade-ferramentas` e `react-18.2.0`, e este guia

| Componente | Versão |
|---|---|
| Plataforma de avaliação | **v3.11.1** |
| Perfboard Designer | **v4.2** |
| Esquemas de Ligação | **v2.1** |
| Firmware do terminal ESP32 RFID | **v1.1** (é preciso reprogramar) |

## Esquemas de Ligação v2.0.1 → v2.1 (a plataforma continua na v3.11.1)

**O que muda:** só a ferramenta Esquemas de Ligação (folha impressa, desenho, verificação das ligações e biblioteca), o manual dela e a documentação. Não há nada a fazer nos Apps Script, nos Sheets nem no terminal RFID. Cerca de 5 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Esquemas.html`, `Nexus_ESECCinfaesCTE_Manual_Esquemas.html`, `schematic-designer.jsx`, `README.md`, `DEPLOY.md` e `Nexus_ESECCinfaesCTE_Referencia_Completa.md` → commit.
2. **Confirmar** (passados 1 a 2 minutos, com Ctrl+F5): a barra de estado, em baixo, mostra «Esquemas v2.1»; «Adicionar componente» mostra a categoria «Componentes», com o LED e as resistências; «Imprimir esquema» abre a folha com as escolhas de vista, orientação, papel e cor; «Manual» abre o manual v2.1.

**Voltar atrás:** repor no GitHub o programa e a fonte da v2.0.1 (`Nexus_ESECCinfaesCTE_Esquemas.html` e `schematic-designer.jsx`) e o manual v2.0 (`Nexus_ESECCinfaesCTE_Manual_Esquemas.html`). Os projetos guardados pela v2.1 também abrem na v2.0.1, com os componentes, os pinos e os cabos.

## Perfboard Designer v4.1 → v4.2 (a plataforma continua na v3.11.1)

**O que muda:** a folha impressa fica completa (timbre, rodapé e número em todas as páginas, ligações numeradas, coluna «Feito» e identificação), o programa passa a avisar o que não se consegue montar, e a biblioteca ganha 13 componentes, condensadores com polaridade, suportes, exemplos e a cópia de todos os projetos. Só mudam ficheiros do GitHub Pages; os Apps Script ficam como estão. Cerca de 5 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Perfboard.html`, `Nexus_ESECCinfaesCTE_Manual_Perfboard.html`, `Nexus_ESECCinfaesCTE_Guia_Perfboard.html`, `perfboard-designer.jsx`, `README.md`, `DEPLOY.md` e `Nexus_ESECCinfaesCTE_Referencia_Completa.md` → commit.
2. **Confirmar**, com Ctrl+F5: a barra de estado diz «Perfboard v4.2»; o menu «Ficheiro» tem «Exemplos…»; um projeto guardado na v4.1 abre em «Abrir»; «Imprimir esquema» mostra os quatro interruptores.
3. **Recarregar** a página nos computadores que a tenham aberta: a v4.1 abre um projeto da v4.2, mas sem o «+» dos condensadores, sem os suportes e sem as formas novas.

**Voltar atrás:** repor os quatro ficheiros do Perfboard da v4.1 (programa, manual, guia e fonte). Os projetos não se perdem; o «+», os suportes e as formas novas só se veem na v4.2. Um projeto guardado por cima na v4.1 fica sem eles.

## Perfboard Designer v4.0 → v4.1 (a plataforma continua na v3.11.1)

**O que muda:** o Perfboard ganha a ferramenta «Terminais», para os blocos de terminais de parafuso, e a folha impressa deixa de ter páginas só com o rodapé. Só mudam ficheiros do GitHub Pages; os Apps Script ficam como estão. Cerca de 5 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Perfboard.html`, `Nexus_ESECCinfaesCTE_Manual_Perfboard.html`, `Nexus_ESECCinfaesCTE_Guia_Perfboard.html`, `perfboard-designer.jsx`, `README.md`, `DEPLOY.md` e `Nexus_ESECCinfaesCTE_Referencia_Completa.md` → commit.
2. **Confirmar**, com Ctrl+F5: a barra de estado diz «Perfboard v4.1» e o painel tem «Terminais», a seguir a «Pinos»; um projeto guardado na v4.0 abre em «Abrir».
3. **Recarregar** a página nos computadores que a tenham aberta: a v4.0 abre um projeto com blocos de terminais, mas avisa que não os mostra.

**Voltar atrás:** repor os quatro ficheiros do Perfboard da v4.0 (programa, manual, guia e fonte). Os projetos não se perdem; os blocos de terminais só se veem na v4.1. Um projeto com blocos, guardado por cima na v4.0, fica sem eles.

## Perfboard Designer v3.0 → v4.0 (a plataforma continua na v3.11.1)

**O que muda:** só ficheiros do GitHub Pages. A plataforma continua na v3.11.1 e os Apps Script ficam como estão. Cerca de 10 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Perfboard.html`, `Nexus_ESECCinfaesCTE_Manual_Perfboard.html`, `Nexus_ESECCinfaesCTE_Guia_Perfboard.html`, `perfboard-designer.jsx`, `index.html`, `Nexus_ESECCinfaesCTE_Manual.html`, `README.md`, `DEPLOY.md` e `Nexus_ESECCinfaesCTE_Referencia_Completa.md`; acrescentar `embute_react.py`, `embute_identidade.py` e as pastas `react-18.2.0` e `identidade-ferramentas` → commit.
2. **Confirmar**, com Ctrl+F5: a barra de estado diz «Perfboard v4.0»; «Manual» abre o manual novo; um projeto guardado na v3.0 abre em «Abrir»; «Imprimir esquema» mostra os banners da escola.
3. **Recarregar** a página nos computadores que a tenham aberta: um projeto gravado na v4.0 abre na v3.0 sem os barramentos.

**Voltar atrás:** repor os quatro ficheiros do Perfboard da v3.0 (programa, manual, guia e fonte). Os projetos não se perdem, mas os que forem gravados na v4.0 veem-se sem os barramentos. A v3.0 volta a ter a falha de segurança na impressão.

**Recompilar**, só depois de alterar a fonte: `python3 compila_ferramenta.py perfboard-designer.jsx Nexus_ESECCinfaesCTE_Perfboard.html PerfboardDesigner`. O React e a identidade já estão no HTML; `embute_react.py` e `embute_identidade.py` só são precisos para os trocar.

## Esquemas de Ligação v2.0 → v2.0.1 (a plataforma continua na v3.11.1)

**O que muda:** só a colocação dos nomes dos cabos na ferramenta Esquemas de Ligação, e a documentação. Não há nada a fazer nos Apps Script, nos Sheets nem no terminal RFID. Cerca de 5 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Esquemas.html`, `schematic-designer.jsx`, `README.md`, `DEPLOY.md` e `Nexus_ESECCinfaesCTE_Referencia_Completa.md` → commit.
2. **Confirmar** (passados 1 a 2 minutos, com Ctrl+F5): a barra de estado, em baixo, mostra «Esquemas v2.0.1»; «Abrir» lista os projetos que já estavam guardados nesse navegador.

**Voltar atrás:** repor no GitHub o `Nexus_ESECCinfaesCTE_Esquemas.html` e o `schematic-designer.jsx` da v2.0.

## Esquemas de Ligação v1.2 → v2.0 (a plataforma continua na v3.11.1)

**O que muda:** só a ferramenta Esquemas de Ligação, o manual dela e a documentação. Não há nada a fazer nos Apps Script, nos Sheets nem no terminal RFID. Cerca de 5 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Esquemas.html`, `Nexus_ESECCinfaesCTE_Manual_Esquemas.html`, `schematic-designer.jsx`, `README.md`, `DEPLOY.md` e `Nexus_ESECCinfaesCTE_Referencia_Completa.md` → commit.
2. **Confirmar** (passados 1 a 2 minutos, com Ctrl+F5): a barra de estado, em baixo, mostra «Esquemas v2.0»; «Abrir» lista os projetos que já estavam guardados nesse navegador; «Imprimir esquema» abre a folha com os banners da escola; «Manual» abre o manual v2.0.

**Voltar atrás:** repor no GitHub os três ficheiros da v1.2 (`Nexus_ESECCinfaesCTE_Esquemas.html`, `Nexus_ESECCinfaesCTE_Manual_Esquemas.html` e `schematic-designer.jsx`). Os projetos guardados pela v2.0 também abrem na v1.2, que volta a ter a falha de segurança na impressão.

## Atualização v3.11.0 → v3.11.1 (a v3.11.0 já está publicada)

**O que muda:** o documento para assinar imprime sem os cabeçalhos e rodapés do navegador; a cópia semanal (Mestre e turmas) deixa de duplicar o projeto Apps Script. Sem segredos, autorizações ou colunas novas. Cerca de 15 minutos:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Professor.html`, `Nexus_ESECCinfaesCTE_Manual.html`, `README.md`, `DEPLOY.md`, `Nexus_ESECCinfaesCTE_Referencia_Completa.md`, `Nexus_ESECCinfaesCTE_Code.gs` e `Nexus_ESECCinfaesCTE_Code_Mestre.gs` → commit.
2. **Cada turma e o Mestre:** colar o `.gs` respetivo → Guardar → **Gerir implementações → ✏️ → Nova versão → Implementar**. O gatilho semanal passa a usar o código novo logo que é guardado.
3. **Confirmar:** os quatro URL mostram `v3.11.1`; no Professor (Ctrl+F5), sem aviso de versão.

As cópias feitas antes desta versão (com o projeto Apps Script duplicado) saem pela rotação das 8 cópias.

## Atualização v3.10.1 → v3.11.0 (a v3.10.1 já está publicada)

**O que muda:** o Professor ganha o **🖨️ Documento para assinar** (autoavaliação) e o campo «Designação da UFCD»; o `Code.gs` lê as folhas de autoavaliação pelo cabeçalho; no Mestre só muda a versão. Sem segredos, autorizações ou colunas novas. Cerca de 15 minutos, tudo no mesmo dia:

1. **GitHub Pages:** substituir `Nexus_ESECCinfaesCTE_Professor.html`, `Nexus_ESECCinfaesCTE_Manual.html`, `README.md`, `DEPLOY.md`, `Nexus_ESECCinfaesCTE_Referencia_Completa.md`, `Nexus_ESECCinfaesCTE_Code.gs` e `Nexus_ESECCinfaesCTE_Code_Mestre.gs` → commit. O Aluno e o index não mudam.
2. **Cada turma** (Sheets da turma → Extensões → Apps Script): colar o `Nexus_ESECCinfaesCTE_Code.gs` → Guardar → **Implementar → Gerir implementações → ✏️ → Nova versão → Implementar**. Nunca «Nova implementação» (muda o URL).
3. **Mestre:** colar o `Nexus_ESECCinfaesCTE_Code_Mestre.gs` → Guardar → **Gerir implementações → ✏️ → Nova versão → Implementar**.
4. **Confirmar:** o URL de cada Apps Script no navegador mostra `v3.11.0` e `"seguranca":"ativa"`; no Professor (Ctrl+F5), sem aviso de versão; ✍️ Autoavaliação → **📥 Importar Todas** mostra 3 domínios por UFCD; **🖨️ Documento para assinar** abre o documento.

Se o Professor mostrar «Backend v3.10.1 ≠ app v3.11.0», falta a nova versão nesse Apps Script.

---

## Publicação completa (a partir de uma versão anterior à v3.10.1)

> A v3.8.0, a v3.8.1, a v3.9.0 e a v3.10.0 nunca foram publicadas: esta publicação leva de uma vez os lotes 2, 3 e 4 da auditoria de 21.11.2026, a identidade visual da v3.9.0 e as correções da v3.10.1.
>
> **v3.8.0 — autenticação no servidor (lote 2):**
> - 🔒 **Sessões assinadas pelo Mestre** — no login, o Mestre emite uma sessão assinada (HMAC-SHA-256) para o Mestre e para a turma do utilizador (o professor recebe uma por turma). Os Apps Script passam a saber **quem** faz cada pedido pela sessão, e não pelo que a página diz: o `_requesterTipo` e o token deixaram de dar permissões. Uma sessão de uma turma não serve noutra.
> - 🔒 **Identidade carimbada no servidor** — nas presenças, aulas, autoavaliações e tomadas de conhecimento dos alunos, o nº e o nome gravados no Sheets vêm da sessão; um aluno já não consegue registar em nome de outro. A configuração publicada chega a cada aluno **filtrada**: só a sua entrada, sem os códigos nem os registos dos colegas.
> - 🔒 **Aulas e estágio sem códigos nem palavras-passe** — o aluno é identificado pela conta (o código de cada aluno nas listas passa a ser o **nº de aluno**, ou o «Código Aulas»/«Código Estágio» do Mestre). As palavras-passe das aulas saíram da configuração publicada e dos QR.
> - 🔒 **Palavras-passe protegidas** — guardadas como `s1$…` (sal + HMAC-SHA-256 com uma chave secreta do Mestre). As antigas (`h_…` ou texto simples) são convertidas no login seguinte, sem fazer nada. A página de login deixou de calcular hashes.
> - 🔑 **Mudar a palavra-passe** — qualquer utilizador pode mudá-la no `index.html` (🔑 Mudar palavra-passe). Quem ainda tem a palavra-passe igual ao nº vê um aviso, mas **não é obrigado** a mudar.
> - ⏱️ **Validade das sessões** — aluno: até às 23:59 do próprio dia; professor: 12 horas, ou 7 dias com «Manter sessão iniciada neste dispositivo». Botão **🚪 Sair** no Professor e no Aluno (computadores partilhados). Uma sessão terminada não perde a fila de envios pendentes.
> - 📡 **Terminal RFID com chave própria** — o Mestre só aceita presenças de terminais com a `TERMINAL_KEY` certa (firmware **v1.1**). O firmware v1.1 mostra também os nomes com acentos e o visto (✓) no ecrã.
> - 🐛 **Corrigido de passagem:** o terminal RFID dava «Sem URL do Sheets» a alunos sem URL na coluna F, mesmo com a turma na folha «Turmas»; numa troca de alunos no mesmo computador, um envio pendente podia sair em nome do aluno seguinte.
>
> **v3.8.1 — robustez e escala (lote 3):**
> - 🚦 **Picos de utilização** — só as escritas esperam pelo bloqueio do Apps Script (até 10 s); o login, as leituras e o terminal RFID respondem logo. Com o servidor ocupado, as páginas repetem sozinhas e a fila do Aluno guarda o envio (antes, um erro do servidor fazia-o perder). Uma repetição não duplica presenças.
> - 🕐 **Datas e horas sempre em Lisboa** — mesmo que o projeto Apps Script esteja noutro fuso; carimbos gravados como datas do Sheets; leituras que aceitam as linhas antigas (antes, um carimbo em texto fazia falhar a importação do estágio). As sessões geradas pelo **Horário** já não ficam com a data do dia anterior no horário de verão.
> - 📦 **Configuração publicada sem limite prático** — guardada em blocos de 45 000 caracteres e sem os registos das aulas (antes, o «📡 Publicar» falharia a meio do ano).
> - 📝 **Presenças das aulas no Professor** — «🔄 Importar do Sheets» no Painel das aulas (telemóveis e terminal RFID); com o Painel aberto, a sessão ativa atualiza-se de 30 em 30 s. O terminal usa a sessão **de hoje** e as tolerâncias dessa sessão.
> - 🗄️ **Registos que não crescem sem fim** — a folha «Registo» das turmas e o «Log Acessos» do Mestre guardam 60 dias; o resto passa para um arquivo anual na pasta «Nexus Backups» (no gatilho semanal). O limite de tentativas lê só o fim do registo.
> - 🐛 **Corrigido de passagem:** o feedback diário do estágio criava uma linha nova em vez de atualizar a do dia; zeros à esquerda (UFCD 0349, nº 01234) perdiam-se no Sheets.
>
> **v3.9.0 — identidade visual (kit CODEX 2026/2027):**
> - 🎨 **Paleta institucional** — os verdes da escola, o azul institucional e o âmbar do CODEX em todas as páginas e na formatação das folhas (`Code.gs` e Mestre). O Perfboard e o Esquemas mantêm as cores funcionais (pistas, fios, componentes).
> - 🚢 **Favicon da escola** (o barco de Cinfães) em todas as páginas — o da v3.7.0 era, afinal, o logótipo da República Portuguesa, ilegível a 16 px. Logótipo da escola no index, no Professor e no Aluno; fotografia da escola no destaque do index.
> - 🖨️ **Banners A4** (cabeçalho e rodapé institucionais) nos três relatórios impressos do Professor e do Aluno.
> - ♿ **Contraste AA** — o âmbar, o verde de acento e o cobre ficam só em ícones, contornos e texto grande; o texto passa ao verde institucional ou ao âmbar escuro. Nas páginas verificadas, os textos abaixo do mínimo passaram de 375 para 18 (os que restam são cores funcionais: a legenda dos fios e as etiquetas dos blocos de código).
> - 📁 **Páginas autónomas** — o tema, o favicon, os logótipos e os banners vão embebidos em cada página. A pasta `assets/identidade` só tem o manifesto, os ícones do ecrã principal e a fotografia do destaque: sem ela, tudo funciona.
>
> **v3.10.0 — pendentes e manutenção (lote 4):**
> - 🔑 **Sem senhas locais** — o ⚙️ Gerir, as estatísticas, o sorteio e as áreas do professor abrem com a **sessão de professor** (o login do index). As senhas locais predefinidas deixaram de existir. No modo aluno (QR) e no Aluno, estas áreas ficam fechadas («Área reservada ao professor»).
> - 📍 **Presenças de estágio validadas no servidor** — o Apps Script da turma recalcula a distância ao local de estágio do aluno (configuração publicada) e decide o «No Estágio?». O que a página calculou fica na coluna nova **«No Estágio? (página)»**. Uma marcação com hora no futuro fica com a hora do servidor.
> - ✍️ **Assinatura da Tomada de Conhecimento guardada** — a imagem (PNG) vai para uma pasta **privada** do Drive de quem implementou o script da turma (`Nexus Assinaturas / <nome do Sheets da turma>`) e a folha guarda a ligação na coluna nova **«Imagem da Assinatura»**. Uma nova assinatura do mesmo aluno para a mesma UFCD e ano letivo atualiza a linha; a imagem anterior vai para o lixo do Drive (recuperável durante 30 dias).
> - 🧾 **Falhas de token no registo** — no «Log Acessos» do Mestre e no «Registo» das turmas (ação `token-invalido`, até 20 linhas por 10 minutos).
> - 👥 **Utilizadores e turmas** — o Mestre confere o tipo, a turma (folha «Turmas») e o URL do Sheets ao criar ou alterar um utilizador, e não remove uma turma que ainda tenha utilizadores. A importação dos votos lê as colunas pelo cabeçalho (antes falhava depois de mudar o número de critérios).
> - 🧩 **Fontes das ferramentas** — `perfboard-designer.jsx` e `schematic-designer.jsx` reconstruídos a partir do HTML publicado (o mesmo programa, confirmado por comparação das árvores sintáticas), com o `compila_ferramenta.py` para voltar a gerar o HTML.
>
> **v3.10.1 — correções antes da publicação (comparação das duas entregas da fase 4, 28.11.2026):**
> - 📡 **Guia do terminal RFID** — os banners institucionais passam para a coluna do conteúdo (o cabeçalho ficava atrás da barra lateral e o rodapé numa coluna estreita à direita); o diagrama e o código mantêm as quebras de linha (apareciam como texto corrido); as etiquetas dos blocos («Arduino (C++)», «POST») deixaram de entrar no texto copiado e passam o contraste AA. **Copiar o firmware da página dá exatamente o código** (verificado: igual ao da v3.10.0 e compila).
> - ♿ **Index** — «Esqueci a senha» com contraste AA (4,9:1; estava a 2,8:1 por causa da opacidade).
> - 📱 **Manuais e guias** — sem deslocamento horizontal a 390 px (as palavras longas das tabelas e o endereço do site no Guia do Aluno partem).
> - A v3.10.1 só muda a versão nos Apps Script (`SCRIPT_VERSION`, para a verificação de versão do Professor).

---

## ⚠️ Antes de começar

A v3.10.1 tem de ser publicada **toda no mesmo dia e por esta ordem** (cerca de 30–45 minutos):

| # | Passo | Porquê nesta ordem |
|---|---|---|
| 1 | GitHub | As páginas novas funcionam com os Apps Script antigos (o login e os pedidos continuam a ser aceites) |
| 2 | Mestre: colar, guardar, `configurarSeguranca()` — **sem** implementar ainda | Cria os segredos e mostra a chave do terminal e o segredo de cada turma |
| 3 | Terminais RFID: firmware v1.1 | O firmware v1.1 funciona com o Mestre antigo; o v1.0 deixa de funcionar quando o Mestre novo for implementado |
| 4 | Mestre: **Nova versão** | A partir daqui, os logins recebem sessões assinadas |
| 5 | Cada turma: `NEXUS_SEGREDO`, colar, `configurarAssinaturas()`, **Nova versão** | A turma só aceita pedidos com sessão depois de ter o segredo; a pasta das assinaturas fica criada e o Drive autorizado |
| 6 | Professor: entrar de novo, atualizar as listas e 📡 Publicar | Os códigos das aulas e do estágio passam a ser o nº de aluno |
| 7 | Alunos: entrar de novo | As sessões antigas não têm assinatura |

**Preparar:**
- Escolher uma hora **sem aulas nem estágio a registar presenças**.
- Ter acesso de edição ao Apps Script do Mestre e ao de **todas** as turmas, e o(s) terminal(is) RFID com um PC com o Arduino IDE.
- Confirmar no Sheets Mestre que a folha **«Turmas»** tem todas as turmas, com o URL `…/exec` da implementação em uso (é a partir dele que se calcula o segredo de cada turma).
- Avisar: no fim, toda a gente tem de entrar outra vez (as palavras-passe não mudam).

---

## 1️⃣ GitHub — ficheiros a carregar

```
index.html
Nexus_ESECCinfaesCTE_Professor.html
Nexus_ESECCinfaesCTE_Aluno.html
Nexus_ESECCinfaesCTE_ESP32_RFID.html
Nexus_ESECCinfaesCTE_Guia_Aluno.html
Nexus_ESECCinfaesCTE_Guia_Aluno.pdf
Nexus_ESECCinfaesCTE_Manual.html
Nexus_ESECCinfaesCTE_Referencia_Completa.md
README.md
DEPLOY.md
perfboard-designer.jsx                  (novo: fonte do Perfboard Designer)
schematic-designer.jsx                  (novo: fonte dos Esquemas de Ligação)
compila_ferramenta.py                   (novo: gera o HTML de uma ferramenta a partir da fonte .jsx)
Nexus_ESECCinfaesCTE_Code.gs            (cópia no repositório; instala-se no Apps Script — passo 5)
Nexus_ESECCinfaesCTE_Code_Mestre.gs     (cópia no repositório; instala-se no Apps Script — passos 2 e 4)
assets/identidade/                      (pasta nova: icones/ com o manifesto e os ícones; img/escola_1600.jpg)
```

**Carregar também os restantes ficheiros do pacote** (Perfboard, Esquemas e respetivos manuais, Guia do Perfboard): o GitHub ainda está no commit `e26d35b` (02.06.2026), anterior à v3.7.0, e estes ficheiros mudaram desde então (identidade da v3.7.0, favicon, `lang`). Só o `Migracao_v36.gs` é igual ao do GitHub. Ou seja, carregam-se **os 21 ficheiros e a pasta `assets`**. Para a pasta, arrasta-se a própria pasta `assets` para a janela **Add file → Upload files**: o GitHub mantém as subpastas. Após o commit, esperar **1–2 min** pelo GitHub Pages.

---

## 2️⃣ Apps Script — Mestre (preparar)

1. Sheets Mestre → **Extensões → Apps Script**
2. Colar `Nexus_ESECCinfaesCTE_Code_Mestre.gs` por cima do código atual → **Guardar** (Ctrl+S)
3. No menu das funções (ao lado de ▶ Executar), escolher **`configurarSeguranca`** → **▶ Executar** → autorizar
4. Abrir o **Registo de execução** e copiar para um sítio seguro (não publicar) — a função põe também a folha no fuso de Lisboa:
   - 🔑 a **chave do terminal** (`T…`) — vai para o firmware (passo 3);
   - o **`NEXUS_SEGREDO` de cada turma** — vai para o Apps Script de cada turma (passo 5).
5. **Ainda não implementar.**

> `configurarSeguranca()` pode correr-se mais vezes sem perigo: mantém os segredos que já existirem. Para voltar a ver os segredos das turmas (por exemplo, depois de criar uma turma nova), correr **`mostrarSegredosTurmas`**.
>
> Os segredos ficam em **⚙️ Configurações do projeto → Propriedades do script**: `NEXUS_SEGREDO_MESTRE`, `NEXUS_PIMENTA_PWD` e `NEXUS_CHAVE_TERMINAL`. **Não os apagar nem alterar**: sem a `NEXUS_PIMENTA_PWD`, nenhuma palavra-passe convertida volta a funcionar.
>
> **Arquivo do registo (v3.8.1):** correr também **`arquivarRegistosAgora`** uma vez. Pede autorização se for preciso (cria ficheiros na pasta «Nexus Backups») e arquiva já as linhas do «Log Acessos» com mais de 60 dias. Se o backup semanal ainda não estiver agendado, correr **`setupBackupTrigger`** (o arquivo passa a correr com ele, aos domingos).

---

## 3️⃣ Terminais ESP32 RFID — firmware v1.1

1. Abrir `Nexus_ESECCinfaesCTE_ESP32_RFID.html` → **💾 Código Completo** → selecionar o bloco do código (do primeiro `//` até à última `}`) e copiar para o Arduino IDE (desde a v3.10.1, as quebras de linha mantêm-se e a etiqueta não entra na cópia)
2. Preencher as constantes do topo, incluindo a nova **`TERMINAL_KEY`** com a chave do passo 2 (a mesma em todos os terminais)
3. Upload → passar um cartão: deve registar a presença como antes (o Mestre ainda é o antigo e ignora a chave)

---

## 4️⃣ Apps Script — Mestre (implementar)

1. **Implementar** → Gerir implementações → ✏️ → **Nova versão** → Implementar

> ⛔ **NUNCA** criar «Nova implementação» — muda o URL e parte o sistema todo.

**Confirmar:** abrir o URL do Mestre no navegador → `Nexus ESECCinfãesCTE — Mestre v3.11.1. Use POST.` e `"seguranca":"ativa"`.

---

## 5️⃣ Apps Script — cada turma

Para **cada** turma:

1. Sheets da turma → Extensões → Apps Script
2. **⚙️ Configurações do projeto → Propriedades do script → Adicionar propriedade:** nome `NEXUS_SEGREDO`, valor = o segredo **desta** turma (passo 2) → Guardar
3. Colar `Nexus_ESECCinfaesCTE_Code.gs` → Guardar
4. No menu das funções, escolher **`configurarAssinaturas`** → **▶ Executar** → autorizar o Drive, se pedir. O registo de execução mostra a ligação da pasta das assinaturas desta turma (`Nexus Assinaturas / <nome do Sheets>`). **Não partilhar a pasta.**
5. **Gerir implementações → ✏️ → Nova versão**
6. **Confirmar:** o URL da turma no navegador mostra `… turma v3.11.1 ativa. Use POST.` e `"seguranca":"ativa"`
7. Correr **`arquivarRegistosAgora`** uma vez (autoriza o arquivo e arquiva a folha «Registo» com mais de 60 dias); se o backup semanal desta turma não estiver agendado, correr **`setupBackupTrigger`**

> A ordem 2 → 3 importa: o código novo sem `NEXUS_SEGREDO` recusa todos os pedidos (só responde ao *ping*).
> **Runtime:** o `Code.gs` exige **V8**. **Sem migração de dados.** O backup semanal mantém-se.
> **Cores das folhas (v3.9.0):** só as folhas criadas ou reformatadas a partir de agora usam os verdes institucionais; as que já existem mantêm as cores.
> **Colunas novas (v3.10.0):** «No Estágio? (página)» (folha «Presenças Estágio», coluna Q) e «Imagem da Assinatura» (folha «Tomada Conhecimento», coluna J) acrescentam-se sozinhas no primeiro registo. Não pôr outras colunas à direita destas folhas.
>
> **Assinaturas e RGPD (v3.10.0):** as imagens são dados pessoais de alunos, quase todos menores. Ficam no Drive de quem implementou o script, numa pasta que só essa conta vê; a ligação na folha só abre para quem tiver acesso à pasta. Não partilhar a pasta nem a folha «Tomada Conhecimento» fora da escola, e apagar a pasta no fim do prazo de conservação que a escola definir. Se a pasta for apagada ou ficar no lixo, a turma cria outra na assinatura seguinte.

---

## 6️⃣ Professor — entrar de novo e atualizar as listas

1. `index.html` → entrar como professor (opcional: ☑️ «Manter sessão iniciada neste dispositivo», 7 dias)
2. Professor → o topo deve mostrar «Ligado ao Google Sheets · v3.11.1», **sem** avisos de segurança; o ⚙️ Gerir abre sem pedir senha
3. Em **cada turma**:
   - **Aulas → 👥 Alunos → 📥 Importar do Mestre** — troca os códigos antigos (4 dígitos aleatórios) pelo **nº de aluno**, na mesma linha (o histórico mantém-se); confirmar a lista
   - **Presenças → 👥 Alunos → 📥 Importar do Mestre** — o mesmo para o estágio
   - Alunos que não foram reconhecidos pelo nome: escrever o nº de aluno à mão na coluna do código
   - **📡 Publicar** (a folha «Configuração» passa ao formato em blocos e o Sheets fica no fuso de Lisboa)
4. **Aulas → 📊 Painel:** as marcações feitas nos telemóveis e no terminal aparecem com **🔄 Importar do Sheets** (e sozinhas, de 30 em 30 s, enquanto o Painel estiver aberto)
5. Os QR antigos com palavras-passe das aulas deixam de ser precisos: gerar QR novos se forem usados (o QR passa a publicar a configuração antes de ser criado)

---

## 7️⃣ Alunos

- Entram no `index.html` com o nº e a palavra-passe de sempre
- Nas aulas e no estágio **já não escrevem código nem palavra-passe**: são identificados pela conta
- Em computadores da escola, usar **🚪 Sair** no fim
- **Guia do Aluno:** imprimir o novo `Nexus_ESECCinfaesCTE_Guia_Aluno.pdf` (substitui o anterior) ou partilhar o link do `.html`

---

## 8️⃣ Verificação (smoke test)

- [ ] Mestre e turmas: o URL no navegador mostra v3.11.1 e `"seguranca":"ativa"`
- [ ] Login de professor e de aluno; na folha «Utilizadores», a palavra-passe dessas contas passou a `s1$…`
- [ ] Professor: topo sem avisos («Turma sem segredo de sessão» ou «Sessão não aceite» indicam um problema no passo 5)
- [ ] Aluno: aulas e estágio abrem **sem pedir código**; marcar presença → a linha no Sheets tem o nº e o nome completo do aluno
- [ ] Aluno com a palavra-passe igual ao nº: o `index.html` mostra o aviso «Recomendamos que a mudes»; 🔑 Mudar palavra-passe funciona e a antiga deixa de entrar
- [ ] 🚪 Sair → volta ao login; abrir o `Aluno.html` sem sessão leva ao login e regressa depois
- [ ] Terminal RFID: passar um cartão → presença registada; com uma `TERMINAL_KEY` errada → «Chave inválida»
- [ ] Mestre → folha «Log Acessos»: as linhas novas mostram `"pwd":"***"`, `"sessao":"***"` e `"chave":"***"`
- [ ] Aluno: em modo avião, marcar presença → 📤 no topo; ao religar a rede, sincroniza sozinho
- [ ] Aulas → 📊 Painel → 🔄 Importar do Sheets: aparecem as presenças marcadas nos telemóveis e no cartão
- [ ] Terminal em modo `aula`: um segundo toque mostra «Já registado»; sem sessão aberta hoje, «Sem aula aberta hoje.»
- [ ] Folha «Configuração» da turma: o JSON começa em A4 e B4 tem o número de blocos
- [ ] Pasta «Nexus Backups» do Drive: depois de `arquivarRegistosAgora`, o ficheiro «… — Arquivo de registos <ano>» (se havia linhas com mais de 60 dias)
- [ ] Separador do navegador com o «N» do NEXUS; index com o logótipo na pastilha branca e a fotografia no destaque; Professor e Aluno com o logótipo no topo e no ecrã inicial
- [ ] Professor → Aulas ou Estágio → 🖨️ Imprimir: cabeçalho e rodapé institucionais na pré-visualização
- [ ] Telemóvel → «Adicionar ao ecrã principal»: aparece o ícone da escola
- [ ] Professor: ⚙️ Gerir, 📊 Estatísticas e as áreas do professor abrem sem senha; em modo aluno (QR), mostram «Área reservada ao professor»
- [ ] Aluno: marcar entrada no estágio → a linha tem o «No Estágio?» decidido pelo servidor e a coluna «No Estágio? (página)»
- [ ] Aluno: assinar uma Tomada de Conhecimento → a coluna «Imagem da Assinatura» tem uma ligação do Drive que abre a imagem (com a conta do professor)
- [ ] Guia do terminal RFID: cabeçalho e rodapé na coluna do conteúdo; o firmware aparece com as linhas certas
- [ ] (Opcional) Mestre → folha «Log Acessos»: se chegarem pedidos com o token errado, aparecem como linhas `token-invalido`, sem o token

---

## 🆘 Resolução rápida

| Sintoma | Solução |
|---|---|
| Faixa vermelha «🔒 A tua sessão terminou…» | Sessão expirada ou anterior à v3.8.0 → **🔑 Entrar novamente** (os envios pendentes ficam guardados) |
| Faixa «⚠️ Esta turma ainda não tem a segurança configurada» | Falta a propriedade `NEXUS_SEGREDO` nessa turma → passo 5 |
| Professor: «Sessão não aceite por esta turma» | O `NEXUS_SEGREDO` não é o desta turma, ou a turma não está na folha «Turmas» com este URL → no Mestre, correr `mostrarSegredosTurmas`, corrigir, e entrar de novo |
| Login: «Segurança por configurar» | Falta correr `configurarSeguranca()` no Mestre (passo 2) |
| Login: «Página de login desatualizada» | Página antiga em cache → Ctrl+F5 ou 🧹 Resolver Problemas |
| Aluno: «Não estás na lista de alunos das aulas/de estágio» | O código desse aluno na lista do professor não é o nº dele → passo 6 e 📡 Publicar |
| Aluno: «Este registo não corresponde à tua conta» | Idem: a lista publicada tem esse aluno com outro código |
| Terminal: «Chave inválida» | `TERMINAL_KEY` diferente de `NEXUS_CHAVE_TERMINAL` (ou firmware v1.0) → passo 3 |
| Terminal: «Turma sem segredo» / «Segredo turma errado» | `NEXUS_SEGREDO` em falta ou errado na turma do aluno → passo 5 |
| Terminal parado e sem tempo para reprogramar | **Saída de emergência:** apagar a propriedade `NEXUS_CHAVE_TERMINAL` no Mestre (os terminais passam sem chave, com AVISO no «Log Acessos»); voltar a criá-la logo que possível |
| «Demasiadas tentativas falhadas» | Esperar 15 min **ou** correr `emergencyResetRateLimit()` no Mestre |
| «Servidor ocupado — tenta outra vez dentro de instantes.» | Muitas escritas ao mesmo tempo; as páginas já repetiram duas vezes. Tentar de novo; no Aluno, o envio fica na fila 📤 e segue sozinho |
| Terminal: «Sem aula aberta hoje.» | Abrir a sessão de hoje em 📝 Aulas → 📅 Sessões e 📡 Publicar |
| Professor recebe «Ação reservada ao professor.» | A sessão aberta é de aluno → 🚪 Sair e entrar com a conta de professor |
| Ecrã em branco / dados antigos após o deploy | `index.html` → **🧹 Resolver Problemas** → **Limpar Dados Locais e Cache** |
| Aviso «Backend vX ≠ app vY» no Professor | O Apps Script dessa turma (ou o Mestre) está desatualizado — colar o .gs novo → Nova versão |
| «🔒 Área reservada ao professor.» | A página está em modo aluno (QR) ou sem sessão de professor → 🚪 Sair e entrar com a conta de professor (já não há senhas locais) |
| «Imagem da Assinatura» com «Imagem por guardar: …» | O Drive não foi autorizado na turma → correr `configurarAssinaturas` no editor (passo 5); o registo da tomada de conhecimento ficou na mesma |
| «Imagem da Assinatura» com «Imagem recusada: …» | A página enviou outra coisa que não um PNG válido (página antiga em cache ou pedido forjado) → Ctrl+F5 e assinar de novo |
| Aluno: «Tipo de registo desconhecido.» | Página do estágio desatualizada → Ctrl+F5 ou 🧹 Resolver Problemas |
| Mestre: «URL do Sheets inválido» ou «A turma … não está na folha Turmas» ao criar alunos | Registar a turma na folha «Turmas» com o URL `…/exec`, ou criar os alunos com a turma ativa no Professor (leva o URL) |
| Mestre: «A turma … ainda tem N utilizador(es)» | Mudar esses utilizadores de turma ou removê-los antes de remover a turma |

**Segredo comprometido** (por exemplo, alguém copiou o registo de execução): correr `renovarSegredoMestre` no Mestre → todas as sessões deixam de valer → instalar de novo o `NEXUS_SEGREDO` de **todas** as turmas (o registo de execução mostra os novos) → todos entram outra vez. As palavras-passe e a chave do terminal mantêm-se. Para trocar só a chave do terminal: apagar `NEXUS_CHAVE_TERMINAL`, correr `configurarSeguranca()` e reprogramar os terminais.

**Voltar atrás (se algo correr mal):** em cada Apps Script, **Gerir implementações → ✏️ → Versão: escolher a anterior → Implementar** (o URL não muda); no GitHub, voltar a carregar os ficheiros da v3.7.1. O firmware v1.1 funciona com o Mestre antigo. **Atenção:**
- as palavras-passe já convertidas para `s1$…` não funcionam na v3.7.1 — escrever de novo essas palavras-passe em texto simples na folha «Utilizadores»;
- a configuração publicada em blocos não é lida pela v3.7.1 — depois de voltar atrás, o professor tem de 📡 Publicar outra vez;
- as colunas novas da v3.10.0 («No Estágio? (página)» e «Imagem da Assinatura») são ignoradas pelas versões anteriores; as imagens ficam no Drive.

---

## 🔑 Acesso às áreas de gestão

Desde a v3.10.0 não há senhas locais: o ⚙️ Gerir, as estatísticas, o sorteio e as áreas do professor abrem com a **sessão de professor** do login do index (assinada pelo Mestre). As ações de gestão também são recusadas pelo servidor a quem não tiver essa sessão.

---

## ⏭️ Próximos passos

O React embebido, a identidade e as melhorias das ferramentas ficaram feitos no Perfboard v4.0 e no Esquemas v2.0. Seguem-se a vista de pinagem, o «Esquema → Perfboard» e a seleção múltipla.

---

**ES/3 Prof. Dr. Flávio F. Pinto Resende · Curso Profissional EAC**
**Desenvolvido por Avelino A. Colaço**
