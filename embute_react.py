#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════════════════════════════════════════
# embute_react.py — põe o React dentro de uma ferramenta React do NEXUS (Perfboard Designer ou Esquemas
# de Ligação), para a página arrancar sem Internet.
#
# Troca as duas etiquetas <script src="https://cdnjs.cloudflare.com/…"> pelo conteúdo dos ficheiros
# react.production.min.js e react-dom.production.min.js da versão 18.2.0 (pacotes npm react e react-dom,
# pasta umd/), sem os alterar. Não mexe em mais nada da página: o programa continua a ser compilado com o
# compila_ferramenta.py, que só reescreve o <script> da aplicação.
#
# Uso:  python3 -I embute_react.py <ferramenta.html> <pasta-do-react>
#   <ferramenta.html>   Nexus_ESECCinfaesCTE_Perfboard.html ou Nexus_ESECCinfaesCTE_Esquemas.html (reescrito no lugar)
#   <pasta-do-react>    pasta com react.production.min.js, react-dom.production.min.js e LICENSE
#
# Segurança: os dois ficheiros são conferidos pelo resumo SHA-256 dos originais da versão 18.2.0; se não
# coincidirem, nada é escrito. Pode correr-se mais de uma vez: se o React já estiver embebido, confere-o
# e volta a escrevê-lo.
# ════════════════════════════════════════════════════════════════════════════════════════════════════
import hashlib, os, re, sys

VERSAO = "18.2.0"
# resumos SHA-256 dos ficheiros umd/ dos pacotes npm react@18.2.0 e react-dom@18.2.0
ESPERADO = {
    "react": ("react.production.min.js", "4b4969fa4ef3594324da2c6d78ce8766fbbc2fd121fff395aedf997db0a99a06"),
    "react-dom": ("react-dom.production.min.js", "21758ed084cd0e37e735722ee4f3957ea960628a29dfa6c3ce1a1d47a2d6e4f7"),
}

if len(sys.argv) != 3:
    sys.exit("uso: embute_react.py <ferramenta.html> <pasta-do-react>")
HTML, PASTA = sys.argv[1:3]

codigo = {}
for lib, (ficheiro, resumo) in ESPERADO.items():
    caminho = os.path.join(PASTA, ficheiro)
    if not os.path.isfile(caminho):
        sys.exit(f"ERRO: falta {caminho}")
    dados = open(caminho, "rb").read()
    obtido = hashlib.sha256(dados).hexdigest()
    if obtido != resumo:
        sys.exit(f"ERRO: {ficheiro} não é o da versão {VERSAO} (SHA-256 {obtido}, esperado {resumo})")
    texto = dados.decode("utf-8")
    # dentro de um <script>, estas sequências fechariam ou baralhariam a etiqueta
    if re.search(r"</script", texto, re.I) or "<!--" in texto:
        sys.exit(f"ERRO: {ficheiro} tem «</script» ou «<!--» e não pode ser embebido tal como está")
    codigo[lib] = texto.strip("\n")

licenca = os.path.join(PASTA, "LICENSE")
if not os.path.isfile(licenca):
    sys.exit(f"ERRO: falta {licenca} (a licença MIT do React acompanha o código)")
texto_licenca = open(licenca, encoding="utf-8").read().strip()
if "--" in texto_licenca or "MIT License" not in texto_licenca:
    sys.exit("ERRO: o ficheiro LICENSE não é o esperado")

html = open(HTML, encoding="utf-8").read()
MARCA_INI = "<!-- React embebido: início -->"
MARCA_FIM = "<!-- React embebido: fim -->"

bloco = [MARCA_INI,
         f"<!-- React {VERSAO} e ReactDOM {VERSAO}: ficheiros umd/ dos pacotes npm react e react-dom, sem alterações.",
         "Embebidos para a página arrancar sem Internet (embute_react.py). Licença:",
         "",
         texto_licenca,
         "-->"]
for lib, (ficheiro, resumo) in ESPERADO.items():
    bloco.append(f'<script data-nexus-lib="{lib}@{VERSAO}" data-sha256="{resumo}">')
    bloco.append(codigo[lib])
    bloco.append("</script>")
bloco.append(MARCA_FIM)
bloco = "\n".join(bloco)

if MARCA_INI in html:
    # já embebido: troca-se o bloco inteiro pelo que foi conferido agora
    if html.count(MARCA_INI) != 1 or html.count(MARCA_FIM) != 1:
        sys.exit("ERRO: as marcas do React embebido não estão como o esperado")
    i, j = html.index(MARCA_INI), html.index(MARCA_FIM) + len(MARCA_FIM)
    novo = html[:i] + bloco + html[j:]
    estado = "já estava embebido; conferido e reescrito"
else:
    cdn = {lib: re.compile(r'<script\b[^>]*\bsrc="https://cdnjs\.cloudflare\.com/ajax/libs/' + re.escape(lib) + "/"
                           + re.escape(VERSAO) + "/umd/" + re.escape(f) + r'"[^>]*>\s*</script>')
           for lib, (f, _) in ESPERADO.items()}
    achados = {lib: cdn[lib].findall(html) for lib in cdn}
    if any(len(a) != 1 for a in achados.values()):
        sys.exit("ERRO: a página não tem exatamente uma etiqueta <script src> do cdnjs para o react "
                 f"e outra para o react-dom, versão {VERSAO}")
    m1, m2 = cdn["react"].search(html), cdn["react-dom"].search(html)
    if not (m1.end() <= m2.start() and html[m1.end():m2.start()].strip() == ""):
        sys.exit("ERRO: as duas etiquetas do React não estão seguidas, pela ordem react, react-dom")
    novo = html[:m1.start()] + bloco + html[m2.end():]
    estado = "embebido"

if "cdnjs.cloudflare.com" in novo:
    sys.exit("ERRO: a página continua a pedir ficheiros ao cdnjs")
open(HTML, "w", encoding="utf-8").write(novo)
print(f"{HTML}: React {VERSAO} {estado} ({len(codigo['react'])} + {len(codigo['react-dom'])} caracteres; "
      f"a página passa de {len(html.encode('utf-8'))} para {len(novo.encode('utf-8'))} bytes)")
