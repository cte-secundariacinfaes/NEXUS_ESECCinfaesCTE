#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════════════════════════════════════════
# compila_ferramenta.py — compila uma ferramenta React do NEXUS (Perfboard Designer ou Esquemas de Ligação)
#
# Pipeline do projeto: JSX → (tira o «import … from "react"», «export default» → const) → JSX compilado
# para React.createElement → HTML autocontido (o invólucro é o HTML atual da ferramenta, só muda o <script>).
#
# Uso:  python3 -I compila_ferramenta.py <fonte.jsx> <ferramenta.html> <NomeDoComponente> [--babel]
#   <fonte.jsx>         perfboard-designer.jsx (PerfboardDesigner) ou schematic-designer.jsx (SchematicDesigner)
#   <ferramenta.html>   Nexus_ESECCinfaesCTE_Perfboard.html ou Nexus_ESECCinfaesCTE_Esquemas.html (reescrito no lugar)
#   --babel             compila com o Babel (@babel/preset-react, como nas versões até à v3.0/v1.2), se estiver
#                       instalado em ./node_modules; por omissão usa o TypeScript (tsc, jsx: react), que dá o mesmo
#                       programa (confirmado por comparação das árvores sintáticas na reconstrução de 28.11.2026).
# ════════════════════════════════════════════════════════════════════════════════════════════════════
import os, re, shutil, subprocess, sys, tempfile

if len(sys.argv) not in (4, 5):
    sys.exit("uso: compila_ferramenta.py <fonte.jsx> <ferramenta.html> <NomeDoComponente> [--babel]")
FONTE, HTML, COMP = sys.argv[1:4]
BABEL = len(sys.argv) == 5 and sys.argv[4] == "--babel"

jsx = open(FONTE, encoding="utf-8").read()
IMPORT = 'import { useState, useRef, useCallback, useEffect, useMemo } from "react";\n'
if jsx.count(IMPORT) != 1:
    sys.exit("ERRO: a fonte tem de começar pelo import de useState, useRef, useCallback, useEffect e useMemo")
if jsx.count(f"export default function {COMP}(") != 1:
    sys.exit(f"ERRO: falta «export default function {COMP}(»")

tmp = tempfile.mkdtemp(prefix="nexus_ferramenta_")
try:
    if BABEL:
        pre = jsx.replace(IMPORT, "").replace(f"export default function {COMP}(", f"const {COMP} = function {COMP}(")
        pre = "const { useState, useRef, useCallback, useEffect, useMemo } = React;\n" + pre
        ent = os.path.join(tmp, "entrada.jsx"); sai = os.path.join(tmp, "saida.js")
        open(ent, "w", encoding="utf-8").write(pre)
        r = subprocess.run(["./node_modules/.bin/babel", ent, "--out-file", sai, "--presets=@babel/preset-react"], capture_output=True, text=True)
        if r.returncode:
            sys.exit("ERRO no Babel:\n" + r.stderr)
        js = open(sai, encoding="utf-8").read()
    else:
        tsc = shutil.which("tsc") or os.path.expanduser("~/.npm-global/bin/tsc")
        ent = os.path.join(tmp, "fonte.jsx")
        open(ent, "w", encoding="utf-8").write(jsx)
        r = subprocess.run([tsc, "--allowJs", "--jsx", "react", "--target", "esnext", "--module", "esnext",
                            "--moduleResolution", "bundler", "--skipLibCheck", "--outDir", tmp, ent], capture_output=True, text=True)
        js = open(os.path.join(tmp, "fonte.js"), encoding="utf-8").read() if os.path.exists(os.path.join(tmp, "fonte.js")) else ""
        if not js:
            sys.exit("ERRO no TypeScript:\n" + r.stdout + r.stderr)
        js = js.replace(IMPORT, "const { useState, useRef, useCallback, useEffect, useMemo } = React;\n", 1)
        if js.count(f"export default function {COMP}(") != 1:
            sys.exit("ERRO: o compilado não tem a declaração do componente")
        js = js.replace(f"export default function {COMP}(", f"const {COMP} = function {COMP}(", 1)
        # o fim da função passa a fim de expressão: acrescenta-se o «;» depois da chaveta que a fecha
        i = js.index(f"const {COMP} = function {COMP}(")
        nivel, j, dentro = 0, js.index("{", js.index(")", i)), None
        # percorre a função a contar chavetas fora de cadeias, modelos e comentários
        k = j; n = len(js); pilha = []
        while k < n:
            c = js[k]
            if c in "\"'`":
                q = c; k += 1
                while k < n and js[k] != q:
                    if js[k] == "\\": k += 1
                    elif q == "`" and js[k] == "$" and k + 1 < n and js[k + 1] == "{":
                        # expressões dentro de modelos: conta-se até fechar
                        prof = 1; k += 2
                        while k < n and prof:
                            if js[k] == "{": prof += 1
                            elif js[k] == "}": prof -= 1
                            k += 1
                        continue
                    k += 1
            elif c == "/" and js[k + 1:k + 2] == "/":
                k = js.index("\n", k)
            elif c == "/" and js[k + 1:k + 2] == "*":
                k = js.index("*/", k) + 1
            elif c == "{":
                nivel += 1
            elif c == "}":
                nivel -= 1
                if nivel == 0:
                    break
            k += 1
        js = js[:k + 1] + ";" + js[k + 1:]

    html = open(HTML, encoding="utf-8").read()
    scripts = [m for m in re.finditer(r"<script>([\s\S]*?)</script>", html)]
    alvo = [m for m in scripts if f"ReactDOM.createRoot(document.getElementById('root')).render(React.createElement({COMP}));" in m.group(1)]
    if len(alvo) != 1:
        sys.exit("ERRO: o HTML não tem exatamente um <script> da aplicação")
    m = alvo[0]
    MONTAGEM = f"\nReactDOM.createRoot(document.getElementById('root')).render(React.createElement({COMP}));\n"
    novo = html[:m.start(1)] + "\n" + js.strip() + "\n" + MONTAGEM + html[m.end(1):]
    open(HTML, "w", encoding="utf-8").write(novo)
    print(f"{HTML}: compilado com {'Babel' if BABEL else 'TypeScript'} a partir de {FONTE} ({len(js)} caracteres)")
finally:
    shutil.rmtree(tmp, ignore_errors=True)
