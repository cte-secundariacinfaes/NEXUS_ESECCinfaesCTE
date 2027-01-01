#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════════════════════════════════════════
# embute_identidade.py — põe as letras, o logótipo e os banners da escola dentro de uma ferramenta React do
# NEXUS (Perfboard Designer ou Esquemas de Ligação), para a página e a folha impressa não dependerem da rede.
#
# Acrescenta à página um bloco com:
#   <style id="nexus-letras">      DM Sans e JetBrains Mono (@font-face com o ficheiro embebido)
#   <script type="application/json" id="nexus-identidade">   logótipo e banners A4 (data:…), lidos pelo programa
# e retira as ligações ao Google Fonts. Não mexe em mais nada: o programa continua a ser compilado com o
# compila_ferramenta.py e o React continua a ser embebido com o embute_react.py.
#
# Uso:  python3 -I embute_identidade.py <ferramenta.html> <pasta-da-identidade>
#   <ferramenta.html>        Nexus_ESECCinfaesCTE_Perfboard.html ou Nexus_ESECCinfaesCTE_Esquemas.html (reescrito no lugar)
#   <pasta-da-identidade>    pasta com os ficheiros indicados em ESPERADO (identidade-ferramentas/)
#
# Segurança: cada ficheiro é conferido pelo resumo SHA-256; se algum não coincidir, nada é escrito. Pode
# correr-se mais de uma vez: se o bloco já existir, é substituído pelo que foi conferido agora.
# ════════════════════════════════════════════════════════════════════════════════════════════════════
import base64, hashlib, json, os, re, sys

# As letras são as dos pacotes npm @fontsource-variable/dm-sans e @fontsource-variable/jetbrains-mono 6.0.2
# (subconjunto latino, eixo do peso). As imagens são as que o Professor e os manuais já usam (v3.9.0).
ESPERADO = {
    "dm-sans-latin-wght-normal.woff2": "1bb6b63b6ed0c19c6409557d6c926b6f391f8b17a0d1fcf26e8635d69433f876",
    "jetbrains-mono-latin-wght-normal.woff2": "71994b58182d2fc513ba3b7b540a23e4c9b27f75012c14c330229ee7ad0f228a",
    "logotipo_escola_96.png": "da63f204d6bec5250395f522f39942a5b93dab5bae728c38222bd690b118a80d",
    "banner_cabecalho_a4.jpg": "ce38e5a698e55dce7d9ac3a9065ca4fc0b906bc31ed4a69ad4dc338972f67d80",
    "banner_rodape_a4.jpg": "57462cced86891e0d156cfa1c04eae214b5d22be988cd275fd05e54b723e7087",
}

if len(sys.argv) != 3:
    sys.exit("uso: embute_identidade.py <ferramenta.html> <pasta-da-identidade>")
HTML, PASTA = sys.argv[1:3]

b64 = {}
for ficheiro, resumo in ESPERADO.items():
    caminho = os.path.join(PASTA, ficheiro)
    if not os.path.isfile(caminho):
        sys.exit(f"ERRO: falta {caminho}")
    dados = open(caminho, "rb").read()
    obtido = hashlib.sha256(dados).hexdigest()
    if obtido != resumo:
        sys.exit(f"ERRO: {ficheiro} não é o esperado (SHA-256 {obtido}, esperado {resumo})")
    b64[ficheiro] = base64.b64encode(dados).decode("ascii")


def letra(familia, pesos, ficheiro):
    return (f'@font-face{{font-family:"{familia}";font-style:normal;font-weight:{pesos};font-display:block;'
            f'src:url(data:font/woff2;base64,{b64[ficheiro]}) format("woff2")}}')


imagens = json.dumps({
    "logotipo": "data:image/png;base64," + b64["logotipo_escola_96.png"],
    "cabecalho": "data:image/jpeg;base64," + b64["banner_cabecalho_a4.jpg"],
    "rodape": "data:image/jpeg;base64," + b64["banner_rodape_a4.jpg"],
}, separators=(",", ":"))

MARCA_INI = "<!-- Identidade embebida: início -->"
MARCA_FIM = "<!-- Identidade embebida: fim -->"
bloco = "\n".join([
    MARCA_INI,
    "<!-- Letras: DM Sans (Copyright 2014 The DM Sans Project Authors, https://github.com/googlefonts/dm-fonts) e",
    "JetBrains Mono (Copyright 2020 The JetBrains Mono Project Authors, https://github.com/JetBrains/JetBrainsMono),",
    "ambas com a SIL Open Font License 1.1 (https://openfontlicense.org), ficheiros sem alterações. Imagens: logótipo e",
    "banners institucionais da ES/3 Prof. Dr. Flávio F. Pinto Resende. Embebidos com o embute_identidade.py. -->",
    '<style id="nexus-letras">',
    letra("DM Sans", "100 1000", "dm-sans-latin-wght-normal.woff2"),
    letra("JetBrains Mono", "100 800", "jetbrains-mono-latin-wght-normal.woff2"),
    "</style>",
    f'<script type="application/json" id="nexus-identidade">{imagens}</script>',
    MARCA_FIM,
])

html = open(HTML, encoding="utf-8").read()
antes = len(html.encode("utf-8"))
if MARCA_INI in html:
    # já embebida: troca-se o bloco inteiro pelo que foi conferido agora
    if html.count(MARCA_INI) != 1 or html.count(MARCA_FIM) != 1:
        sys.exit("ERRO: as marcas da identidade embebida não estão como o esperado")
    i, j = html.index(MARCA_INI), html.index(MARCA_FIM) + len(MARCA_FIM)
    html = html[:i] + bloco + html[j:]
    estado = "já estava embebida; conferida e reescrita"
else:
    # entra no lugar das ligações ao Google Fonts ou, se não as houver, no fim do <head>
    ligacao = re.compile(r'<link\b[^>]*\bhref="https://fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>\n?')
    primeira = ligacao.search(html)
    sitio = primeira.start() if primeira else html.find("</head>")
    if sitio < 0:
        sys.exit("ERRO: a página não tem <head>")
    html = html[:sitio] + bloco + "\n" + ligacao.sub("", html[sitio:])
    estado = "embebida"

if re.search(r"fonts\.(?:googleapis|gstatic)\.com", html):
    sys.exit("ERRO: a página continua a pedir letras ao Google Fonts")
open(HTML, "w", encoding="utf-8").write(html)
print(f"{HTML}: identidade {estado} (a página passa de {antes} para {len(html.encode('utf-8'))} bytes)")
