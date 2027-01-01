import { useState, useRef, useCallback, useEffect, useMemo } from "react";

// ═══════════════════════════════════════════════════════════════════
// PERFBOARD DESIGNER v4.1 — Nexus ESECCinfãesCTE
// ES/3 Prof. Dr. Flávio F. Pinto Resende — Cinfães · Autor: Avelino A. Colaço
//
// Fonte do Nexus_ESECCinfaesCTE_Perfboard.html. Compila-se com
//   python3 -I compila_ferramenta.py perfboard-designer.jsx Nexus_ESECCinfaesCTE_Perfboard.html PerfboardDesigner
// O React 18.2.0 (embute_react.py) e as letras, o logótipo e os banners da escola (embute_identidade.py) ficam
// dentro da página: o programa e a folha impressa não precisam de Internet.
// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════════
const HS = 22,
  HR = 3.2,
  PR = 5.5,
  BP = 22;

// Versão do programa e do formato dos ficheiros de projeto (o formato 4 lê o 3)
const VERSAO = "4.1";
const VERSAO_FORMATO = 4;
// Limites do zoom, iguais nos botões, na roda do rato e na pinça
const ZOOM_MIN = 0.2,
  ZOOM_MAX = 3;
// Bancada: altura do título de cada placa, intervalo entre a frente e o verso, e o que fica sempre à vista ao
// deslocar (em píxeis). Abaixo desta largura de ecrã, o painel abre por cima da placa.
const TITULO_PLACA = 28,
  INTERVALO_PLACAS = 28,
  MIN_A_VISTA = 64;
const ECRA_ESTREITO = "(max-width: 899px)";
// Limites das placas (os do criador de placas) e dos textos
const COLS_MIN = 2,
  COLS_MAX = 80,
  LINHAS_MIN = 2,
  LINHAS_MAX = 50;
const MAX_NOME = 80,
  MAX_ETIQUETA = 40,
  MAX_TEXTO = 60,
  MAX_COMPONENTES = 20000;
// Cópia automática: de 30 em 30 segundos, enquanto houver alterações por guardar
const INTERVALO_COPIA_MS = 30000;
// Placas perfuradas: as colunas e as linhas são as dos kits de placas de dupla face à venda (168, 240, 280, 432 e 806
// furos). Noutras placas a furação pode ser diferente: cria-se uma com «Nova».
const PERFBOARDS = [
  {
    id: "kit2x8",
    label: "2×8 cm",
    cols: 28,
    rows: 6,
    type: "perfboard",
  },
  {
    id: "kit3x7",
    label: "3×7 cm",
    cols: 24,
    rows: 10,
    type: "perfboard",
  },
  {
    id: "kit4x6",
    label: "4×6 cm",
    cols: 20,
    rows: 14,
    type: "perfboard",
  },
  {
    id: "kit5x7",
    label: "5×7 cm",
    cols: 24,
    rows: 18,
    type: "perfboard",
  },
  {
    id: "kit7x9",
    label: "7×9 cm",
    cols: 31,
    rows: 26,
    type: "perfboard",
  },
];
// As placas até à v3.1, com furos a mais: só para abrir os projetos feitos nelas
const PERFBOARDS_V3 = [
  {
    id: "p2x8",
    label: "2×8 cm antiga",
    cols: 30,
    rows: 7,
    type: "perfboard",
  },
  {
    id: "p3x7",
    label: "3×7 cm antiga",
    cols: 26,
    rows: 11,
    type: "perfboard",
  },
  {
    id: "p4x6",
    label: "4×6 cm antiga",
    cols: 22,
    rows: 15,
    type: "perfboard",
  },
  {
    id: "p5x7",
    label: "5×7 cm antiga",
    cols: 26,
    rows: 19,
    type: "perfboard",
  },
  {
    id: "p7x9",
    label: "7×9 cm antiga",
    cols: 34,
    rows: 26,
    type: "perfboard",
  },
];
// Breadboards: as linhas são as de uma breadboard verdadeira, de cima para baixo. As calhas de alimentação vão a
// todo o comprimento, com os furos em grupos de 5; as colunas a–e e f–j são tiras de 5 furos ligados; entre o e e o
// f há 7,62 mm (o canal). «null» é uma linha sem furos.
const LINHAS_BB = [
  "+",
  "−",
  null,
  "j",
  "i",
  "h",
  "g",
  "f",
  null,
  null,
  "e",
  "d",
  "c",
  "b",
  "a",
  null,
  "+",
  "−",
];
const breadboard = (id, label, cols) => ({
  id,
  label,
  cols,
  rows: LINHAS_BB.length,
  type: "breadboard",
  modelo: "tiras",
});
const BREADBOARDS = [
  breadboard("bb400", "Breadboard de 400 pontos", 30),
  breadboard("bb830", "Breadboard de 830 pontos", 63),
];
// As breadboards até à v3.1, que não correspondiam às verdadeiras: só para abrir os projetos feitos nelas
const BREADBOARDS_V3 = [
  {
    id: "bb_half",
    label: "Breadboard antiga, pequena",
    cols: 30,
    rows: 14,
    type: "breadboard",
    powerRows: [0, 1, 12, 13],
    gapAfterRow: 6,
    groupSize: 5,
  },
  {
    id: "bb_full",
    label: "Breadboard antiga, grande",
    cols: 63,
    rows: 14,
    type: "breadboard",
    powerRows: [0, 1, 12, 13],
    gapAfterRow: 6,
    groupSize: 5,
  },
];
const ALL_BOARDS = [...PERFBOARDS, ...BREADBOARDS];
const PLACAS_DO_PROGRAMA = [...ALL_BOARDS, ...PERFBOARDS_V3, ...BREADBOARDS_V3];
const COLORS = [
  "#e74c3c",
  "#3498db",
  "#2ecc71",
  "#f39c12",
  "#9b59b6",
  "#1abc9c",
  "#e67e22",
  "#ecf0f1",
  "#34495e",
  "#e91e63",
];
const NOMES_DAS_CORES = {
  "#e74c3c": "Vermelho",
  "#3498db": "Azul",
  "#2ecc71": "Verde",
  "#f39c12": "Amarelo",
  "#9b59b6": "Roxo",
  "#1abc9c": "Turquesa",
  "#e67e22": "Laranja",
  "#ecf0f1": "Branco",
  "#34495e": "Cinzento-escuro",
  "#e91e63": "Rosa",
};
const nomeDaCor = (cor) => NOMES_DAS_CORES[String(cor).toLowerCase()] || String(cor);
// Ferramentas, pela ordem do painel: nome, tecla de atalho e a dica que aparece na barra de estado
// As indicações falam do rato e do teclado; num ecrã tátil dizem «toque» e não citam teclas
const ECRA_TATIL = window.matchMedia("(pointer: coarse)").matches;
const indica = (texto) =>
  ECRA_TATIL
    ? texto
        .replace(/, (R roda|Escape cancela)/g, "")
        .replace(/clique/g, "toque")
        .replace(/Clique/g, "Toque")
    : texto;
const DICA_2T = "clique no furo de partida e depois no de chegada";
const DICA_CANTO = "clique no furo do canto superior esquerdo, R roda";
const DICA_POLOS = "clique no furo do ânodo (+) e depois no do cátodo (−)";
const TOOLS = [
  {
    id: "select",
    label: "Selecionar",
    tecla: "v",
    dica: "clique num componente, arraste para o mudar de sítio, R roda, duplo clique edita o texto",
  },
  { id: "pan", label: "Deslocar", tecla: "h", dica: "arraste para deslocar a placa na bancada" },
  {
    id: "eraser",
    label: "Borracha",
    tecla: "e",
    dica: "clique apaga um componente, arrastar apaga tudo por onde passa",
  },
  { id: "wire", label: "Fio", tecla: "1", dica: DICA_2T },
  {
    id: "rail",
    label: "Barramento",
    tecla: "2",
    dica: "clique no primeiro e no último furo da linha ou da coluna",
  },
  { id: "jumper", label: "Ponte", tecla: "3", dica: DICA_2T },
  { id: "resistor", label: "Resistência", tecla: "4", dica: DICA_2T },
  { id: "capacitor", label: "Condensador", tecla: "5", dica: DICA_2T },
  { id: "led", label: "LED", tecla: "6", dica: DICA_POLOS },
  { id: "diode", label: "Díodo", tecla: "7", dica: DICA_POLOS },
  { id: "ic", label: "Integrado", tecla: "8", dica: DICA_CANTO },
  { id: "header", label: "Pinos", tecla: "9", dica: "clique no furo do primeiro pino, R roda" },
  {
    id: "terminal",
    label: "Terminais",
    tecla: "x",
    dica: "clique no furo do pino da esquerda ou de cima, R roda",
  },
  { id: "label", label: "Etiqueta", tecla: "t", dica: "clique no furo por baixo do texto" },
  { id: "library", label: "Biblioteca", tecla: "0", dica: DICA_CANTO },
];
// Ordem dos componentes na lista de material
const ORDEM_MATERIAL = [
  "library",
  "ic",
  "resistor",
  "capacitor",
  "led",
  "diode",
  "header",
  "terminal",
  "wire",
  "jumper",
  "rail",
];
// O que se sugere no campo do valor
const EXEMPLOS = {
  resistor: "Ex.: 220 Ω",
  capacitor: "Ex.: 100 nF",
  led: "Ex.: vermelho, 5 mm",
  diode: "Ex.: 1N4148",
  ic: "Ex.: NE555",
  library: "Ex.: ATmega328P",
};
// Nomes dos componentes na folha impressa e na barra de estado
const NOMES = {
  wire: "Fio",
  rail: "Barramento",
  jumper: "Ponte",
  resistor: "Resistência",
  capacitor: "Condensador",
  led: "LED",
  diode: "Díodo",
  ic: "Integrado",
  header: "Barra de pinos",
  terminal: "Bloco de terminais",
  library: "Componente",
  label: "Etiqueta",
};

// ─── Biblioteca predefinida ───
// Medidas reais, em furos de 2,54 mm. «pre» é a letra da referência (U1, S1, Y1…); «filas» diz que os pinos estão em
// duas filas, com a distância entre elas à escolha; cada pino leva o nome que tem no componente.
// Orientação: o que fica em cima no componente (chanfro, USB ou antena) fica à esquerda na placa.
const duasFilas = (deBaixo, deCima, h) => [
  ...deBaixo.map((n, c) => ({ r: h - 1, c, n })),
  ...deCima.map((n, c) => ({ r: 0, c, n })),
];
const umaFila = (nomes) => nomes.map((n, c) => ({ r: 0, c, n }));
const numeros = (de, ate) =>
  Array.from({ length: Math.abs(ate - de) + 1 }, (_, i) => String(de + (ate > de ? i : -i)));
// Pinos de um DIP com o chanfro à esquerda: o 1 em baixo à esquerda, e a contagem contrária aos ponteiros do relógio
const pinosDIP = (porLado, h) => duasFilas(numeros(1, porLado), numeros(2 * porLado, porLado + 1), h);
const dip = (n, h, nome) => ({
  id: `dip${n}_${h}`,
  name: nome || `DIP-${n}`,
  cat: "Integrados",
  w: n / 2,
  h,
  bodyColor: "#1a1a2e",
  pre: "U",
  filas: true,
  chanfro: true,
  pins: pinosDIP(n / 2, h),
});
const fila = (id, name, cat, pre, bodyColor, nomes) => ({
  id,
  name,
  cat,
  w: nomes.length,
  h: 1,
  bodyColor,
  pre,
  pins: umaFila(nomes),
});
const lista = (texto) => texto.split(" ");
const PRESET_LIBRARY = [
  dip(8, 4),
  dip(14, 4),
  dip(16, 4),
  dip(18, 4),
  dip(20, 4),
  dip(28, 4, "DIP-28 estreito"),
  dip(28, 7, "DIP-28 largo"),
  dip(40, 7),
  {
    id: "nano_real",
    name: "Arduino Nano",
    cat: "Microcontroladores",
    w: 15,
    h: 7,
    bodyColor: "#00607a",
    pre: "U",
    filas: true,
    pins: duasFilas(
      lista("D13 3V3 REF A0 A1 A2 A3 A4 A5 A6 A7 5V RST GND VIN"),
      lista("D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 GND RST RX0 TX1"),
      7,
    ),
  },
  {
    id: "esp32_30",
    name: "ESP32 DevKit V1 (30 pinos)",
    cat: "Microcontroladores",
    w: 15,
    h: 11,
    bodyColor: "#3a3a44",
    pre: "U",
    filas: true,
    pins: duasFilas(
      lista("EN VP VN D34 D35 D32 D33 D25 D26 D27 D14 D12 D13 GND VIN"),
      lista("D23 D22 TX0 RX0 D21 D19 D18 D5 TX2 RX2 D4 D2 D15 GND 3V3"),
      11,
    ),
  },
  {
    id: "esp32_38",
    name: "ESP32 DevKitC (38 pinos)",
    cat: "Microcontroladores",
    w: 19,
    h: 11,
    bodyColor: "#3a3a44",
    pre: "U",
    filas: true,
    pins: duasFilas(
      lista("3V3 EN VP VN IO34 IO35 IO32 IO33 IO25 IO26 IO27 IO14 IO12 GND IO13 D2 D3 CMD 5V"),
      lista("GND IO23 IO22 TX RX IO21 GND IO19 IO18 IO5 IO17 IO16 IO4 IO0 IO2 IO15 D1 D0 CLK"),
      11,
    ),
  },
  fila(
    "uno_potencia",
    "UNO: alimentação",
    "Arduino UNO, por barras",
    "J",
    "#006d77",
    lista("NC IOREF RST 3V3 5V GND GND VIN"),
  ),
  fila(
    "uno_analogicos",
    "UNO: analógicos",
    "Arduino UNO, por barras",
    "J",
    "#006d77",
    lista("A0 A1 A2 A3 A4 A5"),
  ),
  fila(
    "uno_digitais_0",
    "UNO: digitais 0 a 7",
    "Arduino UNO, por barras",
    "J",
    "#006d77",
    lista("D0 D1 D2 D3 D4 D5 D6 D7"),
  ),
  fila(
    "uno_digitais_8",
    "UNO: digitais 8 a 13",
    "Arduino UNO, por barras",
    "J",
    "#006d77",
    lista("D8 D9 D10 D11 D12 D13 GND REF SDA SCL"),
  ),
  fila("rele_3", "Módulo de relé (3 pinos)", "Módulos", "K", "#2244aa", lista("VCC GND IN")),
  fila("oled_4", "OLED I2C (4 pinos)", "Módulos", "U", "#111111", lista("GND VCC SCL SDA")),
  fila("to220_7805", "Regulador 7805", "Potência", "U", "#333333", lista("IN GND OUT")),
  {
    id: "trimmer",
    name: "Potenciómetro de ajuste",
    cat: "Passivos",
    w: 3,
    h: 2,
    bodyColor: "#4466aa",
    pre: "RV",
    pins: [
      { r: 1, c: 0, n: "1" },
      { r: 0, c: 1, n: "2" },
      { r: 1, c: 2, n: "3" },
    ],
  },
  {
    id: "cristal_hc49",
    name: "Cristal HC-49",
    cat: "Passivos",
    w: 3,
    h: 1,
    bodyColor: "#8a8a8a",
    pre: "Y",
    pins: [
      { r: 0, c: 0, n: "1" },
      { r: 0, c: 2, n: "2" },
    ],
  },
  {
    // as pernas frente a frente, uma de cada lado do canal (1 e 2, 3 e 4), estão ligadas por dentro
    id: "botao_6x6",
    name: "Botão de 6×6 mm",
    cat: "Interface",
    w: 3,
    h: 4,
    bodyColor: "#555555",
    pre: "S",
    pins: [
      { r: 0, c: 0, n: "1" },
      { r: 3, c: 0, n: "2" },
      { r: 0, c: 2, n: "3" },
      { r: 3, c: 2, n: "4" },
    ],
  },
  fila("sip6n", "SIP-6", "Genérico", "J", "#444444", numeros(1, 6)),
  fila("sip8n", "SIP-8", "Genérico", "J", "#444444", numeros(1, 8)),
];
const ehDoPrograma = (id) =>
  PRESET_LIBRARY.some((e) => e.id === id) || BIBLIOTECA_V3.some((e) => e.id === id);
// As pegadas até à v3.1, com as filas coladas: só para abrir os projetos antigos tal como foram desenhados
const BIBLIOTECA_V3 = [
  {
    id: "dip8",
    name: "DIP-8",
    cat: "Integrados",
    w: 4,
    h: 2,
    bodyColor: "#1a1a2e",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
      {
        r: 0,
        c: 2,
      },
      {
        r: 0,
        c: 3,
      },
      {
        r: 1,
        c: 0,
      },
      {
        r: 1,
        c: 1,
      },
      {
        r: 1,
        c: 2,
      },
      {
        r: 1,
        c: 3,
      },
    ],
  },
  {
    id: "dip14",
    name: "DIP-14",
    cat: "Integrados",
    w: 7,
    h: 2,
    bodyColor: "#1a1a2e",
    pins: Array.from(
      {
        length: 14,
      },
      (_, i) =>
        i < 7
          ? {
              r: 0,
              c: i,
            }
          : {
              r: 1,
              c: i - 7,
            },
    ),
  },
  {
    id: "dip16",
    name: "DIP-16",
    cat: "Integrados",
    w: 8,
    h: 2,
    bodyColor: "#1a1a2e",
    pins: Array.from(
      {
        length: 16,
      },
      (_, i) =>
        i < 8
          ? {
              r: 0,
              c: i,
            }
          : {
              r: 1,
              c: i - 8,
            },
    ),
  },
  {
    id: "dip28",
    name: "DIP-28",
    cat: "Integrados",
    w: 14,
    h: 2,
    bodyColor: "#1a1a2e",
    pins: Array.from(
      {
        length: 28,
      },
      (_, i) =>
        i < 14
          ? {
              r: 0,
              c: i,
            }
          : {
              r: 1,
              c: i - 14,
            },
    ),
  },
  {
    id: "arduino_nano",
    name: "Arduino Nano",
    cat: "Microcontroladores",
    w: 15,
    h: 2,
    bodyColor: "#00607a",
    pins: Array.from(
      {
        length: 30,
      },
      (_, i) =>
        i < 15
          ? {
              r: 0,
              c: i,
            }
          : {
              r: 1,
              c: i - 15,
            },
    ),
  },
  {
    id: "arduino_uno_header",
    name: "Arduino UNO (barras de pinos)",
    cat: "Microcontroladores",
    w: 18,
    h: 2,
    bodyColor: "#006d77",
    pins: Array.from(
      {
        length: 36,
      },
      (_, i) =>
        i < 18
          ? {
              r: 0,
              c: i,
            }
          : {
              r: 1,
              c: i - 18,
            },
    ),
  },
  {
    id: "esp32_devkit",
    name: "ESP32 DevKit",
    cat: "Microcontroladores",
    w: 19,
    h: 2,
    bodyColor: "#880000",
    pins: Array.from(
      {
        length: 38,
      },
      (_, i) =>
        i < 19
          ? {
              r: 0,
              c: i,
            }
          : {
              r: 1,
              c: i - 19,
            },
    ),
  },
  {
    id: "relay_module",
    name: "Módulo de relé",
    cat: "Módulos",
    w: 4,
    h: 3,
    bodyColor: "#2244aa",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
      {
        r: 0,
        c: 2,
      },
      {
        r: 0,
        c: 3,
      },
      {
        r: 2,
        c: 0,
      },
      {
        r: 2,
        c: 1,
      },
      {
        r: 2,
        c: 3,
      },
    ],
  },
  {
    id: "reg_7805",
    name: "Regulador 7805",
    cat: "Potência",
    w: 3,
    h: 1,
    bodyColor: "#333",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
      {
        r: 0,
        c: 2,
      },
    ],
  },
  {
    id: "pot",
    name: "Potenciómetro",
    cat: "Passivos",
    w: 3,
    h: 2,
    bodyColor: "#4466aa",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
      {
        r: 0,
        c: 2,
      },
    ],
  },
  {
    id: "button_4pin",
    name: "Botão 4 pinos",
    cat: "Interface",
    w: 2,
    h: 2,
    bodyColor: "#555",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
      {
        r: 1,
        c: 0,
      },
      {
        r: 1,
        c: 1,
      },
    ],
  },
  {
    id: "crystal",
    name: "Cristal",
    cat: "Passivos",
    w: 2,
    h: 1,
    bodyColor: "#888",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
    ],
  },
  {
    id: "oled_ssd1306",
    name: "OLED I2C (4 pinos)",
    cat: "Mostradores",
    w: 4,
    h: 1,
    bodyColor: "#111",
    pins: [
      {
        r: 0,
        c: 0,
      },
      {
        r: 0,
        c: 1,
      },
      {
        r: 0,
        c: 2,
      },
      {
        r: 0,
        c: 3,
      },
    ],
  },
  {
    id: "sip6",
    name: "SIP-6 (6 pinos)",
    cat: "Genérico",
    w: 6,
    h: 1,
    bodyColor: "#444",
    pins: Array.from(
      {
        length: 6,
      },
      (_, i) => ({
        r: 0,
        c: i,
      }),
    ),
  },
  {
    id: "sip8",
    name: "SIP-8 (8 pinos)",
    cat: "Genérico",
    w: 8,
    h: 1,
    bodyColor: "#444",
    pins: Array.from(
      {
        length: 8,
      },
      (_, i) => ({
        r: 0,
        c: i,
      }),
    ),
  },
];

// ═══════════════════════════════════════════════════════════════════
// ARMAZENAMENTO (localStorage do navegador)
// É síncrono, para se poder gravar ao fechar a página, e nunca lança erro:
// em modo privado, com o armazenamento cheio ou bloqueado, devolve null ou false.
// ═══════════════════════════════════════════════════════════════════
const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch {
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  },
  list(prefix) {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!prefix || k.startsWith(prefix)) keys.push(k);
      }
      return keys;
    } catch {
      return [];
    }
  },
};
// Chaves usadas. São as da v3.0, para os projetos já guardados continuarem a abrir.
const CHAVE_PROJETO = "perfboard:"; // prefixo de todos os projetos guardados
const CHAVE_PROJETO_NOVA = "perfboard:p:"; // projetos gravados desde a v3.1: o nome exato, codificado
const CHAVE_AUTO = "perfboard:__autosave__"; // cópia automática
const CHAVE_ANTERIOR = "perfboard:__autosave_anterior__"; // cópia do trabalho que foi substituído
const CHAVE_BIBLIOTECA = "perfboard_custom_library";
const CHAVE_PLACAS = "perfboard_custom_boards";
const CHAVE_AUTO_VISTA = "perfboard_auto_vista"; // data da cópia automática que já foi oferecida
const CHAVE_BANCADA = "perfboard_bancada"; // "escura", se foi essa a escolha para a bancada
const CHAVE_FOLHA = "perfboard_folha"; // opções da impressão: { verso, real }
// Identificador desta abertura da página: distingue a cópia automática de outra sessão
const SESSAO = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// Escreve a cópia automática e devolve a data com que ficou (null se o navegador recusar).
// Se lá estiver a cópia de outra sessão, passa para «cópia anterior» em vez de se perder.
function escreveCopiaAutomatica(projeto) {
  const antiga = store.get(CHAVE_AUTO);
  if (antiga) {
    try {
      const a = JSON.parse(antiga);
      if (a && a.sessao !== SESSAO && Array.isArray(a.components) && a.components.length) {
        const nome = String(a.nomeOriginal ?? a.projectName ?? "").replace(/^\(auto\) /, "");
        store.set(
          CHAVE_ANTERIOR,
          JSON.stringify({ ...a, projectName: "(cópia anterior) " + nome, nomeOriginal: nome }),
        );
      }
    } catch {}
  }
  const savedAt = new Date().toISOString();
  const ok = store.set(
    CHAVE_AUTO,
    JSON.stringify({
      ...projeto,
      projectName: "(auto) " + projeto.projectName,
      nomeOriginal: projeto.projectName,
      sessao: SESSAO,
      savedAt,
    }),
  );
  return ok ? savedAt : null;
}

// ═══════════════════════════════════════════════════════════════════
// FUNÇÕES AUXILIARES
// ═══════════════════════════════════════════════════════════════════
const hk = (r, c) => `${r},${c}`;
const hp = (r, c) => ({
  x: BP + c * HS,
  y: BP + r * HS,
});
// Letras de uma linha da placa: A, B, … Z, AA, AB, …
const letraDaLinha = (r) => {
  let letras = "";
  let n = r;
  do {
    letras = String.fromCharCode(65 + (n % 26)) + letras;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return letras;
};
const coord = (placa, r, c) => {
  if (placa.modelo !== "tiras") return `${letraDaLinha(r)}${c + 1}`;
  const l = LINHAS_BB[r];
  return l === "+" || l === "−" ? `${l}${c + 1} de ${r < 2 ? "cima" : "baixo"}` : `${l || "?"}${c + 1}`;
};

// ─── Texto, cores e números de confiança ───
// Tudo o que vem de um ficheiro ou do armazenamento passa por aqui antes de ser usado.
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
const COR_HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const corSegura = (v, omissao) => (typeof v === "string" && COR_HEX.test(v) ? v : omissao);
const textoSeguro = (v, max, omissao = "") => {
  if (typeof v !== "string" && typeof v !== "number") return omissao;
  return String(v)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .slice(0, max);
};
// Luminância relativa (WCAG) de uma cor, para decidir se o texto ou o contorno em volta dele é claro ou escuro
const luminancia = (cor) => {
  const h = corSegura(cor, "#333333").slice(1);
  const hex = h.length === 3 ? [...h].map((x) => x + x).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contornoPara = (cor) => (luminancia(cor) > 0.12 ? "#0C2416" : "#FFFFFF");
// No papel, o texto de cor clara não se lia: escurece-se até se distinguir do fundo, mantendo o tom
const corNoPapel = (cor) => {
  let c = corSegura(cor, "#333333");
  if (c.length === 4) c = "#" + [...c.slice(1)].map((x) => x + x).join("");
  while (luminancia(c) > 0.15)
    c =
      "#" +
      [1, 3, 5]
        .map((i) =>
          Math.floor(parseInt(c.slice(i, i + 2), 16) * 0.92)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
  return c;
};
const numeroPT = (v, casas) =>
  v.toLocaleString("pt-PT", { minimumFractionDigits: casas, maximumFractionDigits: casas });
// O que está numa placa, por extenso: «12 fios, 10 componentes e 2 etiquetas» (vazio, se não houver nada)
const contaPecas = (lista) => {
  const n = (k, um, varios) => (k ? `${k} ${k === 1 ? um : varios}` : "");
  const fios = lista.filter((c) => c?.type === "wire").length,
    barras = lista.filter((c) => c?.type === "rail").length,
    textos = lista.filter((c) => c?.type === "label").length;
  const partes = [
    n(fios, "fio", "fios"),
    n(barras, "barramento", "barramentos"),
    n(lista.length - fios - barras - textos, "componente", "componentes"),
    n(textos, "etiqueta", "etiquetas"),
  ].filter(Boolean);
  return partes.length > 1
    ? `${partes.slice(0, -1).join(", ")} e ${partes[partes.length - 1]}`
    : partes[0] || "";
};
const dataEHora = (d) =>
  d.toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const ehInteiro = (v) => typeof v === "number" && Number.isInteger(v);
const limita = (v, min, max) => Math.max(min, Math.min(max, v));
const furoValido = (f) => !!f && typeof f === "object" && ehInteiro(f.r) && ehInteiro(f.c);
const dentroDaPlaca = (r, c, placa) => r >= 0 && c >= 0 && r < placa.rows && c < placa.cols;
// Calhas da breadboard: grupos de 5 furos, ao centro do comprimento
const calhasDe = (placa) => {
  const grupos = Math.floor((placa.cols + 1) / 6);
  return { inicio: Math.floor((placa.cols - (grupos * 6 - 1)) / 2), fim: grupos * 6 - 1 };
};
// As medidas de uma placa, por extenso. Numa breadboard contam as colunas: as linhas são sempre as mesmas
const medidasDaPlaca = (b) => (b.modelo === "tiras" ? `${b.cols} colunas` : `${b.cols} × ${b.rows} furos`);
// Há mesmo um furo ali? Numa breadboard há linhas sem furos e intervalos nas calhas
function temFuro(placa, r, c) {
  if (!dentroDaPlaca(r, c, placa)) return false;
  if (placa.type !== "breadboard") return true;
  if (placa.modelo !== "tiras") return r !== (placa.gapAfterRow || 7);
  const l = LINHAS_BB[r];
  if (!l) return false;
  if (l !== "+" && l !== "−") return true;
  const { inicio, fim } = calhasDe(placa);
  const k = c - inicio;
  return k >= 0 && k < fim && k % 6 !== 5;
}
// Ao abrir um projeto, as breadboards antigas aceitam o que já lá estava (até fios no canal)
const aceitaFuro = (placa, r, c) =>
  placa.modelo === "tiras" ? temFuro(placa, r, c) : dentroDaPlaca(r, c, placa);
// Nome para os ficheiros descarregados, sem os carateres que os sistemas de ficheiros recusam
const nomeDeFicheiro = (nome) =>
  String(nome || "")
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 60) || "projeto";
// Descarrega um ficheiro criado no navegador e liberta o URL temporário a seguir
function descarrega(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ─── Geometria dos componentes ───
// Componentes de dois terminais (dois cliques: de um furo a outro)
const TIPOS_2T = ["wire", "jumper", "resistor", "capacitor", "led", "diode"];
// Os que ligam um furo a outro; os componentes não contam para as redes
const CONDUTORES = ["wire", "jumper", "rail"];
const COM_VALOR = ["resistor", "capacitor", "led", "diode", "ic", "library"];
const PREFIXOS = {
  resistor: "R",
  capacitor: "C",
  led: "LED",
  diode: "D",
  ic: "U",
  header: "J",
  terminal: "X",
};
// Blocos de terminais de parafuso, conforme o intervalo entre pinos, em furos. Os pinos do de 5 mm entram em furos
// alternados (5,08 mm). «fundo» é a profundidade do corpo, em milímetros, com os pinos ao centro; «parafuso» é o raio
// com que o parafuso se desenha.
const BLOCOS = {
  2: { passo: "5 mm", fundo: 8, parafuso: 10 },
  1: { passo: "2,54 mm", fundo: 6.2, parafuso: 7.5 },
};
const TERMINAIS_MIN = 2,
  TERMINAIS_MAX = 12;
// O lado por onde entram os fios, conforme a rotação
const ENTRADAS = { 0: "em baixo", 90: "à esquerda", 180: "em cima", 270: "à direita" };
const nomeDoBloco = (comp) =>
  `${NOMES.terminal}, ${comp.len} ${comp.len === 1 ? "pino" : "pinos"}, ${BLOCOS[comp.passo].passo}`;
// Primeira referência livre: R1, R2, R3…
function proximaRef(comps, prefixo) {
  const usadas = new Set(comps.map((c) => String(c.label || "").toUpperCase()));
  let n = 1;
  while (usadas.has(prefixo + n)) n++;
  return prefixo + n;
}
// Um quarto de volta no sentido dos ponteiros do relógio
const rodaPinos = (pins, h) => pins.map((p) => ({ ...p, r: p.c, c: h - 1 - p.r }));
// Pinos de um integrado da ferramenta «Integrado» ({ r, c, n }, a contar do canto). Os da v3.x não têm rotação nem
// numeração: as filas são a primeira e a última linha
function pinosDoIntegrado(comp) {
  const w = comp.w || 1,
    h = comp.h || 1;
  if (comp.rot === undefined) {
    const f = [];
    for (let i = 0; i < w; i++) {
      f.push({ r: 0, c: i });
      if (h > 1) f.push({ r: h - 1, c: i });
    }
    return f;
  }
  const deitado = comp.rot % 180 === 0;
  let pw = deitado ? w : h,
    ph = deitado ? h : w;
  let pins = pinosDIP(pw, ph);
  for (let v = 0; v < comp.rot; v += 90) {
    pins = rodaPinos(pins, ph);
    [pw, ph] = [ph, pw];
  }
  return pins;
}
// Pinos de um componente com corpo, nos furos da placa: { r, c, n }
function pinosDe(comp) {
  if (!comp.origin) return [];
  const { r, c } = comp.origin;
  if (comp.type === "header")
    return Array.from({ length: comp.len || 1 }, (_, i) => ({
      r: r + (comp.dir === "v" ? i : 0),
      c: c + (comp.dir === "v" ? 0 : i),
      n: String(i + 1),
    }));
  if (comp.type === "terminal")
    // a origem é o pino da esquerda (ou o de cima); o pino 1 fica à esquerda de quem olha para a entrada dos fios
    return Array.from({ length: comp.len }, (_, i) => {
      const k = (comp.rot >= 180 ? comp.len - 1 - i : i) * comp.passo;
      return comp.rot % 180 === 0 ? { r, c: c + k, n: String(i + 1) } : { r: r + k, c, n: String(i + 1) };
    });
  const pins = comp.type === "ic" ? pinosDoIntegrado(comp) : comp.pins || [];
  return pins.map((p) => ({ ...p, r: r + p.r, c: c + p.c }));
}
// O pino que se assinala, para se ver como está rodado: o «1» ou, se nenhum tiver nome (os componentes criados pelo
// utilizador), o primeiro da lista. Os que têm nomes sem número orientam-se por eles.
const pinoUm = (pinos) => pinos.find((p) => p.n === "1") || (pinos.some((p) => p.n) ? undefined : pinos[0]);
// O que se escreve no corpo: a referência e o valor (ou, sem valor, o nome)
const textoDoCorpo = (comp) => [comp.label, comp.valor || comp.nome].filter(Boolean).join(" ");
// Nos LED e nos díodos, o primeiro terminal é o ânodo. Os da v3.x não tinham essa regra: não se inventa o polo
const temPolos = (comp) => (comp.type === "led" || comp.type === "diode") && comp.valor !== undefined;
const textoDe2T = (comp) => [comp.label, comp.valor].filter(Boolean).join(" ");
// Componentes com corpo retangular
const TIPOS_AREA = ["ic", "library", "header", "terminal"];

// Furos de um barramento: todos os da linha ou da coluna, de uma ponta à outra
function furosDaBarra({ from, to }) {
  const n = Math.max(Math.abs(to.r - from.r), Math.abs(to.c - from.c));
  return Array.from({ length: n + 1 }, (_, i) => ({
    r: from.r + Math.sign(to.r - from.r) * i,
    c: from.c + Math.sign(to.c - from.c) * i,
  }));
}
// Furos dos terminais ou dos pinos: os que se pintam, se limpam e contam para as ligações
function furosDe(comp) {
  const f = [];
  if (comp.type === "rail") return furosDaBarra(comp);
  if (comp.from) f.push({ r: comp.from.r, c: comp.from.c });
  if (comp.to) f.push({ r: comp.to.r, c: comp.to.c });
  if (comp.pos) f.push({ r: comp.pos.r, c: comp.pos.c });
  if (comp.origin) pinosDe(comp).forEach((p) => f.push({ r: p.r, c: p.c }));
  return f;
}
// Retângulo de furos que o componente ocupa
function caixaDe(comp) {
  if (comp.from && comp.to)
    return {
      r0: Math.min(comp.from.r, comp.to.r),
      c0: Math.min(comp.from.c, comp.to.c),
      r1: Math.max(comp.from.r, comp.to.r),
      c1: Math.max(comp.from.c, comp.to.c),
    };
  if (comp.pos) return { r0: comp.pos.r, c0: comp.pos.c, r1: comp.pos.r, c1: comp.pos.c };
  if (comp.origin) {
    const { r, c } = comp.origin;
    let w = 1,
      h = 1;
    if (comp.type === "header") {
      if (comp.dir === "v") h = comp.len || 1;
      else w = comp.len || 1;
    } else if (comp.type === "terminal") {
      // só os pinos: o corpo passa por cima dos furos à volta e, num bordo, pode sair da placa
      const n = (comp.len - 1) * comp.passo + 1;
      if (comp.rot % 180 === 0) w = n;
      else h = n;
    } else {
      w = comp.w || 1;
      h = comp.h || 1;
    }
    return { r0: r, c0: c, r1: r + h - 1, c1: c + w - 1 };
  }
  return null;
}
// Retângulo do corpo de um bloco de terminais, nas unidades do desenho. Nas pontas vai até meio caminho do pino que se
// segue, para dois blocos encostados ficarem lado a lado, como os verdadeiros.
function corpoDoBloco(comp) {
  const cx = caixaDe(comp);
  const a = hp(cx.r0, cx.c0),
    b = hp(cx.r1, cx.c1);
  const ponta = (comp.passo * HS) / 2,
    meio = (BLOCOS[comp.passo].fundo / 2) * (HS / 2.54);
  const [mx, my] = comp.rot % 180 === 0 ? [ponta, meio] : [meio, ponta];
  return { x: a.x - mx, y: a.y - my, w: b.x - a.x + 2 * mx, h: b.y - a.y + 2 * my };
}
// Cabe se o corpo ficar dentro da placa e cada pino tiver um furo
const cabeNaPlaca = (comp, placa) => {
  const cx = caixaDe(comp);
  return (
    !!cx &&
    dentroDaPlaca(cx.r0, cx.c0, placa) &&
    dentroDaPlaca(cx.r1, cx.c1, placa) &&
    (placa.modelo !== "tiras" ||
      comp.type === "label" ||
      furosDe(comp).every((f) => temFuro(placa, f.r, f.c)))
  );
};
// Para colocar um componente novo, cada pino tem mesmo de ter um furo (as breadboards antigas têm uma linha sem eles)
const cabeEmFuros = (comp, placa) =>
  cabeNaPlaca(comp, placa) && furosDe(comp).every((f) => temFuro(placa, f.r, f.c));
// Cópia do componente, deslocada de (dr, dc) furos
function deslocaComp(comp, dr, dc) {
  const n = { ...comp };
  const m = (f) => ({ r: f.r + dr, c: f.c + dc });
  if (n.from) n.from = m(n.from);
  if (n.to) n.to = m(n.to);
  if (n.pos) n.pos = m(n.pos);
  if (n.origin) n.origin = m(n.origin);
  return n;
}
// O deslocamento pedido, reduzido ao que cabe na placa (as duas pontas, todos os pinos)
function limitaDeslocamento(comp, dr, dc, placa) {
  const cx = comp ? caixaDe(comp) : null;
  if (!cx) return { dr: 0, dc: 0 };
  return {
    dr: limita(dr, -cx.r0, placa.rows - 1 - cx.r1),
    dc: limita(dc, -cx.c0, placa.cols - 1 - cx.c1),
  };
}
// Para onde vai um furo do componente quando este dá um quarto de volta (rodaComp)
function rodaFuro(comp, f) {
  const o = comp.from || comp.origin;
  const r = f.r - o.r,
    c = f.c - o.c;
  if (comp.from) return { r: o.r + c, c: o.c - r };
  if (comp.type === "header") return { r: o.r + c, c: o.c + r };
  if (comp.type === "terminal") {
    // cada pino leva a sua cor: o pino 1 continua a ser o pino 1
    const i = pinosDe(comp).findIndex((p) => p.r === f.r && p.c === f.c);
    return i < 0 ? f : pinosDe(rodaComp(comp))[i];
  }
  return { r: o.r + c, c: o.c + (comp.h || 1) - 1 - r };
}
// O componente rodado um quarto de volta (null se não roda). Os de corpo rodam no sítio; os de dois terminais rodam
// à volta do primeiro
function rodaComp(comp) {
  if (comp.from && comp.to && comp.type !== "rail") {
    const dr = comp.to.r - comp.from.r,
      dc = comp.to.c - comp.from.c;
    return { ...comp, to: { r: comp.from.r + dc, c: comp.from.c - dr } };
  }
  if (comp.type === "header") return { ...comp, dir: comp.dir === "v" ? "h" : "v" };
  if (comp.type === "terminal") return { ...comp, rot: (comp.rot + 90) % 360 };
  if (comp.type === "ic") return { ...comp, w: comp.h, h: comp.w, rot: ((comp.rot || 0) + 90) % 360 };
  if (comp.type === "library")
    return {
      ...comp,
      w: comp.h,
      h: comp.w,
      rot: ((comp.rot || 0) + 90) % 360,
      pins: rodaPinos(comp.pins, comp.h),
    };
  return null;
}
// Distância de um ponto a um segmento e a um retângulo, em unidades do desenho
function distSegmento(px, py, ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? limita(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function distRetangulo(px, py, x0, y0, x1, y1) {
  return Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));
}
// Distância de um ponto ao corpo desenhado de um componente (0 dentro de um corpo retangular)
function distCorpo(comp, x, y) {
  if (comp.from && comp.to) {
    const f = hp(comp.from.r, comp.from.c),
      t = hp(comp.to.r, comp.to.c);
    if (comp.type !== "jumper") return distSegmento(x, y, f.x, f.y, t.x, t.y);
    // a ponte desenha-se em arco: mede-se à curva, troço a troço
    const mx = (f.x + t.x) / 2,
      my = Math.min(f.y, t.y) - 14;
    let d = Infinity,
      ax = f.x,
      ay = f.y;
    for (let i = 1; i <= 12; i++) {
      const u = i / 12;
      const bx = (1 - u) * (1 - u) * f.x + 2 * (1 - u) * u * mx + u * u * t.x;
      const by = (1 - u) * (1 - u) * f.y + 2 * (1 - u) * u * my + u * u * t.y;
      d = Math.min(d, distSegmento(x, y, ax, ay, bx, by));
      ax = bx;
      ay = by;
    }
    return d;
  }
  const cx = caixaDe(comp);
  if (!cx) return Infinity;
  const a = hp(cx.r0, cx.c0),
    b = hp(cx.r1, cx.c1);
  if (comp.pos) {
    // etiqueta: conta o furo e o texto, que fica por cima dele
    const meia = Math.max(8, String(comp.text || "").length * 2.8);
    return Math.min(
      Math.hypot(x - a.x, y - a.y),
      distRetangulo(x, y, a.x - meia, a.y - 18, a.x + meia, a.y - 6),
    );
  }
  if (comp.type === "terminal") {
    const k = corpoDoBloco(comp);
    return distRetangulo(x, y, k.x, k.y, k.x + k.w, k.y + k.h);
  }
  const m = comp.type === "library" ? 6 : comp.type === "header" ? 4 : 5;
  return distRetangulo(x, y, a.x - m, a.y - m, b.x + m, b.y + m);
}
// Componente debaixo de um ponto: o mais próximo e, em caso de empate, o que está por cima.
// Um fio ou uma etiqueta ganham a um corpo (CI, módulo) que tenham por baixo.
function componenteEm(comps, x, y, folga) {
  let melhor = -1,
    nota = Infinity;
  for (let i = comps.length - 1; i >= 0; i--) {
    const d = distCorpo(comps[i], x, y);
    if (d > folga) continue;
    const n = TIPOS_AREA.includes(comps[i].type) ? Math.max(d, folga * 0.6) : d;
    if (n < nota - 0.001) {
      nota = n;
      melhor = i;
    }
  }
  return melhor;
}
// Todos os componentes debaixo de um ponto
function todosEm(comps, x, y, folga) {
  const idx = [];
  comps.forEach((c, i) => {
    if (distCorpo(c, x, y) <= folga) idx.push(i);
  });
  return idx;
}
// Retira os componentes indicados e limpa as cores dos furos que deixam de ter terminais
function retira(comps, cores, indices) {
  const fora = new Set(indices);
  const ficam = comps.filter((_, i) => !fora.has(i));
  const usados = new Set();
  ficam.forEach((c) => furosDe(c).forEach((f) => usados.add(hk(f.r, f.c))));
  const novas = { ...cores };
  comps.forEach((c, i) => {
    if (!fora.has(i)) return;
    furosDe(c).forEach((f) => {
      const k = hk(f.r, f.c);
      if (!usados.has(k)) delete novas[k];
    });
  });
  return { comps: ficam, cores: novas };
}
// Barramento entre dois furos. Alinhados: uma barra. Desalinhados: conforme o modo (linha, coluna ou em «L», duas)
function barrasEntre(a, b, modo) {
  const linha = { from: a, to: { r: a.r, c: b.c } },
    coluna = { from: a, to: { r: b.r, c: a.c } };
  const mesmaLinha = a.r === b.r,
    mesmaColuna = a.c === b.c;
  if (mesmaLinha || (!mesmaColuna && modo === "row")) return [linha];
  if (mesmaColuna || modo === "col") return [coluna];
  return [linha, { from: linha.to, to: b }];
}
// Junta uma barra nova às que já existem na mesma linha ou coluna e que ela pisa: fica uma só, com a cor nova.
// Os fios de um furo que ela cubra (os barramentos da v3.x) também passam a fazer parte dela.
function juntaBarra(comps, nova) {
  const deitada = nova.from.r === nova.to.r;
  const eixo = (c) => (deitada ? [c.from.c, c.to.c] : [c.from.r, c.to.r]).sort((x, y) => x - y);
  const alinhado = (c) =>
    deitada
      ? c.from.r === nova.from.r && c.to.r === nova.from.r
      : c.from.c === nova.from.c && c.to.c === nova.from.c;
  let [i0, i1] = eixo(nova);
  const ficam = comps.filter((c) => {
    if ((c.type !== "rail" && c.type !== "wire") || !alinhado(c)) return true;
    const [a, b] = eixo(c);
    if (c.type === "wire") return !(b - a === 1 && a >= i0 && b <= i1);
    // duas barras da mesma cor, ponta com ponta, também são uma só
    if (Math.min(b, i1) - Math.max(a, i0) < (c.color === nova.color ? 0 : 1)) return true;
    i0 = Math.min(i0, a);
    i1 = Math.max(i1, b);
    return false;
  });
  const ponto = (i) => (deitada ? { r: nova.from.r, c: i } : { r: i, c: nova.from.c });
  return [...ficam, { ...nova, from: ponto(i0), to: ponto(i1) }];
}

// ─── Validação do que se abre: ficheiros, projetos guardados e cópia automática ───
// Placas da v3.0, pela ordem em que os projetos antigos as numeram (boardIdx)
const PLACAS_V3 = [...PERFBOARDS_V3, ...BREADBOARDS_V3];

function normalizaPlaca(p) {
  if (!p || typeof p !== "object") return null;
  if (!ehInteiro(p.cols) || !ehInteiro(p.rows)) return null;
  if (p.cols < COLS_MIN || p.cols > COLS_MAX || p.rows < LINHAS_MIN || p.rows > LINHAS_MAX) return null;
  if (typeof p.id !== "string" || !p.id.trim()) return null;
  const placa = {
    id: p.id.trim().slice(0, 60),
    label: textoSeguro(p.label, 40).trim() || `${p.cols}×${p.rows}`,
    cols: p.cols,
    rows: p.rows,
    type: p.type === "breadboard" ? "breadboard" : "perfboard",
  };
  if (placa.type === "breadboard" && p.modelo === "tiras" && p.rows === LINHAS_BB.length && p.cols >= 6)
    placa.modelo = "tiras";
  else if (placa.type === "breadboard") {
    const barras = Array.isArray(p.powerRows)
      ? p.powerRows.filter((r) => ehInteiro(r) && r >= 0 && r < p.rows)
      : [];
    placa.powerRows = barras.length ? barras : [0, 1, p.rows - 2, p.rows - 1];
    placa.gapAfterRow =
      ehInteiro(p.gapAfterRow) && p.gapAfterRow >= 0 && p.gapAfterRow < p.rows
        ? p.gapAfterRow
        : Math.floor(p.rows / 2);
    placa.groupSize = ehInteiro(p.groupSize) && p.groupSize >= 1 && p.groupSize <= COLS_MAX ? p.groupSize : 5;
  }
  return placa;
}
const mesmaGeometria = (a, b) =>
  a.cols === b.cols &&
  a.rows === b.rows &&
  a.type === b.type &&
  a.modelo === b.modelo &&
  (a.type !== "breadboard" ||
    (JSON.stringify(a.powerRows || []) === JSON.stringify(b.powerRows || []) &&
      (a.gapAfterRow ?? null) === (b.gapAfterRow ?? null) &&
      (a.groupSize || 5) === (b.groupSize || 5)));
// Procura a placa de um projeto nas listas que existem; se não estiver lá, entra nas personalizadas.
// Nunca apaga nem troca nenhuma placa.
function resolvePlaca(def, personalizadas) {
  const todas = [...PLACAS_DO_PROGRAMA, ...personalizadas];
  const mesmoId = todas.find((b) => b.id === def.id);
  if (mesmoId && mesmaGeometria(mesmoId, def)) return { placa: mesmoId, personalizadas };
  // a mesma placa criada noutro computador (mesmo nome e medidas): usa-se a que já existe
  const gemea = personalizadas.find(
    (b) => mesmaGeometria(b, def) && (b.label === def.label || b.id.startsWith(def.id + "_")),
  );
  if (gemea) return { placa: gemea, personalizadas };
  let nova = def;
  if (mesmoId) {
    // identificador igual com medidas diferentes: entra com outro identificador e as medidas no nome
    let id = `${def.id}_${def.cols}x${def.rows}`;
    let n = 2;
    while (todas.some((b) => b.id === id)) id = `${def.id}_${def.cols}x${def.rows}_${n++}`;
    nova = { ...def, id, label: `${def.label} (${def.cols}×${def.rows})`.slice(0, 40) };
  }
  return { placa: nova, personalizadas: [...personalizadas, nova] };
}
function rotuloDaPlaca(d) {
  const p = normalizaPlaca(d.board);
  if (p) return (PLACAS_DO_PROGRAMA.find((b) => b.id === p.id) || p).label;
  const idx = d.boardIdx;
  if (ehInteiro(idx) && idx >= 0 && idx < PLACAS_V3.length) return PLACAS_V3[idx].label;
  if (ehInteiro(idx) && Array.isArray(d.customBoards)) {
    const q = normalizaPlaca(d.customBoards[idx - PLACAS_V3.length]);
    if (q) return q.label;
  }
  return "Placa desconhecida";
}
// Pinos de um componente da biblioteca: dentro do corpo, sem repetições
function normalizaPinos(lista, w, h) {
  const vistos = new Set(),
    pins = [];
  if (!Array.isArray(lista)) return pins;
  for (const p of lista) {
    if (!furoValido(p) || p.r < 0 || p.c < 0 || p.r >= h || p.c >= w) continue;
    const k = hk(p.r, p.c);
    if (vistos.has(k)) continue;
    vistos.add(k);
    const n = textoSeguro(p.n, 8).trim();
    pins.push(n ? { r: p.r, c: p.c, n } : { r: p.r, c: p.c });
    if (pins.length >= 400) break;
  }
  return pins;
}
function normalizaDefinicao(d) {
  if (!d || typeof d !== "object") return null;
  if (typeof d.id !== "string" || !d.id.trim()) return null;
  if (!ehInteiro(d.w) || !ehInteiro(d.h) || d.w < 1 || d.h < 1 || d.w > COLS_MAX || d.h > LINHAS_MAX)
    return null;
  const name = textoSeguro(d.name, MAX_ETIQUETA).trim();
  const pins = normalizaPinos(d.pins, d.w, d.h);
  if (!name || !pins.length) return null;
  return {
    id: d.id.trim().slice(0, 80),
    name,
    cat: textoSeguro(d.cat, 30).trim() || "Personalizado",
    w: d.w,
    h: d.h,
    bodyColor: corSegura(d.bodyColor, "#444"),
    pins,
  };
}
// Rotação e valor de um componente, se os tiver
function comExtras(n, c) {
  if (COM_VALOR.includes(n.type) && typeof c.valor === "string") n.valor = textoSeguro(c.valor, MAX_ETIQUETA);
  if ((n.type === "ic" || n.type === "library") && [0, 90, 180, 270].includes(c.rot)) n.rot = c.rot;
  return n;
}
// Devolve o componente limpo ou o motivo por que não se abre: "fora", "incompleto", "tipo" ou "vazio".
// Um componente da biblioteca sai daqui com as medidas, os pinos e a cor dentro dele: continua a
// desenhar-se mesmo que a definição seja apagada da biblioteca.
function normalizaComponente(c, placa, biblioteca) {
  if (!c || typeof c !== "object") return "incompleto";
  if (TIPOS_2T.includes(c.type) || c.type === "rail") {
    if (c.type === "rail" && c.from?.r !== c.to?.r && c.from?.c !== c.to?.c) return "incompleto";
    if (!furoValido(c.from) || !furoValido(c.to)) return "incompleto";
    if (c.from.r === c.to.r && c.from.c === c.to.c) return "incompleto";
    if (!aceitaFuro(placa, c.from.r, c.from.c) || !aceitaFuro(placa, c.to.r, c.to.c)) return "fora";
    const n = {
      type: c.type,
      from: { r: c.from.r, c: c.from.c },
      to: { r: c.to.r, c: c.to.c },
      color: corSegura(c.color, COLORS[0]),
      label: textoSeguro(c.label, MAX_ETIQUETA),
    };
    if (c.type === "rail" && !furosDaBarra(n).every((f) => aceitaFuro(placa, f.r, f.c))) return "fora";
    return comExtras(n, c);
  }
  if (c.type === "label") {
    if (!furoValido(c.pos)) return "incompleto";
    if (!dentroDaPlaca(c.pos.r, c.pos.c, placa)) return "fora";
    const text = textoSeguro(c.text, MAX_TEXTO);
    if (!text.trim()) return "vazio";
    return { type: "label", pos: { r: c.pos.r, c: c.pos.c }, text, color: corSegura(c.color, COLORS[0]) };
  }
  if (!TIPOS_AREA.includes(c.type)) return "tipo";
  if (!furoValido(c.origin)) return "incompleto";
  const origin = { r: c.origin.r, c: c.origin.c };
  let n;
  if (c.type === "ic") {
    if (!ehInteiro(c.w) || !ehInteiro(c.h) || c.w < 1 || c.h < 1) return "incompleto";
    n = {
      type: "ic",
      origin,
      w: c.w,
      h: c.h,
      color: corSegura(c.color, "#34495e"),
      label: textoSeguro(c.label, MAX_ETIQUETA, "CI"),
    };
  } else if (c.type === "header") {
    if (!ehInteiro(c.len) || c.len < 1) return "incompleto";
    n = {
      type: "header",
      origin,
      len: c.len,
      dir: c.dir === "v" ? "v" : "h",
      color: corSegura(c.color, "#f39c12"),
    };
    if (typeof c.label === "string" && c.label) n.label = textoSeguro(c.label, MAX_ETIQUETA);
  } else if (c.type === "terminal") {
    if (!ehInteiro(c.len) || c.len < 1 || c.len > COLS_MAX) return "incompleto";
    if (c.passo !== 1 && c.passo !== 2) return "incompleto";
    n = {
      type: "terminal",
      origin,
      len: c.len,
      passo: c.passo,
      rot: [0, 90, 180, 270].includes(c.rot) ? c.rot : 0,
      label: textoSeguro(c.label, MAX_ETIQUETA),
    };
  } else {
    const def = biblioteca.find((l) => l.id === c.libraryId);
    let w = ehInteiro(c.w) && c.w >= 1 ? c.w : def ? def.w : 0;
    let h = ehInteiro(c.h) && c.h >= 1 ? c.h : def ? def.h : 0;
    const brutos = Array.isArray(c.pins) && c.pins.length ? c.pins : def ? def.pins : [];
    if (!w || !h) {
      // sem definição na biblioteca: as medidas tiram-se dos pinos
      brutos.forEach((p) => {
        if (furoValido(p) && p.r >= 0 && p.c >= 0) {
          w = Math.max(w, p.c + 1);
          h = Math.max(h, p.r + 1);
        }
      });
    }
    if (!w || !h || w > COLS_MAX || h > LINHAS_MAX) return "incompleto";
    const pins = normalizaPinos(brutos, w, h);
    if (!pins.length) return "incompleto";
    const nome =
      textoSeguro(c.nome, MAX_ETIQUETA).trim() ||
      (def ? def.name : "") ||
      textoSeguro(c.label, MAX_ETIQUETA).trim() ||
      "Componente";
    n = {
      type: "library",
      libraryId: textoSeguro(c.libraryId, 80) || "sem_definicao",
      origin,
      label: textoSeguro(c.label, MAX_ETIQUETA, nome),
      nome,
      pins,
      w,
      h,
      bodyColor: corSegura(c.bodyColor, (def && corSegura(def.bodyColor, null)) || "#333"),
    };
  }
  if (c.chanfro === true && n.type === "library") n.chanfro = true;
  comExtras(n, c);
  return cabeNaPlaca(n, placa) ? n : "fora";
}
function normalizaCores(cores, placa) {
  const novas = {};
  if (!cores || typeof cores !== "object" || Array.isArray(cores)) return novas;
  Object.keys(cores).forEach((k) => {
    const m = /^(\d{1,3}),(\d{1,3})$/.exec(k);
    const cor = corSegura(cores[k], null);
    if (m && cor && dentroDaPlaca(+m[1], +m[2], placa)) novas[hk(+m[1], +m[2])] = cor;
  });
  return novas;
}
// Valida e limpa um projeto lido de um ficheiro ou do armazenamento.
// Devolve { erro } ou { nome, placa, componentes, cores, biblioteca, avisos }.
function normalizaProjeto(d, opcoes) {
  const { nomeAlternativo = "", bibliotecaPessoal = [] } = opcoes || {};
  if (!d || typeof d !== "object" || Array.isArray(d))
    return { erro: "O conteúdo não é um projeto do Perfboard Designer." };
  if (d._format !== undefined && d._format !== "perfboard-designer")
    return { erro: `É um ficheiro de outro programa (formato «${textoSeguro(d._format, 40)}»).` };
  if (!Array.isArray(d.components))
    return { erro: "Falta a lista de componentes: não é um projeto do Perfboard Designer." };
  if (d.components.length > MAX_COMPONENTES)
    return {
      erro: `O projeto tem ${d.components.length} componentes, mais do que o programa abre (${MAX_COMPONENTES}).`,
    };
  const avisos = [];
  if (ehInteiro(d._version) && d._version > VERSAO_FORMATO)
    avisos.push(
      `O projeto foi gravado por uma versão mais recente do programa (formato ${d._version}). Pode haver elementos que não foram abertos.`,
    );
  // componentes personalizados que vêm com o projeto
  const biblioteca = [];
  if (Array.isArray(d.customLibrary))
    d.customLibrary.forEach((x) => {
      const def = normalizaDefinicao(x);
      if (def && !biblioteca.some((e) => e.id === def.id)) biblioteca.push(def);
    });
  const definicoes = [...BIBLIOTECA_V3, ...PRESET_LIBRARY, ...biblioteca, ...bibliotecaPessoal];
  // placa: a do próprio projeto (formato 4) ou, nos projetos antigos, o número de ordem na lista
  // de placas que foi gravada com ele
  let placa = normalizaPlaca(d.board);
  if (!placa) {
    const idx = d.boardIdx === undefined || d.boardIdx === null ? 3 : d.boardIdx;
    if (ehInteiro(idx) && idx >= 0 && idx < PLACAS_V3.length) placa = PLACAS_V3[idx];
    else if (ehInteiro(idx) && Array.isArray(d.customBoards))
      placa = normalizaPlaca(d.customBoards[idx - PLACAS_V3.length]);
  }
  if (!placa) {
    // a placa não veio com o projeto: usa-se a 5×7 cm ou, se o desenho não couber, uma à medida
    let cols = 0,
      rows = 0;
    d.components.forEach((c) => {
      if (!c || typeof c !== "object") return;
      [c.from, c.to, c.pos, c.origin].forEach((f) => {
        if (furoValido(f)) {
          rows = Math.max(rows, f.r + 1);
          cols = Math.max(cols, f.c + 1);
        }
      });
    });
    if (cols <= PLACAS_V3[3].cols && rows <= PLACAS_V3[3].rows) placa = PLACAS_V3[3];
    else {
      cols = limita(cols + 2, COLS_MIN, COLS_MAX);
      rows = limita(rows + 2, LINHAS_MIN, LINHAS_MAX);
      placa = {
        id: `recuperada_${cols}x${rows}`,
        label: `Placa ${cols}×${rows}`,
        cols,
        rows,
        type: "perfboard",
      };
    }
    avisos.push(`A placa do projeto não veio com ele. O desenho foi aberto na placa «${placa.label}».`);
  }
  const componentes = [];
  const recusados = { fora: 0, incompleto: 0, tipo: 0, vazio: 0 };
  d.components.forEach((c) => {
    const n = normalizaComponente(c, placa, definicoes);
    if (typeof n === "string") recusados[n]++;
    else componentes.push(n);
  });
  if (recusados.fora) {
    const onde = placa.modelo === "tiras" ? "em sítios sem furos" : "fora da placa";
    avisos.push(
      recusados.fora === 1
        ? `1 componente estava ${onde} e não foi aberto.`
        : `${recusados.fora} componentes estavam ${onde} e não foram abertos.`,
    );
  }
  const outros = recusados.incompleto + recusados.tipo;
  if (outros)
    avisos.push(
      outros === 1
        ? "1 elemento incompleto ou de tipo desconhecido não foi aberto."
        : `${outros} elementos incompletos ou de tipo desconhecido não foram abertos.`,
    );
  const nome =
    textoSeguro(d.nomeOriginal ?? d.projectName, MAX_NOME).trim() ||
    textoSeguro(nomeAlternativo, MAX_NOME).trim() ||
    "Sem título";
  return { nome, placa, componentes, cores: normalizaCores(d.holeColors, placa), biblioteca, avisos };
}
// Resumo do desenho, para saber se mudou desde que foi guardado
const assinatura = (comps, cores, placa) => JSON.stringify([placa.id, placa.cols, placa.rows, comps, cores]);

// ─── União de conjuntos (union-find), para detetar as redes ───
class UnionFind {
  constructor() {
    this.parent = {};
    this.rank = {};
  }
  find(x) {
    if (!this.parent[x]) {
      this.parent[x] = x;
      this.rank[x] = 0;
    }
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }
  union(a, b) {
    const ra = this.find(a),
      rb = this.find(b);
    if (ra === rb) return;
    if ((this.rank[ra] || 0) < (this.rank[rb] || 0)) this.parent[ra] = rb;
    else if ((this.rank[ra] || 0) > (this.rank[rb] || 0)) this.parent[rb] = ra;
    else {
      this.parent[rb] = ra;
      this.rank[ra] = (this.rank[ra] || 0) + 1;
    }
  }
}
// Ligações internas da placa: as calhas e as tiras de uma breadboard
function ligacoesDaPlaca(board) {
  const uf = new UnionFind();
  if (board.type !== "breadboard") return uf;
  const liga = (furos) => furos.forEach((k) => uf.union(furos[0], k));
  if (board.modelo === "tiras") {
    LINHAS_BB.forEach((l, r) => {
      if (l !== "+" && l !== "−") return;
      const furos = [];
      for (let c = 0; c < board.cols; c++) if (temFuro(board, r, c)) furos.push(hk(r, c));
      liga(furos);
    });
    for (let c = 0; c < board.cols; c++) {
      liga([3, 4, 5, 6, 7].map((r) => hk(r, c)));
      liga([10, 11, 12, 13, 14].map((r) => hk(r, c)));
    }
    return uf;
  }
  // breadboards até à v3.1
  const calhas = board.powerRows || [],
    canal = board.gapAfterRow || 7,
    grupo = board.groupSize || 5;
  for (let c = 0; c < board.cols; c++) {
    calhas.forEach((r) => uf.union(hk(r, c), hk(r, c - (c % grupo))));
    const cima = [],
      baixo = [];
    for (let r = 0; r < board.rows; r++)
      if (!calhas.includes(r) && r !== canal) (r < canal ? cima : baixo).push(hk(r, c));
    liga(cima);
    liga(baixo);
  }
  return uf;
}
// Redes elétricas: só os fios, as pontes, os barramentos e as tiras da breadboard ligam. Uma resistência ou um LED
// separam duas redes. Devolve furo → cor da rede, para as redes que têm alguma ligação.
function detectNets(components, board) {
  const CORES = [
    "#ff6b6b",
    "#4ecdc4",
    "#45b7d1",
    "#f9ca24",
    "#a29bfe",
    "#fd79a8",
    "#00b894",
    "#e17055",
    "#6c5ce7",
    "#81ecec",
    "#fab1a0",
    "#74b9ff",
  ];
  const uf = ligacoesDaPlaca(board);
  const furos = new Set(),
    ativos = [];
  components.forEach((c) => {
    if (c.type === "label") return;
    const ks = furosDe(c).map((f) => hk(f.r, f.c));
    ks.forEach((k) => furos.add(k));
    if (CONDUTORES.includes(c.type)) ks.forEach((k) => uf.union(ks[0], k));
    // numa breadboard, um terminal ou um pino já liga a tira onde entra
    if (CONDUTORES.includes(c.type) || board.type === "breadboard") ativos.push(...ks);
  });
  if (board.type === "breadboard")
    for (let r = 0; r < board.rows; r++)
      for (let c = 0; c < board.cols; c++) if (temFuro(board, r, c)) furos.add(hk(r, c));
  const corDaRede = {};
  ativos.forEach((k) => {
    const raiz = uf.find(k);
    if (!corDaRede[raiz]) corDaRede[raiz] = CORES[Object.keys(corDaRede).length % CORES.length];
  });
  const mapa = {};
  furos.forEach((k) => {
    const cor = corDaRede[uf.find(k)];
    if (cor) mapa[k] = cor;
  });
  return mapa;
}
// Alertas: os furos onde se encontram, na mesma rede, fios de cores diferentes. Na breadboard, o encontro pode ser
// em dois furos da mesma tira.
function detectConflicts(components, board) {
  const uf = ligacoesDaPlaca(board);
  const nos = {};
  components.forEach((c) => {
    if (!CONDUTORES.includes(c.type)) return;
    furosDe(c).forEach((f) => {
      const k = hk(f.r, f.c);
      const no = (nos[uf.find(k)] ||= { cores: new Set(), furos: new Set() });
      no.cores.add(c.color);
      no.furos.add(k);
    });
  });
  const alertas = {};
  Object.values(nos).forEach((no) => {
    if (no.cores.size > 1)
      no.furos.forEach((k) => {
        alertas[k] = true;
      });
  });
  return alertas;
}
// Furo → o que lá está: «U1 D13», «R1, LED1 ânodo»
function mapaDosPinos(components) {
  const mapa = {};
  const junta = (f, texto) => {
    const k = hk(f.r, f.c);
    if (texto) mapa[k] = mapa[k] ? `${mapa[k]}, ${texto}` : texto;
  };
  components.forEach((c) => {
    if (c.origin) pinosDe(c).forEach((p) => junta(p, [c.label || c.nome, p.n].filter(Boolean).join(" ")));
    else if (c.from && !CONDUTORES.includes(c.type) && c.label) {
      const polos = temPolos(c) ? [" ânodo", " cátodo"] : ["", ""];
      junta(c.from, c.label + polos[0]);
      junta(c.to, c.label + polos[1]);
    }
  });
  return mapa;
}

// ═══════════════════════════════════════════════════════════════════
// IDENTIDADE DA ESCOLA E ESTILOS
// As letras, o logótipo e os banners estão na página (embute_identidade.py). Se faltarem, o programa funciona
// na mesma: usa as letras do sistema e escreve o nome da escola no lugar das imagens.
// ═══════════════════════════════════════════════════════════════════
const ESCOLA = "ES/3 Prof. Dr. Flávio F. Pinto Resende";
const AUTOR = "Avelino A. Colaço";
const AUTORIA = `${ESCOLA}, ${AUTOR}. Perfboard v${VERSAO}`;
const LETRA_MONO = "'JetBrains Mono',Consolas,monospace"; // coordenadas e etiquetas da placa
// «nx-sinais» traz os sinais que faltam nessas letras, como a seta e o ohm (o bloco é o mesmo do Esquemas)
const LETRAS_CSS = ["nexus-letras", "nx-sinais"]
  .map((id) => document.getElementById(id)?.textContent || "")
  .join("");
const IDENTIDADE = (() => {
  let d = {};
  try {
    d = JSON.parse(document.getElementById("nexus-identidade").textContent) || {};
  } catch {}
  const imagem = (v) =>
    typeof v === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : "";
  return { logotipo: imagem(d.logotipo), cabecalho: imagem(d.cabecalho), rodape: imagem(d.rodape) };
})();

// As cores são as do nexus-tema.css (identidade institucional, CODEX 2026/2027). Uma só cor de ação, o verde;
// o vermelho fica para apagar e para os erros. Texto com 12 px ou mais e contraste AA.
const ESTILOS = `
.pb-app {
  --verde: #1E5631; --verde-escuro: #153C22; --acento: #3F7D53; --logotipo: #4D7A44;
  --painel: #F4F9F5; --painel-2: #EAF2EC; --linha: #CFE3D4; --texto: #2B2B2B; --cinzento: #595959; --contorno: #66756B;
  --ambar: #B8860B; --ambar-escuro: #6B4E06; --ambar-claro: #F8F3E7; --ambar-linha: #E4D1A2;
  --erro: #B42318; --erro-escuro: #7E1811; --erro-claro: #F9EDED; --erro-linha: #E7B9B5;
  --mono: ${LETRA_MONO};
  height: 100vh; height: 100dvh; display: flex; flex-direction: column; overflow: hidden;
  font: 400 14px/1.4 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; color: var(--texto); background: var(--painel);
}
:where(.pb-app) :where(button, input, select) { font: inherit; color: inherit; }
:where(.pb-app) :where(button) { cursor: pointer; }
:where(.pb-app) :where(button:disabled) { cursor: default; }
.pb-app [hidden] { display: none !important; }
.pb-app :focus-visible { outline: 3px solid var(--acento); outline-offset: 2px; }
.pb-ic { width: 20px; height: 20px; flex: none; display: block; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }

/* Barra superior: a do Professor (verde institucional, logótipo numa pastilha branca, filete verde e âmbar) */
.pb-topo { flex: none; min-height: 56px; display: flex; align-items: center; gap: 10px; padding: 0 16px; color: #fff; background: linear-gradient(135deg, #1E5631 0%, #153C22 100%); }
.pb-topo :focus-visible { outline-color: #fff; }
.pb-marca { flex: none; display: flex; align-items: center; gap: 10px; margin-right: 8px; }
.pb-logo { width: 36px; height: 36px; border-radius: 10px; background: #fff; box-shadow: 0 1px 6px rgba(0,0,0,.2); display: block; }
.pb-marca h1 { font-size: 15px; font-weight: 700; letter-spacing: -.01em; line-height: 1.2; }
.pb-marca p { font-size: 12px; line-height: 1.25; color: #CFE3D4; }
.pb-nome { flex: 0 1 236px; min-width: 64px; height: 36px; border-radius: 9px; border: 1px solid rgba(255,255,255,.55); background: rgba(255,255,255,.1); color: #fff; font-size: 14px; font-weight: 600; padding: 0 12px; text-overflow: ellipsis; }
.pb-nome::selection { background: #fff; color: #153C22; }
.pb-b { flex: none; height: 36px; display: inline-flex; align-items: center; gap: 7px; padding: 0 12px; border-radius: 9px; border: 1px solid rgba(255,255,255,.34); background: transparent; font-size: 13px; font-weight: 600; white-space: nowrap; }
.pb-b .pb-ic { width: 18px; height: 18px; }
.pb-b:hover, .pb-b[aria-expanded=true] { background: rgba(255,255,255,.16); }
.pb-b.principal { background: #fff; border-color: #fff; color: #1E5631; font-weight: 700; }
.pb-b.principal:hover { background: #EAF2EC; }
.pb-espaco { flex: 1 1 0; }
.pb-ligacoes { flex: none; display: flex; gap: 4px; margin-right: 6px; }
.pb-ligacoes a { color: #fff; font-size: 13px; font-weight: 600; text-decoration: none; padding: 8px 10px; border-radius: 9px; }
.pb-ligacoes a:hover { background: rgba(255,255,255,.16); }
.pb-filete { flex: none; height: 4px; background: linear-gradient(90deg, #1E5631 0 62%, #4D7A44 62% 88%, #B8860B 88% 100%); }

/* Menu «Ficheiro» */
.pb-menu { position: relative; flex: none; }
.pb-itens { position: absolute; z-index: 60; top: calc(100% + 8px); left: 0; min-width: 264px; padding: 6px; background: #fff; color: var(--texto); border: 1px solid var(--linha); border-radius: 12px; box-shadow: 0 4px 6px rgba(21,60,34,.06), 0 10px 40px rgba(21,60,34,.2); }
.pb-itens :focus-visible { outline-color: var(--acento); outline-offset: -3px; }
.pb-itens > * { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 38px; padding: 6px 10px; border: 0; border-radius: 8px; background: none; text-align: left; font-size: 14px; font-weight: 500; color: var(--texto); text-decoration: none; }
.pb-itens > *:hover { background: var(--painel-2); }
.pb-itens .pb-ic { color: var(--verde); }
.pb-itens hr { min-height: 0; height: 1px; padding: 0; margin: 6px 0; background: var(--linha); border-radius: 0; }

/* Faixa da placa, da vista e do zoom */
.pb-faixa { flex: none; min-height: 48px; display: flex; align-items: center; gap: 14px; padding: 6px 16px; background: #fff; border-bottom: 1px solid var(--linha); }
.pb-grupo { flex: none; display: flex; align-items: center; gap: 8px; }
.pb-grupo.cresce { flex: 0 1 auto; min-width: 0; }
.pb-grupo.folgado { gap: 14px; }
.pb-rotulo { font-size: 13px; font-weight: 600; color: var(--cinzento); }
.pb-bt { flex: none; min-height: 34px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; border: 1.5px solid var(--linha); border-radius: 9px; background: #fff; font-size: 13px; font-weight: 600; white-space: nowrap; }
.pb-bt { color: var(--verde); }
.pb-bt .pb-ic { width: 18px; height: 18px; }
.pb-bt:hover:not(:disabled) { border-color: var(--verde); background: var(--painel); }
.pb-bt.icone { padding: 0; min-width: 36px; }
.pb-bt[aria-pressed=true] { background: var(--verde); border-color: var(--verde); color: #fff; }
.pb-bt.apagar { color: var(--erro); border-color: var(--erro-linha); }
.pb-bt.apagar:hover:not(:disabled) { background: var(--erro-claro); border-color: var(--erro); }
.pb-bt:disabled { color: var(--contorno); background: var(--painel); border-color: var(--linha); }
.pb-bt.cheio { background: var(--verde); border-color: var(--verde); color: #fff; font-weight: 700; }
.pb-bt.cheio:hover { background: var(--verde-escuro); border-color: var(--verde-escuro); }
.pb-bt.cheio.apagar { background: var(--erro); border-color: var(--erro); }
.pb-bt.cheio.apagar:hover { background: var(--erro-escuro); border-color: var(--erro-escuro); }
.pb-select { height: 34px; max-width: 244px; min-width: 0; padding: 0 30px 0 12px; border: 1.5px solid var(--linha); border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--verde-escuro); text-overflow: ellipsis; cursor: pointer; appearance: none; -webkit-appearance: none; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231E5631' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7 10l5 5 5-5'/%3E%3C/svg%3E") right 8px center / 18px no-repeat; }
.pb-select:hover { border-color: var(--verde); }
.pb-seg { display: inline-flex; border: 1.5px solid var(--linha); border-radius: 9px; background: #fff; }
.pb-seg button { min-height: 31px; padding: 0 12px; border: 0; border-right: 1.5px solid var(--linha); background: none; font-size: 13px; font-weight: 600; color: var(--cinzento); white-space: nowrap; }
.pb-seg button:first-child { border-radius: 7px 0 0 7px; }
.pb-seg button:last-child { border-right: 0; border-radius: 0 7px 7px 0; }
.pb-seg button:hover { background: var(--painel); }
.pb-seg button[aria-pressed=true] { background: var(--verde); color: #fff; }
.pb-seg.largo { display: flex; width: 100%; }
.pb-seg.largo button { flex: 1 1 0; padding: 0 4px; }
.pb-int { flex: none; display: inline-flex; align-items: center; gap: 8px; min-height: 34px; padding: 0 2px; border: 0; background: none; font-size: 13px; font-weight: 600; white-space: nowrap; }
.pb-int i { position: relative; width: 32px; height: 18px; border-radius: 9px; background: var(--contorno); }
.pb-int i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; }
.pb-int[aria-checked=true] i { background: var(--verde); }
.pb-int[aria-checked=true] i::after { left: 16px; }
.pb-zoom { margin-left: auto; gap: 6px; }
.pb-zoom output { min-width: 48px; text-align: center; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }

/* Painel das ferramentas */
.pb-meio { flex: 1 1 0; min-height: 0; display: flex; position: relative; }
.pb-lado { flex: none; width: 280px; overflow: hidden auto; padding: 14px 10px 12px; display: flex; flex-direction: column; gap: 14px; background: #fff; border-right: 1px solid var(--linha); scrollbar-width: thin; scrollbar-color: #BFD8C4 transparent; }
.pb-lado h2 { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; font-weight: 700; line-height: 1.3; color: var(--verde); margin-bottom: 7px; }
.pb-lado section, .pb-lado details { flex: none; }
.pb-grelha { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; }
.pb-ferr { position: relative; height: 54px; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 4px 0 0; border: 1.5px solid transparent; border-radius: 10px; background: var(--painel); font-size: 12px; font-weight: 600; letter-spacing: -.02em; white-space: nowrap; }
.pb-ferr .pb-ic { width: 22px; height: 22px; }
.pb-ferr kbd { position: absolute; top: 2px; right: 6px; font: 600 12px/1.3 'DM Sans', system-ui, sans-serif; color: var(--cinzento); }
.pb-ferr:hover { border-color: #BFD8C4; }
.pb-ferr[aria-pressed=true] { background: var(--painel-2); border-color: var(--verde); color: var(--verde-escuro); }
.pb-cores { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.pb-cor { height: 26px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(0,0,0,.35); border-radius: 8px; }
.pb-cor[aria-pressed=true] { box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--verde); }
.pb-cor .pb-ic { width: 16px; height: 16px; stroke-width: 3; }
.pb-nota { font-size: 12px; line-height: 1.45; color: var(--cinzento); }
.pb-lado h2 .pb-nota { font-weight: 500; line-height: 1.4; }
.pb-par { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6px; }
.pb-par .pb-bt { padding: 0 6px; }
.pb-par + .pb-par { margin-top: 6px; }
.pb-par.tres { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.pb-bola { flex: none; width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(0,0,0,.35); }
.pb-opcoes { padding: 10px 10px 11px; border: 1px solid var(--linha); border-radius: 10px; background: var(--painel); }
.pb-campo { display: block; font-size: 13px; font-weight: 600; color: var(--texto); }
.pb-campo input { display: block; width: 100%; height: 36px; margin-top: 4px; padding: 0 10px; border: 1px solid var(--contorno); border-radius: 8px; background: #fff; font-size: 14px; font-weight: 500; }
.pb-campo input[type=color] { padding: 3px; cursor: pointer; }
.pb-campo small { font-size: 12px; font-weight: 400; color: var(--cinzento); }
.pb-campo .pb-seg { margin-top: 4px; }
.pb-campo .pb-seg button { min-height: 33px; }
.pb-opcoes > * + * { margin-top: 8px; }
.pb-opcoes h2 { margin-bottom: 0; }
.pb-detalhe { border-top: 1px solid var(--linha); padding-top: 10px; }
.pb-detalhe summary { font-size: 13px; font-weight: 700; color: var(--verde); cursor: pointer; border-radius: 4px; }
.pb-detalhe > * + * { margin-top: 8px; }
.pb-detalhe input[type=range] { width: 100%; accent-color: var(--verde); }
.pb-conta { flex: none; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--linha); }
.pb-cortina { position: absolute; inset: 0; z-index: 19; border: 0; background: rgba(21,60,34,.45); }

/* Bancada: a placa anda por cima da grelha de pontos; os gestos são todos do programa */
.pb-tela { flex: 1 1 0; min-width: 0; position: relative; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; background-color: var(--painel); background-image: radial-gradient(rgba(30,86,49,.16) 1.1px, transparent 1.3px); background-size: 18px 18px; }
.pb-tela.escura { background-color: #17211B; background-image: radial-gradient(rgba(207,227,212,.14) 1.1px, transparent 1.3px); }
.pb-tela.deslocar { cursor: grab; }
.pb-tela.a-deslocar, .pb-tela.a-deslocar * { cursor: grabbing !important; }
.pb-mesa { position: absolute; left: 0; top: 0; }
.pb-mesa figure { position: absolute; margin: 0; }
.pb-mesa figcaption { height: ${TITULO_PLACA}px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; white-space: nowrap; color: var(--cinzento); }
.pb-tela.escura figcaption { color: #CFE3D4; }
.pb-placa { display: block; border-radius: 8px; box-shadow: 0 1px 2px rgba(21,60,34,.25), 0 14px 34px rgba(21,60,34,.2); cursor: crosshair; }
.pb-tela.escura .pb-placa { box-shadow: 0 1px 2px rgba(0,0,0,.5), 0 14px 34px rgba(0,0,0,.45); }
.pb-tela.select .pb-placa, .pb-placa.verso { cursor: default; }
.pb-tela.eraser .pb-placa:not(.verso) { cursor: pointer; }
.pb-tela.pan .pb-placa { cursor: grab; }
.pb-tela.a-arrastar .pb-placa { cursor: grabbing; }
/* nada do que está dentro da placa é alvo do rato nem do dedo: um componente apagado ou redesenhado a meio de
   um gesto não leva consigo os eventos desse gesto */
.pb-placa * { pointer-events: none; }
@keyframes pb-pulso { 0%, 100% { r: 7; opacity: .7; } 50% { r: 10; opacity: .35; } }
.pb-pulso { animation: pb-pulso 1s ease-in-out infinite; }
.pb-editor { position: absolute; z-index: 5; width: 132px; height: 32px; margin: -44px 0 0 -66px; padding: 0 8px; border: 2px solid var(--verde); border-radius: 8px; background: #fff; color: var(--texto); font-size: 14px; font-weight: 600; text-align: center; box-shadow: 0 4px 14px rgba(21,60,34,.3); }

/* Barra de estado e rodapé */
.pb-estado { flex: none; min-height: 32px; display: flex; align-items: center; gap: 20px; padding: 0 16px; background: #fff; border-top: 1px solid var(--linha); font-size: 13px; color: var(--cinzento); white-space: nowrap; }
.pb-estado b { font-weight: 700; color: var(--verde-escuro); }
.pb-dica { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.pb-coord { flex: none; font-weight: 600; color: var(--verde-escuro); font-variant-numeric: tabular-nums; }
.pb-coord code { font: 500 13px var(--mono); }
.pb-gravacao { flex: none; margin-left: auto; font-weight: 600; color: var(--verde); }
.pb-gravacao.por-guardar { color: var(--ambar-escuro); }
.pb-gravacao.por-guardar::before { content: ""; display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: var(--ambar); }
.pb-autoria { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }

/* Avisos: em baixo à direita, como no Professor; um erro é vermelho e fica mais tempo */
.pb-aviso { position: fixed; right: 20px; bottom: 50px; z-index: 1100; max-width: min(420px, calc(100vw - 40px)); display: flex; align-items: flex-start; gap: 10px; padding: 11px 16px; border-radius: 12px; background: var(--acento); color: #fff; font-size: 14px; font-weight: 600; box-shadow: 0 4px 20px rgba(0,0,0,.25); }
.pb-aviso.nota { background: var(--ambar-escuro); }
.pb-aviso.error { background: var(--erro); }

/* Janelas */
.pb-veu { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(21,60,34,.55); backdrop-filter: blur(4px); }
.pb-janela { width: 100%; max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); display: flex; flex-direction: column; background: #fff; border-radius: 16px; box-shadow: 0 4px 6px rgba(21,60,34,.06), 0 10px 40px rgba(21,60,34,.3); }
.pb-app .pb-janela:focus { outline: none; }
.pb-cabeca { flex: none; display: flex; align-items: center; gap: 12px; padding: 16px 14px 12px 22px; }
.pb-cabeca h2 { flex: 1; font-size: 17px; font-weight: 700; line-height: 1.3; letter-spacing: -.01em; color: var(--verde); }
.pb-cabeca .pb-bt { border-color: transparent; color: var(--cinzento); }
.pb-corpo { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 2px 22px 18px; }
.pb-corpo > * + * { margin-top: 14px; }
.pb-corpo h3 { font-size: 13px; font-weight: 700; color: var(--verde); margin-bottom: 7px; }
.pb-rodape { flex: none; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; padding: 12px 22px 16px; border-top: 1px solid var(--linha); }
.pb-rodape .pb-bt { min-height: 38px; padding: 0 18px; font-size: 14px; }
.pb-vazio { padding: 20px 0; text-align: center; color: var(--cinzento); }
.pb-lista { list-style: none; display: grid; gap: 6px; }
.pb-lista li { display: flex; align-items: center; gap: 6px; padding: 4px 6px 4px 4px; border: 1px solid var(--linha); border-radius: 10px; }
.pb-lista li:hover { border-color: var(--acento); background: var(--painel); }
.pb-projeto { flex: 1 1 0; min-width: 0; padding: 6px 8px; border: 0; border-radius: 7px; background: none; text-align: left; }
.pb-projeto b { display: block; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.pb-projeto span { display: block; font-size: 13px; color: var(--cinzento); }
.pb-selo { display: inline-block; margin-left: 4px; padding: 0 8px; border: 1px solid var(--ambar-linha); border-radius: 999px; background: var(--ambar-claro); color: var(--ambar-escuro); font-size: 12px; font-style: normal; font-weight: 600; white-space: nowrap; }
.pb-lista .pb-bt.icone { border-color: transparent; background: none; }
.pb-pergunta { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--erro); }
.pb-pecas { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 8px; }
.pb-peca { position: relative; display: flex; }
.pb-peca > button:first-child { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding: 9px 10px; border: 1.5px solid var(--linha); border-radius: 10px; background: #fff; text-align: left; }
.pb-peca > button:first-child:hover { border-color: var(--acento); background: var(--painel); }
.pb-peca > button[aria-pressed=true]:first-child { border-color: var(--verde); background: var(--painel-2); }
.pb-peca b { font-size: 14px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.pb-peca span { font-size: 12px; color: var(--cinzento); }
.pb-peca .pb-pegada { height: 30px; margin-bottom: 5px; }
.pb-peca .pb-tira { position: absolute; top: 5px; right: 5px; min-height: 30px; min-width: 30px; background: #fff; }
.pb-pegada { display: block; max-width: 100%; }
.pb-opcoes .pb-pegada { height: 32px; }
.pb-linha { display: flex; flex-wrap: wrap; gap: 12px; }
.pb-linha > * { flex: 1 1 110px; min-width: 0; }
.pb-linha.curta { gap: 6px 14px; }
.pb-linha.curta > * { flex: none; }
.pb-seg + .pb-linha.curta { margin-top: 8px; }
.pb-caixa { padding: 10px 12px 12px; border: 1px solid var(--linha); border-radius: 10px; background: var(--painel); }
.pb-caixa h3 { margin-bottom: 4px; }
.pb-rola { max-width: 100%; overflow: auto; padding: 2px; }
.pb-pinos { display: block; border: 1px solid var(--linha); border-radius: 8px; background: var(--painel); }
.pb-teclas { display: grid; gap: 5px 20px; }
.pb-teclas.colunas { grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); }
.pb-teclas > div { display: flex; align-items: baseline; gap: 10px; }
.pb-teclas dt { flex: none; min-width: 26px; font-weight: 700; color: var(--verde-escuro); }
.pb-teclas:not(.colunas) dt { min-width: 118px; }
.pb-teclas.colunas.largas { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
.pb-teclas.colunas.largas dt { min-width: 58px; }
.pb-falha { flex: 0 1 auto; min-height: 0; overflow: auto; width: calc(100% - 32px); max-width: 620px; margin: 32px auto; padding: 24px; background: #fff; border: 1px solid var(--linha); border-radius: 16px; }
.pb-falha h2 { font-size: 18px; font-weight: 700; color: var(--verde); }
.pb-falha > * + * { margin-top: 12px; }
.pb-falha .pb-linha > * { flex: none; }

/* Ecrãs mais estreitos: o painel abre por cima da placa e a vista passa para dentro dele */
@media (max-width: 1180px) {
  .pb-ligacoes { display: none; }
  .pb-autoria { display: none; }
}
@media (min-width: 1181px) {
  .pb-so-estreito { display: none !important; }
}
.pb-curto { display: none; }
@media (max-width: 1200px) {
  .pb-faixa { gap: 10px; }
  .pb-faixa .pb-rotulo, .pb-largo { display: none; }
  .pb-curto { display: inline; }
  .pb-select { min-width: 110px; }
}
@media (max-width: 1040px) {
  .pb-faixa { gap: 8px; padding-left: 12px; padding-right: 12px; }
  .pb-faixa .pb-seg button { padding: 0 9px; }
  .pb-grupo.folgado { gap: 10px; }
  .pb-zoom { gap: 4px; }
  .pb-zoom output { min-width: 42px; }
  .pb-select { min-width: 96px; }
}
@media (max-width: 899px) {
  .pb-marca > div { display: none; }
  .pb-marca { margin-right: 0; }
  .pb-topo, .pb-faixa { padding-left: 12px; padding-right: 12px; }
  .pb-topo { gap: 8px; }
  .pb-lado { position: absolute; z-index: 20; top: 0; bottom: 0; left: 0; width: min(296px, calc(100vw - 48px)); box-shadow: 6px 0 24px rgba(21,60,34,.25); }
  .pb-select { flex: 0 1 244px; }
  .pb-grupo.cresce { flex: 1 1 0; }
}
@media (max-width: 640px) {
  .pb-topo .pb-b > span { display: none; }
  .pb-topo .pb-b { padding: 0; width: 40px; justify-content: center; }
  .pb-nome { flex: 1 1 0; padding: 0 10px; }
  .pb-espaco { display: none; }
  .pb-menu .pb-itens { left: auto; right: -48px; }
  .pb-faixa { gap: 6px; }
  .pb-select { min-width: 0; }
  .pb-zoom .passo, .pb-zoom output { display: none; }
  .pb-dica { display: none; }
  .pb-estado { gap: 12px; padding: 0 12px; }
  .pb-corpo, .pb-cabeca, .pb-rodape { padding-left: 16px; padding-right: 16px; }
}
@media (max-height: 480px) {
  .pb-topo { min-height: 50px; }
  .pb-faixa { min-height: 42px; padding-top: 3px; padding-bottom: 3px; }
  .pb-estado { display: none; }
}
/* Com o dedo, alvos de 44 px; 16 px nos campos para o telemóvel não ampliar a página ao escrever */
@media (pointer: coarse) {
  .pb-bt, .pb-select, .pb-int, .pb-b, .pb-nome, .pb-seg button, .pb-campo .pb-seg button, .pb-rodape .pb-bt { min-height: 44px; }
  .pb-bt.icone, .pb-topo .pb-b { min-width: 44px; }
  .pb-ligacoes a, .pb-itens > *:not(hr) { min-height: 44px; }
  .pb-ferr { height: 62px; padding-top: 0; }
  .pb-ferr kbd { display: none; }
  .pb-cor { height: 44px; }
  .pb-campo input { height: 44px; }
  .pb-nome, .pb-select, .pb-campo input, .pb-editor { font-size: 16px; }
  .pb-detalhe summary { padding: 13px 0; }
  .pb-peca .pb-tira { min-height: 44px; min-width: 44px; top: 0; right: 0; background: none; }
  .pb-editor { height: 44px; width: 170px; margin: -58px 0 0 -85px; }
}
@media (prefers-reduced-motion: reduce) {
  .pb-pulso { animation: none; }
}
/* Impressão pelo menu do navegador: só a placa (a folha institucional é a do botão «Imprimir esquema») */
@media print {
  .pb-topo, .pb-filete, .pb-faixa, .pb-lado, .pb-cortina, .pb-aviso, .pb-veu, .pb-dica, .pb-coord, .pb-gravacao { display: none !important; }
  .pb-app, .pb-meio, .pb-tela { display: block; height: auto; overflow: visible; background: none; }
  .pb-mesa { position: static; transform: none !important; width: auto !important; height: auto !important; }
  .pb-mesa figure { position: static; width: auto !important; break-inside: avoid; }
  .pb-placa { width: 100%; height: auto; box-shadow: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .pb-estado { border: 0; } .pb-autoria { display: block; }
}
`;

// ═══════════════════════════════════════════════════════════════════
// FOLHA DE IMPRESSÃO (HTML)
// Folha A4 institucional, no formato do «Documento para assinar» do Professor: banners da escola, margens de
// 12 mm dentro da folha (com @page a 0, o navegador não imprime os seus cabeçalhos) e linha de identificação.
// A folha é HTML escrito à mão, por isso nada do projeto entra nela tal como está: o texto passa por esc(),
// as cores por corSegura() e os componentes pela validação. Leva ainda uma política de segurança que impede
// a execução de código que não seja o seu.
// ═══════════════════════════════════════════════════════════════════
const ESTILOS_FOLHA = `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"DM Sans","Segoe UI",system-ui,sans-serif;color:#1F2A22;font-size:10pt;line-height:1.35;background:#E9EDF2}
.barra{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 16px;background:#153C22;color:#fff;font-size:13px}
.barra button{font:700 13px "DM Sans","Segoe UI",system-ui,sans-serif;border:1.5px solid #fff;border-radius:8px;padding:8px 14px;background:#fff;color:#153C22;cursor:pointer}
.barra button.leve{background:transparent;color:#fff}
.barra button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.folha{width:210mm;min-height:297mm;margin:10mm auto;padding:12mm;display:flex;flex-direction:column;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.12)}
.cab{margin-bottom:3mm}.cab img,footer img{display:block;width:172mm;max-width:100%;height:auto;margin:0 auto}
.cab p{text-align:center;font-weight:700;color:#153C22;border-bottom:.5mm solid #1E5631;padding-bottom:2mm}
h1{font-size:15pt;font-weight:800;line-height:1.2;text-align:center;color:#153C22}
.sub{font-size:12pt;font-weight:700;text-align:center;color:#1E5631;margin:.5mm 0 3mm;overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse}
.id{font-size:9pt}.id th{width:17mm;padding:1mm 2mm;text-align:left;font-weight:700;white-space:nowrap;background:#EAF2EC;color:#1E5631;border:.3mm solid #B9CDBF}.id td{height:8mm;border:.3mm solid #B9CDBF}
.dados{font-size:9pt;text-align:center;margin:2.5mm 0 0;color:#454F48}
figure{margin:2.5mm 0 0;text-align:center;break-inside:avoid}figure svg{max-width:100%;max-height:126mm;width:auto;height:auto}.duas figure svg{width:100%;max-height:142mm}
.sec{margin-top:4mm}.junta{break-inside:avoid}h2{font-size:11pt;font-weight:700;color:#1E5631;margin-bottom:1.5mm;break-after:avoid}
.lista{font-size:8.5pt}.lista thead{display:table-header-group}.lista tr{break-inside:avoid}
.lista th{background:#1E5631;color:#fff;font-weight:700;text-align:left;padding:1.1mm 2mm;border:.3mm solid #1E5631}
.lista td{padding:.7mm 2mm;border:.3mm solid #B9CDBF;overflow-wrap:anywhere;vertical-align:baseline}.lista tbody tr:nth-child(even) td{background:#F4F9F5}
.lista .n{width:11mm;text-align:right;font-variant-numeric:tabular-nums}.lista .f{width:36mm;font-family:"JetBrains Mono",Consolas,monospace;font-weight:600}.lista .f small{margin-left:2mm;font:500 8pt "DM Sans","Segoe UI",system-ui,sans-serif;color:#454F48}
.cor{display:inline-block;width:3mm;height:3mm;border-radius:50%;border:.25mm solid #66756B;vertical-align:-.4mm;margin-right:1.5mm}
.verso figure svg{max-height:190mm}
.real figure{margin-top:3mm}.real figure svg{display:block;max-width:none;max-height:none;margin:0 auto}.real figcaption{font-size:9pt;font-weight:600;color:#1E5631;margin-bottom:1mm}
.regua{margin-top:4mm;text-align:center;font-size:8.5pt}.regua svg{display:block;margin:0 auto 1mm}
.notas{break-inside:avoid;flex:1 1 auto;display:flex;flex-direction:column}.pauta{flex:1 1 0;min-height:16mm;max-height:72mm;overflow:hidden;contain:size}.pauta i{display:block;height:8mm;border-bottom:.3mm solid #9DB5A3}
footer{margin-top:auto;padding-top:5mm;text-align:center;font-size:7.5pt;color:#595959;break-inside:avoid;break-before:avoid}footer p{margin-top:1mm}
@media print{body{background:#fff}.barra{display:none}.folha{width:auto;min-height:292mm;margin:0;box-shadow:none;-webkit-box-decoration-break:clone;box-decoration-break:clone}.folha+.folha{break-before:page}}
`;
function generatePrintHTML(name, board, components, holeColors, { verso = false, real = false } = {}) {
  const placa = normalizaPlaca(board) || PLACAS_V3[3];
  const lista = components
    .map((c) => normalizaComponente(c, placa, [...BIBLIOTECA_V3, ...PRESET_LIBRARY]))
    .filter((c) => typeof c !== "string");
  const cores = normalizaCores(holeColors, placa);
  const svgW = BP * 2 + (placa.cols - 1) * HS,
    svgH = BP * 2 + (placa.rows - 1) * HS;
  // as mesmas camadas do ecrã, com as cores do papel
  const desenha = (doVerso) =>
    paraSVG(
      <>
        <CamadaDaPlaca placa={placa} verso={doVerso} papel />
        <CamadaDosFuros placa={placa} verso={doVerso} papel cores={cores} redes={{}} alertas={{}} />
        {doVerso ? (
          <CamadaDoVerso lista={lista} placa={placa} papel />
        ) : (
          <CamadaDosComponentes lista={lista} placa={placa} selecionado={null} arrasto={null} claro papel />
        )}
      </>,
    );
  const figura = (doVerso) =>
    `<figure><svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" role="img" aria-label="${doVerso ? "Verso" : "Desenho"} da placa">${desenha(doVerso)}</svg></figure>`;
  const pinos = (n) => `${n} ${n === 1 ? "pino" : "pinos"}`;
  // furo, com o que lá está: «I6 U1 D13»
  const mapa = mapaDosPinos(lista);
  const furo = (f, nota) =>
    `<td class="f">${esc(coord(placa, f.r, f.c))}${nota ? `<small>${esc(nota)}</small>` : ""}</td>`;
  const referencia = (c) => esc([c.label, c.valor].filter(Boolean).join(", ") || "—");
  const ligacoes = lista
    .filter((c) => c.from && c.to)
    .map((c, i) => {
      // num componente, a nota diz o polo; num fio, o pino a que vai dar
      const nota = (f, k) =>
        CONDUTORES.includes(c.type) ? mapa[hk(f.r, f.c)] : temPolos(c) ? ["ânodo", "cátodo"][k] : "";
      return `<tr><td class="n">${i + 1}</td><td>${esc(NOMES[c.type])}</td><td>${referencia(c)}</td>${furo(c.from, nota(c.from, 0))}${furo(c.to, nota(c.to, 1))}<td><span class="cor" style="background:${c.color}"></span>${esc(nomeDaCor(c.color))}</td></tr>`;
    });
  // a barra de pinos e o integrado levam as medidas; o componente da biblioteca leva o seu nome
  const tipoColocado = (c) =>
    c.type === "library"
      ? c.nome
      : c.type === "header"
        ? `${NOMES.header}, ${pinos(c.len)}, ${c.dir === "v" ? "vertical" : "horizontal"}`
        : c.type === "terminal"
          ? `${nomeDoBloco(c)}, entrada ${ENTRADAS[c.rot]}`
          : `${NOMES[c.type]}, ${pinos(pinosDe(c).length)}`;
  const colocados = lista
    .filter((c) => c.origin)
    .map((c, i) => {
      // a posição é a do primeiro pino, o que está assinalado; nos componentes da v3.x, a do canto
      const p = pinosDe(c)[0];
      const posicao = p.n
        ? furo(p, `pino ${p.n}`)
        : c.rot === undefined
          ? furo(c.origin, "canto")
          : furo(p, "1.º pino");
      return `<tr><td class="n">${i + 1}</td><td>${esc(tipoColocado(c))}</td><td>${referencia(c)}</td>${posicao}</tr>`;
    });
  // Lista de material: o que é igual fica numa só linha, com a quantidade e as referências. As etiquetas de texto são
  // anotações, não entram; nos fios conta também o comprimento.
  const material = lista.filter((c) => c.type !== "label");
  const grupos = new Map();
  material.forEach((c) => {
    const nome =
      c.type === "library"
        ? c.nome
        : c.type === "header"
          ? `${NOMES.header}, ${pinos(c.len)}`
          : c.type === "terminal"
            ? nomeDoBloco(c)
            : c.type === "ic"
              ? `${NOMES.ic}, ${pinos(pinosDe(c).length)}`
              : NOMES[c.type];
    const liga = CONDUTORES.includes(c.type);
    const valor = liga || (c.type === "led" && !c.valor) ? nomeDaCor(c.color) : c.valor || "";
    const chave = `${c.type}|${nome}|${valor}`;
    const g = grupos.get(chave) || {
      ordem: ORDEM_MATERIAL.indexOf(c.type),
      nome,
      valor,
      n: 0,
      refs: [],
      mm: 0,
    };
    g.n++;
    if (liga) g.mm += Math.hypot(c.to.r - c.from.r, c.to.c - c.from.c) * 2.54;
    else if (c.label && c.label !== c.nome && !g.refs.includes(c.label)) g.refs.push(c.label);
    grupos.set(chave, g);
  });
  const porNumero = (a, b) => a.localeCompare(b, "pt-PT", { numeric: true });
  const linhasDeMaterial = [...grupos.values()]
    .sort((a, b) => a.ordem - b.ordem || porNumero(a.nome, b.nome) || porNumero(a.valor, b.valor))
    .map(
      (g) =>
        `<tr><td class="n">${g.n}</td><td>${esc(g.nome)}</td><td>${esc(g.valor || "—")}</td><td>${esc(g.mm ? `${numeroPT(g.mm / 10, 1)} cm no total` : g.refs.sort(porNumero).join(", ") || "—")}</td></tr>`,
    );
  const agora = dataEHora(new Date());
  const tabela = (titulo, cabecalho, linhas) =>
    linhas.length
      ? `<div class="sec${linhas.length > 12 ? "" : " junta"}"><h2>${titulo}</h2><table class="lista"><thead><tr>${cabecalho}</tr></thead><tbody>${linhas.join("")}</tbody></table></div>`
      : "";
  const ligacoesEMaterial = `${tabela("Ligações", "<th>N.º</th><th>Tipo</th><th>Referência</th><th>De</th><th>Para</th><th>Cor</th>", ligacoes)}
${tabela("Componentes colocados", "<th>N.º</th><th>Componente</th><th>Referência</th><th>Posição</th>", colocados)}
${tabela("Lista de material", "<th>Qtd.</th><th>Componente</th><th>Valor</th><th>Referências</th>", linhasDeMaterial)}`;
  const contagem = contaPecas(material) || "Ainda sem componentes";
  const nomeDaPlaca = `${/^\d/.test(placa.label) ? "Placa " : ""}${esc(placa.label)}, com ${medidasDaPlaca(placa)}`;
  const desenho = `<table class="id"><tbody><tr><th scope="row">Aluno</th><td colspan="3"></td><th scope="row">N.º</th><td></td></tr><tr><th scope="row">Turma</th><td></td><th scope="row">Data</th><td></td><th scope="row">Visto</th><td></td></tr></tbody></table>
<p class="dados">${nomeDaPlaca}. ${contagem}. Vista da frente, o lado dos componentes.</p>
${figura(false)}`;
  const notas = `<div class="sec notas"><h2>Notas</h2><div class="pauta">${"<i></i>".repeat(9)}</div></div>`;
  const folha = (classe, titulo, conteudo) => `<section class="folha${classe}">
<header class="cab">${IDENTIDADE.cabecalho ? `<img src="${IDENTIDADE.cabecalho}" alt="República Portuguesa, Educação, Ciência e Inovação. Escola Secundária/3 Prof. Dr. Flávio F. Pinto Resende, Cinfães">` : `<p>${esc(ESCOLA)}, Cinfães</p>`}</header>
<h1>${titulo}</h1>
<p class="sub">${esc(name)}</p>
${conteudo}
<footer>${IDENTIDADE.rodape ? `<img src="${IDENTIDADE.rodape}" alt="Pessoas 2030, Portugal 2030, cofinanciado pela União Europeia, selo de conformidade EQAVET">` : ""}<p>${esc(ESCOLA)}. Desenvolvido por ${AUTOR}.<br>Nexus ESECCinfãesCTE, Perfboard Designer v${VERSAO}. Gerado em ${esc(agora)}.</p></footer>
</section>`;
  // Se couber tudo numa folha A4, é uma só; se não, o desenho fica na primeira, maior, e as tabelas na segunda.
  // Alturas em milímetros, medidas na folha: as partes fixas (margens, banners, títulos, identificação e notas)
  // somam 150; uma tabela leva 18 e mais 5,8 por linha; o material, 11 e mais 6 por linha.
  const alturaDaTabela = (n) => (n ? 18 + 5.8 * n : 0);
  const altura =
    150 +
    Math.min(126, (Math.min(186, svgW * 0.2646) * svgH) / svgW) +
    alturaDaTabela(ligacoes.length) +
    alturaDaTabela(colocados.length) +
    alturaDaTabela(linhasDeMaterial.length);
  // Verso: uma folha só para ele, com o desenho tão grande quanto couber
  const folhaDoVerso = verso
    ? folha(
        " duas verso",
        "Verso da placa",
        `<p class="dados">${nomeDaPlaca}. ${placa.type === "breadboard" ? "Vista por trás, espelhada, com as tiras que ligam os furos por dentro." : "Vista do lado do cobre, espelhada, tal como se vê ao soldar."} A tracejado, o contorno dos componentes que estão do outro lado.</p>
${figura(true)}
<div class="sec notas"><h2>Notas</h2><div class="pauta">${"<i></i>".repeat(9)}</div></div>`,
      )
    : "";
  // Tamanho real: 2,54 mm por furo, sem os banners (para caber) e com uma linha de 50 mm para conferir a escala. Uma
  // placa mais larga do que a folha fica ao alto.
  const mmW = (svgW * 2.54) / HS,
    mmH = (svgH * 2.54) / HS;
  const deLado = mmW > 186;
  const mm = (v) => v.toFixed(2);
  const figuraReal = (doVerso) =>
    `<figure><figcaption>${doVerso ? "Verso, espelhado" : "Frente"}</figcaption>${
      deLado
        ? `<svg viewBox="0 0 ${svgH} ${svgW}" style="width:${mm(mmH)}mm;height:${mm(mmW)}mm" role="img" aria-label="${doVerso ? "Verso" : "Frente"} em tamanho real"><g transform="translate(${svgH},0) rotate(90)">${desenha(doVerso)}</g></svg>`
        : `<svg viewBox="0 0 ${svgW} ${svgH}" style="width:${mm(mmW)}mm;height:${mm(mmH)}mm" role="img" aria-label="${doVerso ? "Verso" : "Frente"} em tamanho real">${desenha(doVerso)}</svg>`
    }</figure>`;
  const folhaReal = (figuras) => `<section class="folha real">
<h1>Tamanho real (1:1)</h1>
<p class="sub">${esc(name)}</p>
<p class="dados">${nomeDaPlaca}. Imprima a 100 %, sem ajustar à página.</p>
${figuras}
<div class="regua"><svg viewBox="0 0 52 5" style="width:52mm;height:5mm" role="img" aria-label="Linha de 50 mm"><path d="M1 2.5H51M1 .5V4.5M51 .5V4.5M11 1.5V3.5M21 1.5V3.5M31 1.5V3.5M41 1.5V3.5" stroke="#1F2A22" stroke-width=".25" fill="none"/></svg><p>Esta linha tem de medir 50 mm no papel. Se não medir, a escala da impressão não está a 100 %.</p></div>
<footer><p>${esc(ESCOLA)}. Desenvolvido por ${AUTOR}.<br>Nexus ESECCinfãesCTE, Perfboard Designer v${VERSAO}. Gerado em ${esc(agora)}.</p></footer>
</section>`;
  const alturaReal = deLado ? mmW : mmH;
  const folhasReais = !real
    ? ""
    : !verso
      ? folhaReal(figuraReal(false))
      : 2 * alturaReal + 16 <= 205
        ? folhaReal(figuraReal(false) + figuraReal(true))
        : folhaReal(figuraReal(false)) + folhaReal(figuraReal(true));
  const corpo =
    (altura <= 294
      ? folha("", "Esquema de montagem em placa", `${desenho}\n${ligacoesEMaterial}\n${notas}`)
      : folha(" duas", "Esquema de montagem em placa", `${desenho}\n${notas}`) +
        folha(" duas", "Ligações e material", ligacoesEMaterial)) +
    folhaDoVerso +
    folhasReais;
  // só corre o código marcado com este número, criado agora: o dos dois botões da folha
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return `<!DOCTYPE html><html lang="pt-PT"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'">
<title>Esquema — ${esc(name)}</title>
<style>${LETRAS_CSS}${ESTILOS_FOLHA}</style></head>
<body><div class="barra"><button type="button" id="bImprimir">Imprimir ou guardar em PDF</button><button type="button" id="bFechar" class="leve">Fechar</button><span>Na janela de impressão escolha papel A4 e deixe as margens em «Predefinição»${real ? " e a escala a 100 %" : ""}.</span></div>
${corpo}
<script nonce="${nonce}">document.getElementById("bImprimir").addEventListener("click",function(){window.print()});document.getElementById("bFechar").addEventListener("click",function(){window.close()});<\/script></body></html>`;
}

// ─── Ícones (traço de 24×24; os dos componentes seguem os símbolos de esquema) ───
const ICONES = {
  select: <path d="M6 3.5l11 9-5 .9 3 5.6-2 1-3-5.6-4 3.3z" fill="currentColor" stroke="none" />,
  pan: (
    <path d="M8 11V5.5a1.5 1.5 0 013 0V10m0-5.5v-1a1.5 1.5 0 013 0V10m0-5a1.5 1.5 0 013 0v7m0-4.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6.5 7h-1c-2.5 0-4-1-5.5-3l-3.2-4.7a1.6 1.6 0 012.6-1.8L8 13" />
  ),
  eraser: (
    <>
      <path d="M9 20h11M5.2 15.2l8.6-8.6a2 2 0 012.8 0l2.3 2.3a2 2 0 010 2.8L11.6 19H8z" />
      <path d="M10.5 9.9l5.1 5.1" />
    </>
  ),
  wire: (
    <>
      <path d="M5 17L19 7" />
      <circle cx="5" cy="17" r="2.2" fill="currentColor" />
      <circle cx="19" cy="7" r="2.2" fill="currentColor" />
    </>
  ),
  rail: (
    <>
      <path d="M3 12h18" strokeWidth="3.4" />
      <path d="M6 12h.01M12 12h.01M18 12h.01" stroke="#fff" strokeWidth="1.8" />
    </>
  ),
  jumper: (
    <>
      <path d="M4 17C4 5 20 5 20 17" strokeDasharray="3 2.6" />
      <circle cx="4" cy="17" r="2" fill="currentColor" />
      <circle cx="20" cy="17" r="2" fill="currentColor" />
    </>
  ),
  resistor: (
    <>
      <path d="M2 12h4m12 0h4" />
      <rect x="6" y="8.5" width="12" height="7" rx="1" />
    </>
  ),
  capacitor: <path d="M2 12h8m4 0h8M10 6v12M14 6v12" />,
  led: <path d="M2 14h6m7 0h7M8 9v10l7-5zM15 9v10M15 6l3-3m-.5 5.5l3-3" />,
  diode: <path d="M2 12h6m8 0h6M8 7v10l8-5zM16 7v10" />,
  ic: (
    <>
      <rect x="7" y="4" width="10" height="16" rx="1.5" />
      <path d="M7 8H4m3 4H4m3 4H4m13-8h3m-3 4h3m-3 4h3M10.5 4a1.5 1.5 0 003 0" />
    </>
  ),
  header: (
    <>
      <rect x="3" y="9" width="4.2" height="6" />
      <rect x="9.9" y="9" width="4.2" height="6" />
      <rect x="16.8" y="9" width="4.2" height="6" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <circle cx="8" cy="10" r="2.7" />
      <circle cx="16" cy="10" r="2.7" />
      <path d="M6.4 11.6l3.2-3.2M14.4 11.6l3.2-3.2M8 16v4.5M16 16v4.5" />
    </>
  ),
  label: <path d="M7 18l5-13 5 13M9 13.5h6" />,
  library: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  guardar: <path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" />,
  guardarComo: <path d="M12 20H5V4h11l3 3v3M8 4v5h7V4M8 20v-6h4M17.5 13.5v7M14 17h7" />,
  abrir: <path d="M3.5 19V6h6l2 2.5h9V19z" />,
  ficheiro: <path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4" />,
  descarregar: <path d="M12 4v11m-4-4l4 4 4-4M5 19h14" />,
  carregar: <path d="M12 15V4m-4 4l4-4 4 4M5 19h14" />,
  imprimir: <path d="M7 9V4h10v5M7 17H4.5v-7h15v7H17M7 14h10v6H7z" />,
  codigo: <path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14" />,
  imagem: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="1.5" />
      <path d="M4 16l4.5-4.5 4 4 3-3L20 17" />
      <circle cx="15.5" cy="9" r="1.3" />
    </>
  ),
  manual: <path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13" />,
  nexus: <path d="M4 11.5L12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5" />,
  painel: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="1.5" />
      <path d="M9.5 5v14" />
    </>
  ),
  mais: <path d="M12 5v14M5 12h14" />,
  menos: <path d="M5 12h14" />,
  ajustar: <path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4M8.5 12h7M12 9v6" />,
  escura: <path d="M19 14.5A7.5 7.5 0 019.5 5 7.5 7.5 0 1019 14.5z" />,
  ajuda: <path d="M9 9.2a3 3 0 115 2.2c-1.2 1-2 1.5-2 3M12 18v.01" />,
  fechar: <path d="M6 6l12 12M18 6L6 18" />,
  anular: <path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3" />,
  refazer: <path d="M16 5l4 4-4 4m4-4H10a5 5 0 000 10h3" />,
  lixo: <path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5" />,
  editar: <path d="M5 19l1-4L16.5 4.5l3 3L9 18zM14 7l3 3" />,
  rodar: <path d="M19 12a7 7 0 11-2.2-5.1M19 3.5v4.2h-4.2" />,
  inverter: <path d="M7 4L3.5 7.5 7 11M3.5 7.5H19M17 13l3.5 3.5L17 20M20.5 16.5H5" />,
  novo: <path d="M6 3.5h8l4 4v13H6zM12 10.5v6M9 13.5h6" />,
  duplicar: <path d="M9 9h10v10H9zM15 9V5H5v10h4" />,
  certo: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  seta: <path d="M7 10l5 5 5-5" />,
};
function Icone({ nome }) {
  return (
    <svg className="pb-ic" viewBox="0 0 24 24" aria-hidden="true">
      {ICONES[nome]}
    </svg>
  );
}

// ─── Peças da interface (fora do componente principal, para não serem montadas de novo a cada desenho) ───
// Interruptor de ligar e desligar
function Interruptor({ ligado, aoMudar, children, ...resto }) {
  return (
    <button
      type="button"
      className="pb-int"
      role="switch"
      aria-checked={ligado}
      onClick={() => aoMudar(!ligado)}
      {...resto}
    >
      <i aria-hidden="true" />
      {children}
    </button>
  );
}
// Escolha de uma entre poucas opções: [valor, texto]
function Segmentos({ rotulo, valor, opcoes, aoMudar, largo }) {
  return (
    <div className={largo ? "pb-seg largo" : "pb-seg"} role="group" aria-label={rotulo}>
      {opcoes.map(([v, texto]) => (
        <button key={v} type="button" aria-pressed={valor === v} onClick={() => aoMudar(v)}>
          {texto}
        </button>
      ))}
    </div>
  );
}
// Menu de um botão da barra superior. Setas para andar, Escape para fechar; fecha também ao clicar fora.
function Menu({ rotulo, icone, itens }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null),
    botao = useRef(null);
  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => {
      if (raiz.current && !raiz.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora, true);
    raiz.current?.querySelector('[role="menuitem"]')?.focus();
    return () => document.removeEventListener("pointerdown", fora, true);
  }, [aberto]);
  const teclas = (e) => {
    if (e.key === "Tab") {
      setAberto(false);
      return;
    }
    if (e.key === "Escape") {
      e.stopPropagation();
      setAberto(false);
      botao.current?.focus();
      return;
    }
    const passo = { ArrowDown: 1, ArrowUp: -1, Home: "primeiro", End: "ultimo" }[e.key];
    if (!passo) return;
    e.preventDefault();
    e.stopPropagation();
    const lista = [...raiz.current.querySelectorAll('[role="menuitem"]')].filter(
      (n) => n.offsetParent !== null,
    );
    const i = lista.indexOf(document.activeElement);
    const novo =
      passo === "primeiro"
        ? 0
        : passo === "ultimo"
          ? lista.length - 1
          : (i + passo + lista.length) % lista.length;
    lista[novo]?.focus();
  };
  return (
    <div className="pb-menu" ref={raiz}>
      <button
        type="button"
        ref={botao}
        className="pb-b"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={rotulo}
        title={rotulo}
        onClick={() => setAberto((a) => !a)}
      >
        <Icone nome={icone} />
        <span>{rotulo}</span>
        <span aria-hidden="true">
          <Icone nome="seta" />
        </span>
      </button>
      {aberto && (
        <div className="pb-itens" role="menu" aria-label={rotulo} onKeyDown={teclas}>
          {itens.map((it, i) =>
            it === "-" ? (
              <hr key={i} />
            ) : it.href ? (
              <a
                key={i}
                role="menuitem"
                className={it.classe}
                href={it.href}
                target={it.fora ? "_blank" : undefined}
                rel={it.fora ? "noopener" : undefined}
                onClick={() => setAberto(false)}
              >
                <Icone nome={it.icone} />
                {it.texto}
              </a>
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                onClick={() => {
                  setAberto(false);
                  botao.current?.focus();
                  it.accao();
                }}
              >
                <Icone nome={it.icone} />
                {it.texto}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
// Janela: o foco entra nela ao abrir, não sai com o Tab e volta ao botão que a abriu quando fecha.
// Fecha no «×», no Escape (tratado com os outros atalhos) e ao clicar fora.
function Janela({ titulo, aoFechar, largura = 460, papel = "dialog", semX, rodape, children }) {
  const caixa = useRef(null),
    fora = useRef(false);
  const idTitulo = useMemo(() => `pb-titulo-${Math.random().toString(36).slice(2, 9)}`, []);
  useEffect(() => {
    const antes = document.activeElement;
    const el = caixa.current;
    if (el && !el.contains(document.activeElement)) {
      const alvo =
        el.querySelector("[data-foco]") || el.querySelector(".pb-corpo input, .pb-corpo button") || el;
      alvo.focus();
      if (alvo.select) alvo.select();
    }
    return () => {
      if (antes && antes.isConnected && antes !== document.body) antes.focus({ preventScroll: true });
    };
  }, []);
  const prendeFoco = (e) => {
    if (e.key !== "Tab") return;
    const lista = [
      ...caixa.current.querySelectorAll("button:not(:disabled), input:not(:disabled), select, a[href]"),
    ].filter((n) => n.offsetParent !== null);
    if (!lista.length) return;
    const primeiro = lista[0],
      ultimo = lista[lista.length - 1];
    if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === caixa.current)) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };
  return (
    <div
      className="pb-veu"
      onMouseDown={(e) => {
        fora.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // só conta como «clicar fora» se o botão do rato também foi premido fora
        if (fora.current && e.target === e.currentTarget) aoFechar();
      }}
    >
      <div
        ref={caixa}
        className="pb-janela"
        style={{ maxWidth: largura }}
        role={papel}
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        onKeyDown={prendeFoco}
      >
        <div className="pb-cabeca">
          <h2 id={idTitulo}>{titulo}</h2>
          {!semX && (
            <button
              type="button"
              className="pb-bt icone"
              aria-label="Fechar"
              title="Fechar"
              onClick={aoFechar}
            >
              <Icone nome="fechar" />
            </button>
          )}
        </div>
        <div className="pb-corpo">{children}</div>
        {rodape && <div className="pb-rodape">{rodape}</div>}
      </div>
    </div>
  );
}
// Desenho pequeno da pegada de um componente da biblioteca
function Pegada({ def }) {
  const P = 10;
  return (
    <svg
      className="pb-pegada"
      viewBox={`0 0 ${def.w * P + 2} ${def.h * P + 2}`}
      preserveAspectRatio="xMinYMid meet"
      aria-hidden="true"
    >
      <rect x="1" y="1" width={def.w * P} height={def.h * P} rx="2.5" fill={def.bodyColor || "#333"} />
      {def.pins.map((p, i) => (
        <circle key={i} cx={1 + (p.c + 0.5) * P} cy={1 + (p.r + 0.5) * P} r="2.4" fill="#e6e6e6" />
      ))}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CAMPO NUMÉRICO (fora do componente principal, como a Janela)
// Enquanto se escreve, o campo mostra o que foi escrito; o valor em vigor fica sempre
// dentro dos limites e volta ao campo quando se sai dele.
// ═══════════════════════════════════════════════════════════════════
function CampoNumero({ valor, aoMudar, minimo, maximo, paraTexto, deTexto, ...resto }) {
  const formata = (v) => (paraTexto ? paraTexto(v) : String(v));
  const [texto, setTexto] = useState(() => formata(valor));
  const [emEdicao, setEmEdicao] = useState(false);
  const campo = useRef(null);
  // se o valor mudar por fora (outro campo) e este não tiver o cursor, volta a mostrar o valor em vigor
  useEffect(() => {
    if (emEdicao && document.activeElement !== campo.current) setEmEdicao(false);
  }, [valor]);
  const interpreta = (t) => {
    if (typeof t !== "string" || !t.trim()) return null;
    const n = deTexto ? deTexto(t) : Number(t);
    return Number.isFinite(n) ? limita(Math.round(n), minimo, maximo) : null;
  };
  return (
    <input
      type="number"
      {...resto}
      ref={campo}
      value={emEdicao ? texto : formata(valor)}
      onFocus={() => {
        setTexto(formata(valor));
        setEmEdicao(true);
      }}
      onChange={(e) => {
        setTexto(e.target.value);
        setEmEdicao(true);
        const n = interpreta(e.target.value);
        if (n !== null && n !== valor) aoMudar(n);
      }}
      onBlur={() => setEmEdicao(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.target.blur();
      }}
    />
  );
}

// Campo de texto que só altera o desenho quando se confirma: ao sair dele ou com Enter. Escape repõe o que lá estava.
function CampoTexto({ valor, aoConfirmar, ...resto }) {
  const [texto, setTexto] = useState(null); // null: mostra o valor em vigor
  const desiste = useRef(false);
  return (
    <input
      {...resto}
      data-confirma="1"
      value={texto === null ? valor : texto}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={() => {
        if (!desiste.current && texto !== null && texto !== valor) aoConfirmar(texto);
        desiste.current = false;
        setTexto(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.target.blur();
        if (e.key === "Escape") desiste.current = true; // o atalho geral tira a seguir o cursor do campo
      }}
    />
  );
}
// Confirma o que estiver a ser escrito num desses campos, antes de mudar de componente, guardar ou imprimir
const confirmaCampo = () => {
  const el = document.activeElement;
  if (el && el.dataset && el.dataset.confirma) el.blur();
};

// ═══════════════════════════════════════════════════════════════════
// LIMITE DE ERRO
// Se o desenho deixar de poder ser mostrado, o programa não fica em branco: guarda na cópia
// automática o que estava na bancada e deixa recuperar essa cópia ou recomeçar.
// ═══════════════════════════════════════════════════════════════════
class LimiteDeErro extends React.Component {
  constructor(props) {
    super(props);
    this.state = { erro: null, vez: 0, arranque: null, copiaEm: null };
    this.memoria = { dados: null }; // o programa deixa aqui a função que devolve o desenho mais recente
  }
  static getDerivedStateFromError(erro) {
    return { erro };
  }
  componentDidCatch() {
    // ao ser recuperada, a cópia passa pela validação, que deixa de fora o que estiver mal formado
    let m = null;
    try {
      m = this.memoria.dados ? this.memoria.dados() : null;
    } catch {}
    if (m && Array.isArray(m.components) && m.components.length)
      this.setState({ copiaEm: escreveCopiaAutomatica(m) }); // volta a desenhar o aviso, já com esta cópia
  }
  recomeca(arranque) {
    this.setState((s) => ({ erro: null, vez: s.vez + 1, arranque }));
  }
  render() {
    if (!this.state.erro)
      return <PerfboardApp key={this.state.vez} arranque={this.state.arranque} memoria={this.memoria} />;
    let copia = null;
    const texto = store.get(CHAVE_AUTO);
    try {
      const d = JSON.parse(texto);
      if (d && Array.isArray(d.components) && d.components.length) {
        const quando = new Date(d.savedAt);
        copia = {
          nome: String(d.nomeOriginal ?? d.projectName ?? "").replace(/^\(auto\) /, "") || "Sem título",
          data: Number.isNaN(quando.getTime()) ? "data desconhecida" : dataEHora(quando),
          conteudo: contaPecas(d.components),
        };
      }
    } catch {}
    return (
      <div className="pb-app">
        <style>{ESTILOS}</style>
        <header className="pb-topo">
          <div className="pb-marca">
            {IDENTIDADE.logotipo && <img className="pb-logo" src={IDENTIDADE.logotipo} alt={ESCOLA} />}
            <div>
              <h1>Perfboard Designer</h1>
              <p>Nexus ESECCinfãesCTE</p>
            </div>
          </div>
        </header>
        <div className="pb-filete" aria-hidden="true" />
        <main className="pb-falha" role="alert">
          <h2>O desenho não pôde ser mostrado</h2>
          <p>Ocorreu um erro no programa. Os projetos guardados não foram afetados.</p>
          <p>
            {copia
              ? `Há uma cópia automática de «${copia.nome}», de ${copia.data}, com ${copia.conteudo}.`
              : "Não há cópia automática para recuperar."}
          </p>
          <div className="pb-linha">
            {copia && (
              <button type="button" className="pb-bt cheio" onClick={() => this.recomeca("recuperar")}>
                Recuperar a cópia automática
              </button>
            )}
            {copia && (
              <button
                type="button"
                className="pb-bt"
                onClick={() =>
                  descarrega(
                    new Blob([texto], { type: "application/json" }),
                    `${nomeDeFicheiro(copia.nome)}_copia.perfboard.json`,
                  )
                }
              >
                Descarregar a cópia em ficheiro
              </button>
            )}
            <button type="button" className="pb-bt" onClick={() => this.recomeca("vazio")}>
              Recomeçar com a placa vazia
            </button>
          </div>
          <p className="pb-nota">
            Erro: {String((this.state.erro && this.state.erro.message) || this.state.erro)}
          </p>
        </main>
      </div>
    );
  }
}

// ═══════════════════════════════════════════════════════════════════
// BANCADA: MEDIDAS E ENQUADRAMENTO
// A «mesa» é o conjunto das placas visíveis (frente, verso ou as duas), cada uma com o seu título por cima.
// O zoom muda as medidas das placas, não as dos títulos.
// ═══════════════════════════════════════════════════════════════════
function medeMesa(w, h, zoom, vista, empilhada) {
  const lw = w * zoom,
    lh = h * zoom + TITULO_PLACA;
  const canto = { x: 0, y: 0 };
  if (vista !== "ambas") return { w: lw, h: lh, frente: canto, verso: canto };
  return empilhada
    ? { w: lw, h: lh * 2 + INTERVALO_PLACAS, frente: canto, verso: { x: 0, y: lh + INTERVALO_PLACAS } }
    : { w: lw * 2 + INTERVALO_PLACAS, h: lh, frente: canto, verso: { x: lw + INTERVALO_PLACAS, y: 0 } };
}
// O maior zoom com que tudo cabe na bancada. Com as duas placas, põe-nas lado a lado ou uma por cima da
// outra, conforme o que as deixar maiores.
function enquadra(w, h, vista, larguraTela, alturaTela) {
  const margem = Math.min(larguraTela, alturaTela) < 500 ? 8 : 20;
  const lw = Math.max(40, larguraTela - 2 * margem),
    lh = Math.max(40, alturaTela - 2 * margem);
  const cabe = (a, b) => limita(Math.min(a, b), ZOOM_MIN, ZOOM_MAX);
  if (vista !== "ambas") return { zoom: cabe(lw / w, (lh - TITULO_PLACA) / h), empilhada: false };
  const aoLado = cabe((lw - INTERVALO_PLACAS) / (2 * w), (lh - TITULO_PLACA) / h);
  const porCima = cabe(lw / w, (lh - INTERVALO_PLACAS - 2 * TITULO_PLACA) / (2 * h));
  return porCima > aoLado ? { zoom: porCima, empilhada: true } : { zoom: aoLado, empilhada: false };
}

// ═══════════════════════════════════════════════════════════════════
// DESENHO DA PLACA, POR CAMADAS
// Cada camada só se refaz quando muda o que ela mostra: passar o rato, aproximar ou deslocar a placa não
// obriga a desenhar outra vez os furos nem os componentes.
// ═══════════════════════════════════════════════════════════════════
// Tamanho das letras da placa, em unidades do desenho. No ecrã, com a placa reduzida, crescem (--letra, posta pela
// placa conforme o zoom); nas exportações vale o tamanho normal, porque os estilos ficam de fora.
const letraDaPlaca = (tamanho) => ({
  fontSize: tamanho,
  style: { fontSize: `calc(${tamanho}px * var(--letra, 1))` },
});
// Texto por cima do desenho, com um contorno que o separa da placa. Na placa verde não muda a cor escolhida; no papel e
// nas breadboards, que são claras («papel»), escurece-a até se ler
function Etiqueta({ x, y, tamanho, cor, papel, ancora = "middle", children }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={ancora}
      {...letraDaPlaca(tamanho)}
      fontFamily={LETRA_MONO}
      fontWeight={700}
      fill={papel ? corNoPapel(cor) : cor}
      paintOrder="stroke"
      stroke={papel ? "#FFFFFF" : contornoPara(cor)}
      strokeWidth={2}
      strokeLinejoin="round"
    >
      {children}
    </text>
  );
}
// Por baixo de um fio claro numa placa clara (ou no papel): uma orla escura, para ele se ver
function Orla({ fundoClaro, cor, largura, d }) {
  if (!fundoClaro || luminancia(cor) < 0.55) return null;
  return <path d={d} stroke="#66756B" strokeWidth={largura + 1.6} strokeLinecap="round" fill="none" />;
}
// Coordenadas escritas na placa: os números das colunas e as letras das linhas, { chave, x, y, texto }
function coordenadasDe(placa, verso) {
  const w = BP * 2 + (placa.cols - 1) * HS;
  const tiras = placa.modelo === "tiras";
  const lista = [];
  for (let c = 0; c < placa.cols; c++) {
    const { x } = hp(0, c);
    // numa breadboard, os números estão junto das tiras, entre estas e as calhas
    (tiras ? [hp(2, 0).y, hp(15, 0).y] : [8.5]).forEach((y, i) =>
      lista.push({ chave: `c${c}_${i}`, x: verso ? w - x : x, y, texto: c + 1 }),
    );
  }
  for (let r = 0; r < placa.rows; r++) {
    const letra = tiras ? LINHAS_BB[r] : letraDaLinha(r);
    if (!letra || letra === "+" || letra === "−") continue;
    lista.push({ chave: `r${r}`, x: verso ? w - 8 : 8, y: hp(r, 0).y, texto: letra });
    if (tiras) lista.push({ chave: `d${r}`, x: verso ? 8 : w - 8, y: hp(r, 0).y, texto: letra });
  }
  return lista;
}
// Placa, imagem de fundo, barras e canal central da breadboard, e coordenadas
const CamadaDaPlaca = React.memo(function CamadaDaPlaca({ placa, verso, papel, imagem, opacidade }) {
  const w = BP * 2 + (placa.cols - 1) * HS,
    h = BP * 2 + (placa.rows - 1) * HS;
  const bb = placa.type === "breadboard";
  const corCoord = papel ? "#333" : bb && (!verso || placa.modelo === "tiras") ? "#4A3F2A" : "#DCEBDF";
  const coords = coordenadasDe(placa, verso).map(({ chave, x, y, texto }) => (
    <text
      key={chave}
      x={x}
      y={y}
      dy="0.36em"
      textAnchor="middle"
      {...letraDaPlaca(8.5)}
      fontFamily={LETRA_MONO}
      fontWeight={500}
      fill={corCoord}
    >
      {texto}
    </text>
  ));
  const tiras = placa.modelo === "tiras";
  // as tiras de metal por dentro (no verso) e as riscas das calhas (na frente)
  const interior = [];
  if (tiras) {
    const { inicio, fim } = calhasDe(placa);
    const x0 = hp(0, inicio).x - 8,
      x1 = hp(0, inicio + fim - 1).x + 8;
    LINHAS_BB.forEach((l, r) => {
      if (l !== "+" && l !== "−") return;
      const y = hp(r, 0).y;
      if (verso)
        interior.push(
          <rect key={`t${r}`} x={w - x1} y={y - 6} width={x1 - x0} height={12} rx={3} fill="#B9BDB6" />,
        );
      else {
        const yr = l === "+" ? y - 11 : y + 11;
        interior.push(
          <line
            key={`t${r}`}
            x1={x0}
            y1={yr}
            x2={x1}
            y2={yr}
            stroke={l === "+" ? "#C62F24" : "#2B5FC0"}
            strokeWidth={1.6}
          />,
        );
      }
    });
    if (verso)
      for (let c = 0; c < placa.cols; c++)
        [3, 10].forEach((r) =>
          interior.push(
            <rect
              key={`t${r}_${c}`}
              x={w - hp(0, c).x - 6}
              y={hp(r, 0).y - 8}
              width={12}
              height={4 * HS + 16}
              rx={3}
              fill="#B9BDB6"
            />,
          ),
        );
  }
  // sinal da calha de alimentação, na margem direita, à altura da linha de furos
  const sinal = (r, texto, cor) => (
    <text
      key={`s${r}`}
      x={w - 9}
      y={hp(r, 0).y}
      dy="0.36em"
      textAnchor="middle"
      {...letraDaPlaca(11)}
      fill={cor}
      fontFamily={LETRA_MONO}
      fontWeight={700}
    >
      {texto}
    </text>
  );
  return (
    <>
      <rect
        x={0.75}
        y={0.75}
        width={w - 1.5}
        height={h - 1.5}
        rx={6}
        fill={
          tiras
            ? verso
              ? "#E4E0D4"
              : "#F1EEE4"
            : papel
              ? verso
                ? "#F3EEDD"
                : "#E8F0E0"
              : verso
                ? "#195628"
                : bb
                  ? "#D6CCB3"
                  : "#196437"
        }
        stroke={bb ? "#9B8669" : papel ? "#1E5631" : "#20B658"}
        strokeWidth={1.5}
      />
      {imagem && !verso && (
        <image
          href={imagem}
          x={0}
          y={0}
          width={w}
          height={h}
          opacity={opacidade}
          preserveAspectRatio="xMidYMid meet"
        />
      )}
      {tiras && (
        <rect
          x={4}
          y={hp(8, 0).y - 4}
          width={w - 8}
          height={HS + 8}
          rx={3}
          fill={verso ? "#CFCABC" : "#DAD5C6"}
        />
      )}
      {interior}
      {bb && !tiras && (
        <rect
          x={BP - 4}
          y={hp(placa.gapAfterRow || 7, 0).y - HS / 2 + 2}
          width={w - BP * 2 + 8}
          height={HS - 4}
          rx={2}
          fill={verso && !papel ? "#0a3a1a" : "#b8a888"}
          opacity={0.5}
        />
      )}
      {coords}
      {bb &&
        !verso &&
        (tiras
          ? LINHAS_BB.map((l, r) =>
              l === "+" || l === "−" ? sinal(r, l, l === "+" ? "#9E1B14" : "#2B2FA8") : null,
            )
          : [
              sinal(0, "+", "#9E1B14"),
              sinal(1, "+", "#9E1B14"),
              sinal(placa.rows - 2, "−", "#2B2FA8"),
              sinal(placa.rows - 1, "−", "#2B2FA8"),
            ])}
    </>
  );
});
// Furos: a cor do que lá está soldado, a cor da rede (se «Redes» estiver ligado) e os alertas
const CamadaDosFuros = React.memo(function CamadaDosFuros({ placa, verso, papel, cores, redes, alertas }) {
  const w = BP * 2 + (placa.cols - 1) * HS;
  const bb = placa.type === "breadboard";
  const furos = [];
  for (let r = 0; r < placa.rows; r++) {
    const l = placa.modelo === "tiras" ? LINHAS_BB[r] : null;
    const barra = l ? l === "+" || l === "−" : bb && (placa.powerRows || []).includes(r);
    const mais = l ? l === "+" : r < 2;
    const ilha =
      verso && !l
        ? "#c9a84c"
        : barra
          ? mais
            ? "#cc3333"
            : "#3333cc"
          : l
            ? "#BDB7A4"
            : bb
              ? "#e8dcc8"
              : papel
                ? "#ccc"
                : "#1a472a";
    for (let c = 0; c < placa.cols; c++) {
      const { x, y } = hp(r, c);
      if (bb && !temFuro(placa, r, c)) continue;
      const px = verso ? w - x : x;
      const k = hk(r, c);
      const cor = redes[k] || cores[k];
      furos.push(
        <g key={k}>
          <circle
            cx={px}
            cy={y}
            r={PR}
            fill={ilha}
            stroke={verso ? "#a8893a" : papel ? "#999" : "#0f3520"}
            strokeWidth={0.7}
            opacity={papel ? 0.4 : 0.5}
          />
          <circle
            cx={px}
            cy={y}
            r={HR}
            fill={cor || (papel ? "#fff" : verso ? "#1a1a1a" : "#0a0a0a")}
            stroke={cor || (papel ? "#777" : "#333")}
            strokeWidth={cor ? 1.5 : 0.5}
          />
          {alertas[k] && (
            <circle
              cx={px}
              cy={y}
              r={PR + 3}
              fill="none"
              stroke={bb ? "#8A5A00" : "#ff0"}
              strokeWidth={2}
              strokeDasharray="3,2"
              opacity={0.9}
            />
          )}
        </g>,
      );
    }
  }
  return <>{furos}</>;
});
// Nomes dos pinos, dentro do corpo e ao lado de cada pino. Numa só fila, os que não são números ficam por fora;
// com as duas filas pegadas não há lugar para eles
function nomesDosPinos(comp, cor, claro) {
  const { r, c } = comp.origin;
  const w = comp.w || 1,
    h = comp.h || 1;
  const uma = w === 1 || h === 1;
  // uma só fila não tem «rot» que chegue para saber como está: conta a forma
  const emPe = uma ? w === 1 : (comp.rot || 0) % 180 === 90;
  if (!uma && (emPe ? w : h) < 4) return null;
  return pinosDe(comp).map((p, i) => {
    if (!p.n || (uma && /^\d+$/.test(p.n))) return null;
    const { x, y } = hp(p.r, p.c);
    // lado do corpo para onde se escreve
    const sentido = (emPe ? p.c === c : p.r === r) ? 1 : -1;
    const d = uma ? -11 : 6 * sentido;
    const [tx, ty] = emPe ? [x + d, y] : [x, y + d];
    const fundo = uma
      ? { paintOrder: "stroke", stroke: claro ? "#FFFFFF" : "#0C2416", strokeWidth: 1.6 }
      : {};
    return (
      <text
        key={`n${i}`}
        x={tx}
        y={ty}
        dy="0.36em"
        {...letraDaPlaca(7)}
        {...fundo}
        fontFamily={LETRA_MONO}
        fontWeight={600}
        textAnchor={uma || sentido < 0 ? "end" : "start"}
        fill={uma ? (claro ? "#222" : "#fff") : cor}
        transform={emPe ? undefined : `rotate(90,${tx},${ty})`}
      >
        {p.n}
      </text>
    );
  });
}
// Medidas e cores do corpo de um integrado ou de um componente da biblioteca. No papel, o corpo é claro, para gastar
// menos tinta. Os componentes da v3.x não têm rotação: mantêm a marca do pino 1 e o texto que tinham («antigo»)
function corpoDe(comp, papel) {
  const modulo = comp.type === "library";
  const { x: ox, y: oy } = hp(comp.origin.r, comp.origin.c);
  const w = ((comp.w || 1) - 1) * HS,
    h = ((comp.h || 1) - 1) * HS;
  const tinta = modulo ? comp.bodyColor || "#333" : "#1a1a2e";
  return {
    modulo,
    antigo: comp.rot === undefined,
    ox,
    oy,
    w,
    h,
    m: modulo ? 6 : 5,
    cx: ox + w / 2,
    cy: oy + h / 2,
    tinta,
    corpo: papel ? "#EFEFEF" : tinta,
  };
}
// Desenho de um componente na frente da placa: só as formas. Os textos vão à parte (escreveComponente)
// («claro»: a placa é clara; «papel»: é para a folha impressa, com menos tinta e as cores mais escuras)
function desenhaComponente(comp, claro, papel) {
  if (comp.type === "rail") {
    const f = hp(comp.from.r, comp.from.c),
      a = hp(comp.to.r, comp.to.c);
    return (
      <>
        <Orla fundoClaro={claro} cor={comp.color} largura={4} d={`M${f.x},${f.y} L${a.x},${a.y}`} />
        <line x1={f.x} y1={f.y} x2={a.x} y2={a.y} stroke={comp.color} strokeWidth={4} strokeLinecap="round" />
        {furosDaBarra(comp).map((p, i) => {
          const { x, y } = hp(p.r, p.c);
          return <circle key={i} cx={x} cy={y} r={3} fill={comp.color} stroke="#fff" strokeWidth={0.6} />;
        })}
      </>
    );
  }
  if (comp.type === "wire" || comp.type === "jumper") {
    const f = hp(comp.from.r, comp.from.c),
      t = hp(comp.to.r, comp.to.c);
    const arco = `M${f.x},${f.y} Q${(f.x + t.x) / 2},${Math.min(f.y, t.y) - 14} ${t.x},${t.y}`;
    return (
      <>
        <Orla
          fundoClaro={claro}
          cor={comp.color}
          largura={2}
          d={comp.type === "wire" ? `M${f.x},${f.y} L${t.x},${t.y}` : arco}
        />
        {comp.type === "wire" ? (
          <line
            x1={f.x}
            y1={f.y}
            x2={t.x}
            y2={t.y}
            stroke={comp.color}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        ) : (
          <path d={arco} stroke={comp.color} strokeWidth={2} fill="none" strokeDasharray="4,3" />
        )}
        <circle cx={f.x} cy={f.y} r={2.5} fill={comp.color} />
        <circle cx={t.x} cy={t.y} r={2.5} fill={comp.color} />
      </>
    );
  }
  if (["resistor", "capacitor", "led", "diode"].includes(comp.type)) {
    const f = hp(comp.from.r, comp.from.c),
      t = hp(comp.to.r, comp.to.c);
    const mx = (f.x + t.x) / 2,
      my = (f.y + t.y) / 2;
    const dx = t.x - f.x,
      dy = t.y - f.y,
      len = Math.sqrt(dx * dx + dy * dy);
    const bl = Math.min(len * 0.5, 20);
    return (
      <>
        <line x1={f.x} y1={f.y} x2={t.x} y2={t.y} stroke="#888" strokeWidth={1.5} />
        {comp.type === "resistor" && (
          <>
            <rect
              x={mx - bl / 2}
              y={my - 4}
              width={bl}
              height={8}
              rx={1.5}
              fill="#d4a574"
              stroke="#8B6914"
              strokeWidth={1}
              transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI},${mx},${my})`}
            />
            {[0.25, 0.4, 0.55, 0.75].map((p, i) => (
              <circle
                key={i}
                cx={mx + (dx / len) * bl * (p - 0.5)}
                cy={my + (dy / len) * bl * (p - 0.5)}
                r={1.2}
                fill={["#8B0000", "#000", "#f90", "#DAA520"][i]}
              />
            ))}
          </>
        )}
        {comp.type === "capacitor" && (
          <>
            <line x1={mx - 3} y1={my - 5} x2={mx - 3} y2={my + 5} stroke="#4a90d9" strokeWidth={2.5} />
            <line x1={mx + 3} y1={my - 5} x2={mx + 3} y2={my + 5} stroke="#4a90d9" strokeWidth={2.5} />
          </>
        )}
        {comp.type === "led" && (
          <>
            <circle cx={mx} cy={my} r={5} fill={comp.color} opacity={0.7} stroke={comp.color} />
            <circle cx={mx - 1} cy={my - 1} r={1.8} fill="#fff" opacity={0.5} />
          </>
        )}
        {(comp.type === "diode" || temPolos(comp)) && (
          // o cátodo é o traço, do lado do segundo terminal
          <g
            transform={
              temPolos(comp) ? `rotate(${(Math.atan2(dy, dx) * 180) / Math.PI},${mx},${my})` : undefined
            }
          >
            {comp.type === "diode" && (
              <polygon
                points={`${mx - 4},${my - 4} ${mx + 4},${my} ${mx - 4},${my + 4}`}
                fill="#333"
                stroke="#888"
                strokeWidth={0.5}
              />
            )}
            {temPolos(comp) && (
              <line
                x1={mx + (comp.type === "led" ? 6.5 : 4.6)}
                y1={my - 4.5}
                x2={mx + (comp.type === "led" ? 6.5 : 4.6)}
                y2={my + 4.5}
                stroke={claro ? "#333" : "#ddd"}
                strokeWidth={1.4}
              />
            )}
          </g>
        )}
      </>
    );
  }
  if (comp.type === "header")
    return (
      <>
        {furosDe(comp).map((p, i) => {
          const { x, y } = hp(p.r, p.c);
          return (
            <rect
              key={i}
              x={x - 4}
              y={y - 4}
              width={8}
              height={8}
              rx={1}
              fill={papel ? "#ddd" : "#222"}
              stroke={comp.color || "#f39c12"}
              strokeWidth={1.2}
            />
          );
        })}
      </>
    );
  if (comp.type === "terminal") {
    const { fundo, parafuso } = BLOCOS[comp.passo];
    const p = comp.passo * HS,
      meio = (fundo / 2) * (HS / 2.54),
      boca = p * 0.3;
    const { x, y } = hp(pinosDe(comp)[0].r, pinosDe(comp)[0].c);
    const traco = papel ? "#555" : "#0E3B22";
    // desenha-se com os fios a entrar por baixo e roda-se à volta do pino 1. Cada pino fica ao centro do seu parafuso
    return (
      <g transform={`translate(${x},${y}) rotate(${comp.rot})`}>
        <rect
          x={-p / 2}
          y={-meio}
          width={comp.len * p}
          height={2 * meio}
          rx={2}
          fill={papel ? "#EFEFEF" : "#43B277"}
          stroke={traco}
          strokeWidth={1.2}
        />
        {Array.from({ length: comp.len }, (_, i) => (
          <g key={i} transform={`translate(${i * p},0)`}>
            {i > 0 && <path d={`M${-p / 2},${-meio}V${meio}`} stroke={traco} strokeWidth={0.8} />}
            <path
              d={`M${-boca},${meio}V${parafuso + 5}a2,2 0 0 1 2,-2H${boca - 2}a2,2 0 0 1 2,2V${meio}z`}
              fill={papel ? "#C4C9C5" : "#14402A"}
            />
            <circle r={parafuso} fill={papel ? "#fff" : "#DDE3DE"} stroke={papel ? "#555" : "#3F4A43"} />
            <path
              d={`M${-parafuso * 0.62},${parafuso * 0.62}L${parafuso * 0.62},${-parafuso * 0.62}`}
              stroke={papel ? "#777" : "#6A756E"}
              strokeWidth={parafuso * 0.24}
            />
          </g>
        ))}
        <circle r={parafuso + 1.6} fill="none" stroke={papel ? "#8A5A00" : "#F2B632"} strokeWidth={1.4} />
      </g>
    );
  }
  if (comp.type !== "ic" && comp.type !== "library") return null;
  // integrado ou componente da biblioteca: corpo, marca do pino 1, pinos e etiqueta
  const { modulo, antigo, ox, oy, w, h, m, cx, cy, tinta, corpo } = corpoDe(comp, papel);
  const pinos = pinosDe(comp);
  const chanfro = !antigo && (comp.chanfro || !modulo);
  const um = pinoUm(pinos);
  const meioDoChanfro = {
    0: [ox - m, cy],
    90: [cx, oy - m],
    180: [ox + w + m, cy],
    270: [cx, oy + h + m],
  }[comp.rot || 0];
  return (
    <>
      <rect
        x={ox - m}
        y={oy - m}
        width={w + 2 * m}
        height={h + 2 * m}
        rx={modulo ? 3 : 2}
        fill={corpo}
        stroke={papel ? corNoPapel(tinta) : modulo ? "#666" : "#555"}
        strokeWidth={modulo && !papel ? 1 : 1.2}
      />
      {chanfro && (
        <circle
          cx={meioDoChanfro[0]}
          cy={meioDoChanfro[1]}
          r={5}
          fill={papel ? "#999" : "#5a5a72"}
          opacity={0.9}
        />
      )}
      {antigo && (
        <circle
          cx={ox + 3}
          cy={oy + 3}
          r={modulo ? 2 : 2.5}
          fill="none"
          stroke={modulo ? "#aaa" : "#888"}
          strokeWidth={modulo ? 0.6 : 0.8}
        />
      )}
      {pinos.map((p, i) => {
        const { x, y } = hp(p.r, p.c);
        return modulo ? (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={2.2}
            fill={papel ? "#555" : "#ddd"}
            stroke="#888"
            strokeWidth={0.5}
          />
        ) : (
          <circle key={i} cx={x} cy={y} r={2} fill={papel ? "#555" : "#ccc"} />
        );
      })}
      {!antigo && um && (
        <circle
          cx={hp(um.r, um.c).x}
          cy={hp(um.r, um.c).y}
          r={3.6}
          fill="none"
          stroke={papel ? "#8A5A00" : "#F2B632"}
          strokeWidth={1}
        />
      )}
    </>
  );
}
// Uma legenda ao lado de um componente ao alto, numa breadboard, não pode calhar em cima dos números das colunas: sobe
// ou desce até ao intervalo entre eles e a tira
function foraDosNumeros(placa, y) {
  if (!placa || placa.modelo !== "tiras") return y;
  if (Math.abs(y - hp(2, 0).y) < 9) return hp(2, 0).y + 11;
  if (Math.abs(y - hp(15, 0).y) < 9) return hp(15, 0).y - 11;
  return y;
}
// Onde se escreve a referência de um bloco de terminais: dentro do corpo, atrás dos parafusos. Se aí estiverem as
// coordenadas da placa (um bloco no bordo, com os fios a entrar por dentro), passa para a frente do corpo.
function lugarDaReferencia(comp, placa) {
  const k = corpoDoBloco(comp);
  const deitado = comp.rot % 180 === 0;
  const para = comp.rot === 90 || comp.rot === 180 ? 1 : -1; // o lado contrário ao da entrada dos fios
  const a = (d) => ({
    x: k.x + k.w / 2 + (deitado ? 0 : d),
    y: k.y + k.h / 2 + (deitado ? d : 0),
    aoAlto: !deitado && comp.label.length > 3, // ao alto, um texto comprido não cabe atravessado
  });
  const atras = a(para * (BLOCOS[comp.passo].parafuso + 7));
  const tapa = coordenadasDe(placa).some((c) => Math.abs(c.x - atras.x) < 10 && Math.abs(c.y - atras.y) < 8);
  return tapa ? a(-para * ((deitado ? k.h : k.w) / 2 + 9)) : atras;
}
// As coordenadas que os blocos de terminais tapam, escritas outra vez por cima deles: um bloco fica quase sempre no
// bordo da placa, e o corpo passa por cima dos números. No verso, interrompem o tracejado do contorno.
function CoordenadasTapadas({ blocos, placa, papel, verso }) {
  const w = BP * 2 + (placa.cols - 1) * HS;
  const tiras = placa.modelo === "tiras";
  const corpos = blocos.map(corpoDoBloco).map((k) => (verso ? { ...k, x: w - k.x - k.w } : k));
  const [cor, orla] = !verso
    ? papel
      ? ["#333333", "#FFFFFF"]
      : ["#FFFFFF", "#0C2416"]
    : [
        papel ? "#333333" : tiras ? "#4A3F2A" : "#DCEBDF",
        tiras ? "#E4E0D4" : papel ? "#F3EEDD" : "#195628", // a cor da placa vista por trás
      ];
  return (
    <>
      {coordenadasDe(placa, verso)
        .filter((c) =>
          corpos.some((k) => c.x > k.x - 4 && c.x < k.x + k.w + 4 && c.y > k.y - 4 && c.y < k.y + k.h + 4),
        )
        .map((c) => (
          <text
            key={c.chave}
            x={c.x}
            y={c.y}
            dy="0.36em"
            textAnchor="middle"
            {...letraDaPlaca(8.5)}
            fontFamily={LETRA_MONO}
            fontWeight={500}
            fill={cor}
            paintOrder="stroke"
            stroke={orla}
            strokeWidth={2}
            strokeLinejoin="round"
          >
            {c.texto}
          </text>
        ))}
    </>
  );
}
// Os textos de um componente: referência, valor e nomes dos pinos (null se não tiver)
function escreveComponente(comp, placa, claro, papel) {
  const noClaro = papel || claro;
  if (comp.from) {
    const texto = CONDUTORES.includes(comp.type) ? "" : textoDe2T(comp);
    if (!texto) return null;
    const f = hp(comp.from.r, comp.from.c),
      a = hp(comp.to.r, comp.to.c);
    // por cima do corpo ou, se o componente estiver ao alto, ao lado dele (os da v3.x têm-no sempre por cima)
    const aoLado = comp.valor !== undefined && Math.abs(a.y - f.y) > Math.abs(a.x - f.x);
    return (
      <Etiqueta
        x={(f.x + a.x) / 2 + (aoLado ? 9 : 0)}
        y={aoLado ? foraDosNumeros(placa, (f.y + a.y) / 2) + 3 : (f.y + a.y) / 2 - 9}
        tamanho={8}
        cor={comp.color}
        papel={noClaro}
        ancora={aoLado ? "start" : "middle"}
      >
        {texto}
      </Etiqueta>
    );
  }
  if (comp.type === "label") {
    const { x, y } = hp(comp.pos.r, comp.pos.c);
    return (
      <Etiqueta x={x} y={y - 10} tamanho={9.5} cor={comp.color} papel={noClaro}>
        {comp.text}
      </Etiqueta>
    );
  }
  if (comp.type === "header") {
    if (!comp.label) return null;
    const { x, y } = hp(comp.origin.r, comp.origin.c);
    return (
      <Etiqueta
        x={x + (comp.dir === "v" ? 0 : (((comp.len || 1) - 1) * HS) / 2)}
        y={y - 9}
        tamanho={8}
        cor={comp.color || "#f39c12"}
        papel={noClaro}
      >
        {comp.label}
      </Etiqueta>
    );
  }
  if (comp.type === "terminal") {
    if (!comp.label) return null;
    const { x, y, aoAlto } = lugarDaReferencia(comp, placa);
    return (
      <g transform={aoAlto ? `rotate(-90,${x},${y})` : undefined}>
        <Etiqueta x={x} y={y + 3} tamanho={8} cor={papel ? "#222222" : "#FFFFFF"} papel={papel}>
          {comp.label}
        </Etiqueta>
      </g>
    );
  }
  if (comp.type !== "ic" && comp.type !== "library") return null;
  const { modulo, antigo, oy, w, h, cx, cy, corpo } = corpoDe(comp, papel);
  const cor = luminancia(corpo) > 0.35 ? "#111" : "#f2f2f2";
  const umaFila = !antigo && (!w || !h);
  // o texto inteiro, se couber (ao alto, num corpo mais alto do que largo); se não, só a referência
  const inteiro = antigo ? comp.label || comp.nome || "" : textoDoCorpo(comp);
  const cabe = (comprimento) => inteiro.length * 5.3 <= comprimento;
  const aoAlto = !antigo && !umaFila && !cabe(w - 12) && h > w && cabe(h - 12);
  const texto = antigo || aoAlto || cabe(umaFila ? w + 40 : w - 4) ? inteiro : comp.label || comp.nome || "";
  return (
    <>
      {nomesDosPinos(comp, cor, claro)}
      {umaFila ? (
        <Etiqueta
          x={cx + (h > w ? 14 : 0)}
          y={h > w ? cy + 3 : oy + h + 15}
          tamanho={8}
          cor={claro ? "#333333" : "#f2f2f2"}
          papel={noClaro}
          ancora={h > w ? "start" : "middle"}
        >
          {texto}
        </Etiqueta>
      ) : (
        <text
          x={cx}
          y={aoAlto ? cy : cy + 3}
          dy={aoAlto ? "0.36em" : undefined}
          textAnchor="middle"
          {...letraDaPlaca(modulo ? 8.5 : 9)}
          fontFamily={LETRA_MONO}
          fontWeight={700}
          fill={cor}
          transform={aoAlto ? `rotate(-90,${cx},${cy})` : undefined}
        >
          {texto}
        </text>
      )}
    </>
  );
}
// Moldura de uma etiqueta de texto selecionada. A largura acompanha a da letra (--letra)
function MolduraDaEtiqueta({ comp, cor }) {
  const { x, y } = hp(comp.pos.r, comp.pos.c);
  const meia = String(comp.text || "").length * 2.9 + 5;
  return (
    <rect
      data-efemero="1"
      x={x - meia}
      y={y - 20}
      width={2 * meia}
      height={14}
      rx={3}
      fill="none"
      stroke={cor}
      strokeWidth={1.4}
      strokeDasharray="3,2"
      style={{
        x: `calc(${x}px - ${meia}px * var(--letra, 1))`,
        y: `calc(${y - 10}px - 10px * var(--letra, 1))`,
        width: `calc(${2 * meia}px * var(--letra, 1))`,
        height: "calc(14px * var(--letra, 1))",
      }}
    />
  );
}
const CamadaDosComponentes = React.memo(function CamadaDosComponentes({
  lista,
  placa,
  selecionado,
  arrasto,
  claro,
  papel,
}) {
  const realce = claro ? "#153C22" : "#fff";
  // o componente que está a ser arrastado mostra-se já no sítio para onde vai
  const vai = (idx) => !!arrasto && arrasto.idx === idx && !!(arrasto.dr || arrasto.dc);
  const grupo = (idx, conteudo, estilo, chave = idx) => (
    <g
      key={chave}
      style={estilo}
      transform={vai(idx) ? `translate(${arrasto.dc * HS},${arrasto.dr * HS})` : undefined}
      opacity={vai(idx) ? 0.75 : undefined}
    >
      {conteudo}
    </g>
  );
  const blocos = lista
    .map((c, idx) => (c.type === "terminal" && vai(idx) ? deslocaComp(c, arrasto.dr, arrasto.dc) : c))
    .filter((c) => c.type === "terminal");
  // primeiro as formas de todos e só depois os textos: um fio nunca tapa uma referência nem o nome de um pino
  return (
    <>
      {lista.map((comp, idx) =>
        comp.type === "label"
          ? null
          : grupo(
              idx,
              desenhaComponente(comp, claro, papel),
              selecionado === idx
                ? { filter: `drop-shadow(0 0 2px ${realce}) drop-shadow(0 0 4px ${realce})` }
                : undefined,
            ),
      )}
      {blocos.length > 0 && <CoordenadasTapadas blocos={blocos} placa={placa} papel={papel} />}
      {lista.map((comp, idx) => {
        const texto = escreveComponente(comp, placa, claro, papel);
        if (!texto) return null;
        return grupo(
          idx,
          comp.type === "label" && selecionado === idx ? (
            <>
              <MolduraDaEtiqueta comp={comp} cor={realce} />
              {texto}
            </>
          ) : (
            texto
          ),
          undefined,
          `t${idx}`,
        );
      })}
    </>
  );
});
// Verso da placa, visto do lado do cobre (espelhado): o contorno de cada componente, as ligações e os pontos de solda.
// É o que se vê ao soldar. Os textos não ficam espelhados.
const CamadaDoVerso = React.memo(function CamadaDoVerso({ lista, placa, papel }) {
  const w = BP * 2 + (placa.cols - 1) * HS;
  const e = (f) => {
    const { x, y } = hp(f.r, f.c);
    return { x: w - x, y };
  };
  const clara = papel || placa.modelo === "tiras";
  const tinta = clara ? "#3A4A40" : "#E9F3EC";
  const blocos = lista.filter((c) => c.type === "terminal");
  return (
    <>
      {lista.map((comp, idx) => {
        if (comp.type === "label") return null; // uma etiqueta é só texto na frente: não tem solda
        const cor = comp.from ? comp.color : "#c9a84c";
        const solda = furosDe(comp).map((p, i) => {
          const { x, y } = e(p);
          return <circle key={i} cx={x} cy={y} r={PR - 1} fill={cor} opacity={comp.from ? 0.5 : 0.6} />;
        });
        if (comp.from) {
          const a = e(comp.from),
            b = e(comp.to);
          const liga = CONDUTORES.includes(comp.type);
          return (
            <g key={idx}>
              {liga && comp.type !== "jumper" && (
                <Orla
                  fundoClaro={clara}
                  cor={comp.color}
                  largura={comp.type === "rail" ? 4 : 2.5}
                  d={`M${a.x},${a.y} L${b.x},${b.y}`}
                />
              )}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={liga ? comp.color : tinta}
                strokeWidth={comp.type === "rail" ? 4 : liga ? 2.5 : 1}
                strokeLinecap="round"
                strokeDasharray={comp.type === "jumper" ? "4,4" : liga ? undefined : "2,3"}
                opacity={liga ? 0.95 : 0.7}
              />
              {solda}
            </g>
          );
        }
        const cx = caixaDe(comp);
        const a = e({ r: cx.r0, c: cx.c1 }),
          b = e({ r: cx.r1, c: cx.c0 });
        const um = comp.type === "header" ? undefined : pinoUm(pinosDe(comp));
        // o contorno é o dos pinos, com folga; num bloco de terminais é o do corpo, que é muito maior
        const k =
          comp.type === "terminal"
            ? corpoDoBloco(comp)
            : { x: w - b.x - 7, y: a.y - 7, w: b.x - a.x + 14, h: b.y - a.y + 14 };
        return (
          <g key={idx}>
            <rect
              x={w - k.x - k.w}
              y={k.y}
              width={k.w}
              height={k.h}
              rx={3}
              fill="none"
              stroke={tinta}
              strokeWidth={1}
              strokeDasharray="3,3"
              opacity={0.75}
            />
            {solda}
            {um && (
              <circle
                cx={e(um).x}
                cy={e(um).y}
                r={6.4}
                fill="none"
                stroke={clara ? "#8A5A00" : "#F2B632"}
                strokeWidth={1.2}
              />
            )}
          </g>
        );
      })}
      {blocos.length > 0 && <CoordenadasTapadas blocos={blocos} placa={placa} papel={papel} verso />}
      {lista.map((comp, idx) => {
        // a referência de cada componente, por cima das ligações
        const texto = comp.type === "label" || CONDUTORES.includes(comp.type) ? "" : comp.label || comp.nome;
        if (!texto) return null;
        const cx = caixaDe(comp);
        const a = e({ r: cx.r0, c: cx.c1 }),
          b = e({ r: cx.r1, c: cx.c0 });
        const meioX = (a.x + b.x) / 2,
          meioY = (a.y + b.y) / 2;
        // ao centro do corpo; numa só fila não há lugar: por cima ou, se estiver ao alto, ao lado
        const aoAlto = comp.from ? b.y - a.y > b.x - a.x : cx.c0 === cx.c1 && cx.r1 > cx.r0;
        const [x, y] = aoAlto
          ? [comp.from ? meioX + 6 : b.x + 11, foraDosNumeros(placa, meioY) + 3]
          : [meioX, comp.from ? meioY - 5 : cx.r1 > cx.r0 ? meioY + 3 : a.y - 10];
        if (comp.type === "terminal") {
          // no mesmo sítio que na frente, espelhado
          const t = lugarDaReferencia(comp, placa);
          return (
            <g key={`t${idx}`} transform={t.aoAlto ? `rotate(-90,${w - t.x},${t.y})` : undefined}>
              <Etiqueta x={w - t.x} y={t.y + 3} tamanho={8} cor={tinta} papel={papel}>
                {texto}
              </Etiqueta>
            </g>
          );
        }
        return (
          <Etiqueta
            key={`t${idx}`}
            x={x}
            y={y}
            tamanho={comp.from ? 7 : 8}
            cor={tinta}
            papel={papel}
            ancora={aoAlto ? "start" : "middle"}
          >
            {texto}
          </Etiqueta>
        );
      })}
    </>
  );
});
// Passa o desenho das camadas para texto SVG, para a folha impressa: o papel leva exatamente o que o ecrã mostra.
// Tudo o que é texto ou valor passa por esc(); os estilos do ecrã ficam de fora.
function paraSVG(no) {
  if (no === null || no === undefined || typeof no === "boolean") return "";
  if (typeof no !== "object") return esc(no);
  if (Array.isArray(no)) return no.map(paraSVG).join("");
  const { type, props } = no;
  if (type === React.Fragment) return paraSVG(props.children);
  if (typeof type === "function") return paraSVG(type(props));
  if (typeof type !== "string") return paraSVG(type.type(props)); // React.memo
  const atributos = Object.keys(props)
    .filter((k) => k !== "children" && k !== "style" && props[k] !== undefined && props[k] !== null)
    .map((k) => ` ${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}="${esc(props[k])}"`)
    .join("");
  return `<${type}${atributos}>${paraSVG(props.children)}</${type}>`;
}
// Pré-visualização do fio, do barramento ou do componente que está a ser posto, do primeiro furo ao furo do cursor
function PreVisualizacao({ de, ate, ferramenta, modo, cor }) {
  const f = hp(de.r, de.c),
    t = hp(ate.r, ate.c);
  if (ferramenta === "rail") {
    // a mesma regra do clique: os furos por onde o barramento vai passar
    const furos = barrasEntre(de, ate, modo).flatMap(furosDaBarra);
    return (
      <>
        {furos.map((p, i) => {
          const { x, y } = hp(p.r, p.c);
          return <circle key={i} cx={x} cy={y} r={PR} fill={cor} opacity={0.45} />;
        })}
      </>
    );
  }
  return (
    <path
      d={
        ferramenta === "jumper"
          ? `M${f.x},${f.y} Q${(f.x + t.x) / 2},${Math.min(f.y, t.y) - 14} ${t.x},${t.y}`
          : `M${f.x},${f.y} L${t.x},${t.y}`
      }
      stroke={cor}
      strokeWidth={2}
      fill="none"
      opacity={0.6}
      strokeDasharray={ferramenta === "jumper" ? "4,3" : "3,3"}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════
// COMPONENTE PRINCIPAL
// ═══════════════════════════════════════════════════════════════════
function PerfboardApp({ arranque, memoria }) {
  // ─── Estado: placa e ferramenta ───
  // A placa em uso faz parte do desenho: fica aqui inteira, e não como número de ordem numa lista
  const [board, setBoard] = useState(ALL_BOARDS[3]);
  const [customBoards, setCustomBoards] = useState([]);
  const [showBoardCreator, setShowBoardCreator] = useState(false);
  const [newBoardLabel, setNewBoardLabel] = useState("");
  const [newBoardCols, setNewBoardCols] = useState(20);
  const [newBoardRows, setNewBoardRows] = useState(10);
  const [newBoardType, setNewBoardType] = useState("perfboard");
  const allBoards = useMemo(() => [...ALL_BOARDS, ...customBoards], [customBoards]);
  const [tool, setTool] = useState("wire");
  const [color, setColor] = useState(COLORS[0]);
  const [components, setComponents] = useState([]);
  const [holeColors, setHoleColors] = useState({});
  const [wireStart, setWireStart] = useState(null);
  const [hoverHole, setHoverHole] = useState(null);

  // Opções das ferramentas
  const [icWidth, setIcWidth] = useState(4);
  const [icHeight, setIcHeight] = useState(4); // 7,62 mm entre filas, o normal
  const [rotacoes, setRotacoes] = useState({ ic: 0, terminal: 0, library: 0 }); // do próximo componente de cada ferramenta
  const [entreFilas, setEntreFilas] = useState({}); // distância escolhida para cada componente com duas filas
  const [valores, setValores] = useState({}); // valor dos próximos componentes, por ferramenta
  const [headerLen, setHeaderLen] = useState(4);
  const [headerDir, setHeaderDir] = useState("h");
  const [numTerminais, setNumTerminais] = useState(2);
  const [passoTerminais, setPassoTerminais] = useState(2); // em furos: 2 é o bloco de 5 mm e 1 o de 2,54 mm
  const [labelText, setLabelText] = useState("GND");
  const [selectedLibComp, setSelectedLibComp] = useState(null);
  const [railMode, setRailMode] = useState("auto"); // "row" (linha), "col" (coluna) ou "auto"

  // Vista
  const [vista, setVista] = useState("frente"); // "frente", "verso" ou "ambas"
  const [zoom, setZoom] = useState(1); // 1 = 22 píxeis entre furos
  const [pos, setPos] = useState({ x: 0, y: 0 }); // canto da mesa dentro da bancada, em píxeis
  const [empilhada, setEmpilhada] = useState(false); // com as duas placas: uma por cima da outra
  const [aDeslocar, setADeslocar] = useState(false);
  const [escura, setEscura] = useState(() => store.get(CHAVE_BANCADA) === "escura");
  const [showNets, setShowNets] = useState(false);
  const [showConflicts, setShowConflicts] = useState(true);
  const [bgImage, setBgImage] = useState(null);
  const [bgOpacity, setBgOpacity] = useState(0.2);

  // Edição
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [selectedComp, setSelectedComp] = useState(null);
  const [dragging, setDragging] = useState(null); // { idx, dr, dc }: componente a ser arrastado e para onde
  const pinca = useRef(null); // dois dedos: distância e ponto médio
  const [editingLabel, setEditingLabel] = useState(null);
  const [editText, setEditText] = useState("");

  // Projeto
  const [projectName, setProjectName] = useState("Sem título");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [nomeGuardarComo, setNomeGuardarComo] = useState(""); // o nome só muda quando se confirma
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [savedProjects, setSavedProjects] = useState([]);
  const [aviso, setAviso] = useState(null); // { tipo: "ok" | "nota" | "error", texto }
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [dialogo, setDialogo] = useState(null); // confirmação ou mensagem em curso
  const [gravacao, setGravacao] = useState(null); // última vez que se guardou, abriu ou descarregou: { feito, hora }
  const [copiaEm, setCopiaEm] = useState(null); // hora da última cópia automática desta sessão

  // Painel das ferramentas: ao lado da placa ou, num ecrã estreito, por cima dela
  const [estreito, setEstreito] = useState(() => window.matchMedia(ECRA_ESTREITO).matches);
  const [painelAberto, setPainelAberto] = useState(() => !window.matchMedia(ECRA_ESTREITO).matches);
  const [showAjuda, setShowAjuda] = useState(false);
  // Impressão: a folha do verso e a do tamanho real são escolhas que ficam de uma vez para a outra
  const [showPrint, setShowPrint] = useState(false);
  const [folha, setFolha] = useState(() => {
    try {
      const o = JSON.parse(store.get(CHAVE_FOLHA)) || {};
      return { verso: o.verso === true, real: o.real === true };
    } catch {
      return { verso: false, real: false };
    }
  });

  // Biblioteca e componentes personalizados
  const [showLibrary, setShowLibrary] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const [customLibrary, setCustomLibrary] = useState([]);
  const [creatorName, setCreatorName] = useState("");
  const [creatorW, setCreatorW] = useState(4);
  const [creatorH, setCreatorH] = useState(2);
  const [creatorColor, setCreatorColor] = useState("#444444");
  const [creatorPins, setCreatorPins] = useState({});
  const [creatorCat, setCreatorCat] = useState("Personalizado");
  const svgRef = useRef(null);
  const fileInputRef = useRef(null);
  const bgInputRef = useRef(null);
  const editInputRef = useRef(null);
  const telaRef = useRef(null); // a bancada
  const ajustada = useRef(true); // a vista está como «Ajustar» a deixou (volta a ajustar-se se a bancada mudar)
  const tamanhoDaTela = useRef(null);
  const semClique = useRef(false); // o clique que o navegador envia no fim de uma deslocação não conta

  // O estado mais recente, para o que não corre com o desenho do ecrã: gestos, teclado, cópia automática
  // e operações que esperam por uma resposta. Quem altera o desenho atualiza-o logo (poeDesenho).
  const vivo = useRef({});
  Object.assign(vivo.current, {
    board,
    customBoards,
    customLibrary,
    components,
    holeColors,
    history,
    redoStack,
    projectName,
    zoom,
    pos,
  });
  const guardado = useRef(null); // resumo do desenho tal como está guardado no navegador
  const exportado = useRef(null); // resumo do desenho tal como foi descarregado em ficheiro
  const chaveAtual = useRef(null); // chave do projeto guardado que está aberto
  const copiaEscrita = useRef(null); // resumo da última cópia automática escrita nesta sessão
  const gesto = useRef(null); // arrasto ou borracha em curso (botão ou dedo premido)
  const ultimoToque = useRef(0); // hora do último toque no ecrã
  const avisoTimer = useRef(null);
  const dialogoResposta = useRef(null);
  const acoes = useRef({}); // funções desta passagem, para os ouvintes registados uma só vez

  const closeAllModals = () => {
    setShowSaveModal(false);
    setShowLoadModal(false);
    setShowLibrary(false);
    setShowCreator(false);
    setShowBoardCreator(false);
    setShowAjuda(false);
    setShowPrint(false);
    setConfirmDelete(null);
  };
  const svgW = BP * 2 + (board.cols - 1) * HS;
  const svgH = BP * 2 + (board.rows - 1) * HS;

  // ─── Avisos (em baixo, à direita) e diálogos (confirmações e mensagens) ───
  // Um aviso de erro é vermelho, fica mais tempo e nunca se confunde com «Projeto guardado»
  const avisa = (tipo, texto, ms) => {
    clearTimeout(avisoTimer.current);
    setAviso({ tipo, texto });
    avisoTimer.current = setTimeout(
      () => setAviso(null),
      ms || (tipo === "error" ? 8000 : tipo === "nota" ? 3500 : 2200),
    );
  };
  // Diálogos do próprio programa, em vez dos alert() e confirm() do navegador.
  // Devolvem uma promessa: true se o utilizador confirmar, false se cancelar ou fechar.
  const abreDialogo = (d) =>
    new Promise((resolve) => {
      if (dialogoResposta.current) dialogoResposta.current(false); // um diálogo de cada vez
      dialogoResposta.current = resolve;
      setDialogo(d);
    });
  const fechaDialogo = (resposta) => {
    const responde = dialogoResposta.current;
    dialogoResposta.current = null;
    setDialogo(null);
    if (responde) responde(resposta);
  };
  const confirma = (titulo, linhas, opcoes) => abreDialogo({ tipo: "confirmar", titulo, linhas, ...opcoes });
  const informa = (titulo, linhas) => abreDialogo({ tipo: "aviso", titulo, linhas });

  // ─── Desenho: alterações e histórico ───
  const poeDesenho = (comps, cores) => {
    vivo.current.components = comps;
    vivo.current.holeColors = cores;
    setComponents(comps);
    setHoleColors(cores);
  };
  const temDesenho = () =>
    vivo.current.components.length > 0 || Object.keys(vivo.current.holeColors).length > 0;
  const guardaBiblioteca = (lista) => {
    vivo.current.customLibrary = lista;
    setCustomLibrary(lista);
    if (!store.set(CHAVE_BIBLIOTECA, JSON.stringify(lista)))
      avisa("error", "A biblioteca não ficou guardada neste navegador.");
  };
  const guardaPlacas = (lista) => {
    vivo.current.customBoards = lista;
    setCustomBoards(lista);
    if (!store.set(CHAVE_PLACAS, JSON.stringify(lista)))
      avisa("error", "A lista de placas não ficou guardada neste navegador.");
  };
  // Muda a placa em uso; uma placa personalizada que já não esteja na lista volta a entrar nela
  const poePlaca = (placa) => {
    const v = vivo.current;
    if (!PLACAS_DO_PROGRAMA.some((b) => b.id === placa.id) && !v.customBoards.some((b) => b.id === placa.id))
      guardaPlacas([...v.customBoards, placa]);
    v.board = placa;
    setBoard(placa);
  };
  // Cada passo do histórico leva a placa: anular depois de mudar de placa repõe a placa e o desenho
  // juntos, sem misturar o desenho de uma com a outra.
  const instantaneo = () => ({
    components: vivo.current.components,
    holeColors: vivo.current.holeColors,
    board: vivo.current.board,
  });
  const pushHistory = () => {
    const v = vivo.current;
    v.history = [...v.history.slice(-39), instantaneo()];
    v.redoStack = [];
    setHistory(v.history);
    setRedoStack(v.redoStack);
  };
  const limpaHistorico = () => {
    vivo.current.history = [];
    vivo.current.redoStack = [];
    setHistory([]);
    setRedoStack([]);
  };
  const repoe = (passo) => {
    if (passo.board && passo.board.id !== vivo.current.board.id) poePlaca(passo.board);
    poeDesenho(passo.components, passo.holeColors);
    setSelectedComp(null);
    setWireStart(null);
    setEditingLabel(null);
  };
  const undo = () => {
    const v = vivo.current;
    if (!v.history.length) return;
    const passo = v.history[v.history.length - 1];
    v.redoStack = [...v.redoStack.slice(-39), instantaneo()];
    v.history = v.history.slice(0, -1);
    setHistory(v.history);
    setRedoStack(v.redoStack);
    repoe(passo);
  };
  const redo = () => {
    const v = vivo.current;
    if (!v.redoStack.length) return;
    const passo = v.redoStack[v.redoStack.length - 1];
    v.history = [...v.history.slice(-39), instantaneo()];
    v.redoStack = v.redoStack.slice(0, -1);
    setHistory(v.history);
    setRedoStack(v.redoStack);
    repoe(passo);
  };
  // Acrescenta componentes e pinta os furos indicados, num só passo do histórico.
  // Os furos só se pintam aqui, quando o componente é mesmo criado.
  const acrescenta = (novos, furos) => {
    const v = vivo.current;
    pushHistory();
    const cores = { ...v.holeColors };
    furos.forEach((f) => {
      cores[hk(f.r, f.c)] = color;
    });
    poeDesenho([...v.components, ...novos], cores);
  };

  // ─── Trabalho por guardar e cópia automática ───
  const resumoAtual = () => assinatura(vivo.current.components, vivo.current.holeColors, vivo.current.board);
  // Há trabalho por guardar se o desenho não estiver igual ao que foi guardado nem ao que foi descarregado
  const porGuardar = () => {
    if (!temDesenho()) return false;
    const a = resumoAtual();
    return a !== guardado.current && a !== exportado.current;
  };
  // O mesmo, para a barra de estado: só se recalcula quando o desenho muda ou quando se guarda
  const haPorGuardar = useMemo(porGuardar, [components, holeColors, board, gravacao]);
  const horaDe = (d) => d.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
  const marcaGravacao = (feito) => setGravacao({ feito, hora: horaDe(new Date()) });
  // O projeto tal como se grava: formato 4, com a placa dentro dele
  const dadosDoProjeto = () => {
    const v = vivo.current;
    const lista = [...PLACAS_V3, ...v.customBoards];
    const personalizadas = lista.some((b) => b.id === v.board.id)
      ? v.customBoards
      : [...v.customBoards, v.board];
    return {
      _format: "perfboard-designer",
      _version: VERSAO_FORMATO,
      _programa: `Perfboard Designer ${VERSAO}`,
      projectName: v.projectName,
      board: v.board,
      // os dois campos seguintes são os que a v3.0 lê: o número de ordem da placa e a lista onde ele vale
      boardIdx: [...PLACAS_V3, ...personalizadas].findIndex((b) => b.id === v.board.id),
      customBoards: personalizadas,
      components: v.components,
      holeColors: v.holeColors,
      savedAt: new Date().toISOString(),
    };
  };
  if (memoria) memoria.dados = dadosDoProjeto;
  // Corre de 30 em 30 segundos (o temporizador não depende das alterações), quando o separador fica
  // escondido e ao sair da página. Só escreve se houver alterações que não estejam guardadas no navegador.
  const copiaAutomatica = () => {
    const a = resumoAtual();
    if (!temDesenho() || a === guardado.current) {
      // nada por guardar no navegador: a cópia desta sessão deixa de fazer falta
      if (copiaEscrita.current !== null) {
        store.del(CHAVE_AUTO);
        copiaEscrita.current = null;
      }
      return;
    }
    if (a === copiaEscrita.current) return;
    const quando = escreveCopiaAutomatica(dadosDoProjeto());
    if (!quando) return;
    copiaEscrita.current = a;
    setCopiaEm(horaDe(new Date(quando)));
    // o que já foi descarregado em ficheiro não precisa de ser oferecido no arranque seguinte
    if (a === exportado.current) store.set(CHAVE_AUTO_VISTA, quando);
  };

  // ─── Abrir um projeto (ficheiro, armazenamento ou cópia automática) ───
  // Valida o projeto e põe-no na bancada. A placa e os componentes personalizados que traz juntam-se
  // às listas pessoais, sem apagar nada. Devolve { erro } ou o projeto aberto, com os avisos.
  const abreDados = (d, { chave = null, nomeAlternativo = "", copia = false, emFicheiro = false } = {}) => {
    const v = vivo.current;
    const p = normalizaProjeto(d, { nomeAlternativo, bibliotecaPessoal: v.customLibrary });
    if (p.erro) return p;
    const novas = p.biblioteca.filter(
      (x) => !v.customLibrary.some((e) => e.id === x.id) && !ehDoPrograma(x.id),
    );
    if (novas.length) guardaBiblioteca([...v.customLibrary, ...novas]);
    const r = resolvePlaca(p.placa, v.customBoards);
    if (r.personalizadas !== v.customBoards) guardaPlacas(r.personalizadas);
    v.board = r.placa;
    setBoard(r.placa);
    poeDesenho(p.componentes, p.cores);
    const nome = copia ? p.nome.replace(/^\((?:auto|cópia anterior)\) /, "") || "Sem título" : p.nome;
    v.projectName = nome;
    setProjectName(nome);
    // o histórico é do projeto anterior: não passa para este
    limpaHistorico();
    setSelectedComp(null);
    setWireStart(null);
    setEditingLabel(null);
    setDragging(null);
    gesto.current = null;
    chaveAtual.current = chave;
    guardado.current = chave ? resumoAtual() : null;
    exportado.current = emFicheiro ? resumoAtual() : null;
    setCopiaEm(null);
    if (copia) setGravacao(null);
    else marcaGravacao("Aberto");
    return p;
  };
  // Antes de trocar o desenho por outro: se houver trabalho por guardar, pergunta e deixa uma cópia
  const podeSubstituir = async () => {
    if (!porGuardar()) return true;
    const nome = vivo.current.projectName;
    const sim = await confirma(
      "O desenho atual tem alterações por guardar",
      [
        `Se continuar, «${nome}» sai da bancada sem ser guardado.`,
        `Fica uma cópia em «Abrir», com o nome «${nome}» e a indicação «Cópia do trabalho anterior».`,
      ],
      { ok: "Continuar sem guardar", perigo: true },
    );
    if (!sim) return false;
    const escrita = store.set(
      CHAVE_ANTERIOR,
      JSON.stringify({ ...dadosDoProjeto(), projectName: "(cópia anterior) " + nome, nomeOriginal: nome }),
    );
    if (escrita) return true;
    return confirma(
      "Não foi possível guardar a cópia",
      ["O navegador recusou a gravação da cópia de segurança.", "Se continuar, o desenho atual perde-se."],
      { ok: "Continuar mesmo assim", perigo: true },
    );
  };
  // Ao arrancar: se ficou uma cópia automática de trabalho por guardar, oferece-a (uma vez por cópia)
  const ofereceCopia = async () => {
    let d = null;
    try {
      d = JSON.parse(store.get(CHAVE_AUTO));
    } catch {}
    if (!d || !Array.isArray(d.components) || !d.components.length) return;
    const quando = typeof d.savedAt === "string" ? d.savedAt : "";
    if (arranque !== "recuperar") {
      if (store.get(CHAVE_AUTO_VISTA) === quando) return;
      if (arranque === "vazio") {
        store.set(CHAVE_AUTO_VISTA, quando);
        return;
      }
      const data = new Date(quando);
      const nome = String(d.nomeOriginal ?? d.projectName ?? "").replace(/^\(auto\) /, "") || "Sem título";
      const sim = await confirma(
        "Recuperar o trabalho anterior?",
        [
          `Ficou uma cópia automática de «${nome}», de ${Number.isNaN(data.getTime()) ? "data desconhecida" : dataEHora(data)}, com ${contaPecas(d.components)}.`,
          "Se não a recuperar agora, continua disponível em «Abrir».",
        ],
        { ok: "Recuperar", cancelar: "Agora não" },
      );
      // respondida a pergunta, esta cópia não volta a ser oferecida (continua em «Abrir»)
      store.set(CHAVE_AUTO_VISTA, quando);
      if (!sim) return;
    }
    const p = abreDados(d, { copia: true });
    if (p.erro) informa("Não foi possível recuperar a cópia automática", [p.erro]);
    else if (p.avisos.length) informa("A cópia automática foi aberta com avisos", p.avisos);
    else avisa("ok", "Cópia automática recuperada");
  };

  // ─── Arranque: listas pessoais, cópia automática e ouvintes ───
  useEffect(() => {
    const le = (chave) => {
      try {
        const lista = JSON.parse(store.get(chave) || "[]");
        return Array.isArray(lista) ? lista : [];
      } catch {
        return [];
      }
    };
    // o que estiver mal formado no armazenamento fica de fora, em vez de deitar o programa abaixo
    const bib = [];
    le(CHAVE_BIBLIOTECA).forEach((x) => {
      const def = normalizaDefinicao(x);
      if (def && !bib.some((e) => e.id === def.id) && !ehDoPrograma(def.id)) bib.push(def);
    });
    const placas = [];
    le(CHAVE_PLACAS).forEach((x) => {
      const p = normalizaPlaca(x);
      if (p && !placas.some((e) => e.id === p.id) && !PLACAS_DO_PROGRAMA.some((e) => e.id === p.id))
        placas.push(p);
    });
    vivo.current.customLibrary = bib;
    vivo.current.customBoards = placas;
    setCustomLibrary(bib);
    setCustomBoards(placas);
    ofereceCopia();

    const tecla = (e) => acoes.current.tecla(e);
    const larga = () => acoes.current.largaRato();
    const move = (e) => acoes.current.moveRato(e);
    const esconde = () => {
      if (document.visibilityState === "hidden") acoes.current.copiaAutomatica();
    };
    const sai = () => acoes.current.copiaAutomatica();
    const antesDeSair = (e) => {
      acoes.current.copiaAutomatica();
      // com trabalho por guardar, o navegador pergunta antes de fechar ou recarregar
      if (acoes.current.porGuardar()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const temporizador = setInterval(() => acoes.current.copiaAutomatica(), INTERVALO_COPIA_MS);
    window.addEventListener("keydown", tecla);
    window.addEventListener("mouseup", larga);
    window.addEventListener("mousemove", move);
    document.addEventListener("visibilitychange", esconde);
    window.addEventListener("pagehide", sai);
    window.addEventListener("beforeunload", antesDeSair);
    // a roda do rato tem de poder impedir que a página ande: o ouvinte não pode ser «passivo»
    const tela = telaRef.current;
    const roda = (e) => acoes.current.roda(e);
    tela.addEventListener("wheel", roda, { passive: false });
    const vigia = new ResizeObserver(() => acoes.current.mudouABancada());
    vigia.observe(tela);
    const ecra = window.matchMedia(ECRA_ESTREITO);
    const mudaEcra = () => {
      setEstreito(ecra.matches);
      setPainelAberto(!ecra.matches);
    };
    ecra.addEventListener("change", mudaEcra);
    return () => {
      clearInterval(temporizador);
      clearTimeout(avisoTimer.current);
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("mouseup", larga);
      window.removeEventListener("mousemove", move);
      document.removeEventListener("visibilitychange", esconde);
      window.removeEventListener("pagehide", sai);
      window.removeEventListener("beforeunload", antesDeSair);
      tela.removeEventListener("wheel", roda);
      vigia.disconnect();
      ecra.removeEventListener("change", mudaEcra);
      if (dialogoResposta.current) dialogoResposta.current(false);
    };
  }, []);

  // ─── Placas ───
  const mudaDePlaca = async (b) => {
    if (b.id === vivo.current.board.id) return;
    if (temDesenho()) {
      const sim = await confirma(
        `Mudar para «${b.label}»?`,
        ["O desenho atual sai da bancada.", "Pode repô-lo com «Anular» (Ctrl+Z)."],
        { ok: "Mudar de placa" },
      );
      if (!sim) return;
      pushHistory();
    }
    poePlaca(b);
    poeDesenho([], {});
    setWireStart(null);
    setSelectedComp(null);
  };
  const createCustomBoard = async () => {
    const tiras = newBoardType === "breadboard";
    const c = limita(Math.round(newBoardCols) || COLS_MIN, tiras ? 6 : COLS_MIN, COLS_MAX);
    const r = tiras
      ? LINHAS_BB.length
      : limita(Math.round(newBoardRows) || LINHAS_MIN, LINHAS_MIN, LINHAS_MAX);
    if (temDesenho()) {
      const sim = await confirma(
        "Criar a placa e mudar para ela?",
        ["O desenho atual sai da bancada.", "Pode repô-lo com «Anular» (Ctrl+Z)."],
        { ok: "Criar e mudar" },
      );
      if (!sim) return;
      pushHistory();
    }
    const label = textoSeguro(newBoardLabel, 40).trim() || (tiras ? "Breadboard" : `${c}×${r}`);
    const id = `custom_${Date.now()}`;
    const nb = {
      id,
      label,
      cols: c,
      rows: r,
      type: newBoardType,
    };
    if (tiras) nb.modelo = "tiras";
    poePlaca(nb);
    poeDesenho([], {});
    setWireStart(null);
    setSelectedComp(null);
    setShowBoardCreator(false);
  };
  const deleteCustomBoard = async (id) => {
    const alvo = vivo.current.customBoards.find((b) => b.id === id);
    if (!alvo) return;
    if (id === vivo.current.board.id && temDesenho()) {
      informa("A placa está em uso", [
        `O desenho atual está na placa «${alvo.label}».`,
        "Para a apagar da lista, mude primeiro para outra placa ou limpe o desenho.",
      ]);
      return;
    }
    const sim = await confirma(
      "Apagar a placa da lista?",
      [
        `«${alvo.label}» (${medidasDaPlaca(alvo)}) sai da lista de placas.`,
        "Os projetos guardados nesta placa continuam a abrir.",
      ],
      { ok: "Apagar", perigo: true },
    );
    if (!sim) return;
    // só sai esta placa; o desenho e a placa em uso não são tocados
    guardaPlacas(vivo.current.customBoards.filter((b) => b.id !== id));
    if (id === vivo.current.board.id) {
      vivo.current.board = ALL_BOARDS[3];
      setBoard(ALL_BOARDS[3]);
    }
  };

  // ─── Bancada: enquadramento, zoom e deslocação ───
  // Muda o zoom e a posição de uma só vez. Fica sempre um bocado da placa à vista.
  const poeVista = (z, x, y) => {
    const tela = telaRef.current;
    const m = medeMesa(svgW, svgH, z, vista, empilhada);
    const lw = tela ? tela.clientWidth : m.w,
      lh = tela ? tela.clientHeight : m.h;
    const p = {
      x: limita(x, MIN_A_VISTA - m.w, lw - MIN_A_VISTA),
      y: limita(y, MIN_A_VISTA - m.h, lh - MIN_A_VISTA),
    };
    vivo.current.zoom = z;
    vivo.current.pos = p;
    setZoom(z);
    setPos(p);
  };
  // «Ajustar»: a placa inteira (ou as duas), ao centro da bancada
  const ajusta = () => {
    const tela = telaRef.current;
    if (!tela || !tela.clientWidth || !tela.clientHeight) return;
    const e = enquadra(svgW, svgH, vista, tela.clientWidth, tela.clientHeight);
    const m = medeMesa(svgW, svgH, e.zoom, vista, e.empilhada);
    const p = { x: (tela.clientWidth - m.w) / 2, y: (tela.clientHeight - m.h) / 2 };
    vivo.current.zoom = e.zoom;
    vivo.current.pos = p;
    setZoom(e.zoom);
    setPos(p);
    setEmpilhada(e.empilhada);
    ajustada.current = true;
  };
  // Ajusta ao arrancar, ao mudar de placa e ao mudar de vista, antes de o ecrã ser pintado
  React.useLayoutEffect(ajusta, [board.id, svgW, svgH, vista]);
  // A bancada mudou de tamanho (janela, painel, teclado do telemóvel): se a vista estava ajustada, volta a
  // ajustar; se não, o que está ao centro continua ao centro
  const mudouABancada = () => {
    const tela = telaRef.current;
    if (!tela || !tela.clientWidth || !tela.clientHeight) return;
    const antes = tamanhoDaTela.current,
      agora = { w: tela.clientWidth, h: tela.clientHeight };
    tamanhoDaTela.current = agora;
    if (antes && antes.w === agora.w && antes.h === agora.h) return;
    const v = vivo.current;
    if (!antes || ajustada.current) ajusta();
    else poeVista(v.zoom, v.pos.x + (agora.w - antes.w) / 2, v.pos.y + (agora.h - antes.h) / 2);
  };
  // Aproxima ou afasta sem que o ponto (x, y) da bancada fuja de onde está: o do cursor, o do meio dos dedos ou o
  // do centro. Com a pinça, o ponto pode ir para outro sítio (paraX, paraY): aproxima e desloca ao mesmo tempo.
  const zoomNoPonto = (novo, x, y, paraX = x, paraY = y) => {
    const v = vivo.current;
    const z = limita(novo, ZOOM_MIN, ZOOM_MAX);
    const a = medeMesa(svgW, svgH, v.zoom, vista, empilhada),
      b = medeMesa(svgW, svgH, z, vista, empilhada);
    // o ponto pertence à placa onde está; fora das placas, conta a da frente
    const noVerso = vista === "ambas" && (empilhada ? y - v.pos.y >= a.verso.y : x - v.pos.x >= a.verso.x);
    const deA = noVerso ? a.verso : a.frente,
      deB = noVerso ? b.verso : b.frente;
    const ux = (x - v.pos.x - deA.x) / v.zoom,
      uy = (y - v.pos.y - deA.y - TITULO_PLACA) / v.zoom;
    ajustada.current = false;
    poeVista(z, paraX - deB.x - ux * z, paraY - deB.y - TITULO_PLACA - uy * z);
  };
  const passoDeZoom = (fator) => {
    const tela = telaRef.current;
    if (tela) zoomNoPonto(vivo.current.zoom * fator, tela.clientWidth / 2, tela.clientHeight / 2);
  };
  // Roda do rato: aproxima no cursor; com Shift, ou na horizontal, desloca para os lados
  const roda = (e) => {
    e.preventDefault();
    const tela = telaRef.current;
    if (!tela) return;
    const r = tela.getBoundingClientRect();
    const v = vivo.current;
    const unidade = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1; // linhas e páginas passam a píxeis
    const dx = e.deltaX * unidade,
      dy = e.deltaY * unidade;
    if (!e.ctrlKey && (e.shiftKey || Math.abs(dx) > Math.abs(dy))) {
      ajustada.current = false;
      poeVista(v.zoom, v.pos.x - (dx || dy), v.pos.y);
      return;
    }
    // um entalhe da roda (100 px) são 15 %; os gestos do touchpad chegam em passos pequenos (a pinça, com ctrlKey)
    const fator = e.ctrlKey
      ? Math.exp(-limita(dy, -25, 25) * 0.01)
      : Math.exp(-limita(dy, -200, 200) * 0.0014);
    zoomNoPonto(v.zoom * fator, e.clientX - r.left, e.clientY - r.top);
  };

  // ─── Redes e alertas (só se recalculam quando o desenho muda) ───
  const redes = useMemo(() => (showNets ? detectNets(components, board) : {}), [components, board, showNets]);
  const alertas = useMemo(
    () => (showConflicts ? detectConflicts(components, board) : {}),
    [components, board, showConflicts],
  );
  const mapaPinos = useMemo(() => mapaDosPinos(components), [components]);

  // ─── Guardar e abrir ───
  // Lista dos projetos guardados, do mais recente para o mais antigo
  const leProjetos = () => {
    const projetos = [];
    store.list(CHAVE_PROJETO).forEach((k) => {
      const texto = store.get(k);
      if (!texto) return;
      try {
        const d = JSON.parse(texto);
        if (!d || typeof d !== "object" || Array.isArray(d)) return;
        const name = textoSeguro(d.projectName, MAX_NOME + 20) || k.replace(CHAVE_PROJETO, "");
        const tipo = {
          [CHAVE_AUTO]: "Cópia automática",
          [CHAVE_ANTERIOR]: "Cópia do trabalho anterior",
        }[k];
        projetos.push({
          key: k,
          name,
          // as cópias mostram-se com o nome do projeto e, ao lado, o que são
          titulo: tipo ? name.replace(/^\((?:auto|cópia anterior)\) /, "") || "Sem título" : name,
          tipo: tipo || "",
          savedAt: typeof d.savedAt === "string" ? d.savedAt : "",
          placa: rotuloDaPlaca(d),
          count: Array.isArray(d.components) ? d.components.length : 0,
          conteudo: Array.isArray(d.components) ? contaPecas(d.components) : "",
          copia: k === CHAVE_AUTO || k === CHAVE_ANTERIOR,
        });
      } catch {}
    });
    return projetos.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  };
  // Guarda no navegador. O projeto procura-se pelo nome exato: nomes diferentes nunca se substituem,
  // e substituir outro projeto com o mesmo nome pede confirmação.
  const guardaProjeto = async (nomePedido) => {
    const nome = textoSeguro(nomePedido ?? vivo.current.projectName, MAX_NOME).trim() || "Sem título";
    const mesmoNome = leProjetos().find((p) => !p.copia && p.name === nome);
    if (mesmoNome && mesmoNome.key !== chaveAtual.current) {
      const sim = await confirma(
        "Substituir o projeto guardado?",
        [
          `Já existe um projeto guardado com o nome «${nome}».`,
          "Se continuar, é substituído pelo desenho atual.",
        ],
        { ok: "Substituir", perigo: true },
      );
      if (!sim) return false;
    } else if (mesmoNome && mesmoNome.count > 0 && !vivo.current.components.length) {
      const sim = await confirma(
        "Guardar um desenho vazio?",
        [
          `O projeto guardado «${nome}» tem ${mesmoNome.conteudo} e o desenho atual está vazio.`,
          "Se continuar, o projeto guardado fica vazio.",
        ],
        { ok: "Guardar vazio", perigo: true },
      );
      if (!sim) return false;
    }
    const v = vivo.current;
    v.projectName = nome;
    setProjectName(nome);
    const chave = mesmoNome ? mesmoNome.key : CHAVE_PROJETO_NOVA + encodeURIComponent(nome);
    if (!store.set(chave, JSON.stringify(dadosDoProjeto()))) {
      avisa(
        "error",
        "Não foi possível guardar neste navegador. Guarde o projeto em ficheiro: menu «Ficheiro», «Descarregar projeto».",
      );
      return false;
    }
    chaveAtual.current = chave;
    guardado.current = resumoAtual();
    marcaGravacao("Guardado");
    copiaAutomatica();
    setShowSaveModal(false);
    avisa("ok", "Projeto guardado");
    return true;
  };
  const abreGuardarComo = () => {
    closeAllModals();
    setNomeGuardarComo(vivo.current.projectName);
    setShowSaveModal(true);
  };
  // Projeto novo: a mesma placa, vazia e sem nome. O que não estava guardado fica numa cópia, em «Abrir»
  const novoProjeto = async () => {
    if (!(await podeSubstituir())) return;
    const v = vivo.current;
    v.projectName = "Sem título";
    setProjectName(v.projectName);
    poeDesenho([], {});
    limpaHistorico();
    setSelectedComp(null);
    setWireStart(null);
    setEditingLabel(null);
    setBgImage(null);
    chaveAtual.current = null;
    guardado.current = null;
    exportado.current = null;
    setGravacao(null);
    setCopiaEm(null);
    avisa("ok", "Projeto novo");
  };
  // Continua o trabalho numa cópia com outro nome. O projeto guardado fica como estava
  const duplicaProjeto = () => {
    const v = vivo.current;
    if (!temDesenho()) {
      avisa("nota", "A placa está vazia: não há nada para duplicar.");
      return;
    }
    const base = (textoSeguro(v.projectName, MAX_NOME).trim() || "Sem título").replace(
      / \(cópia(?: \d+)?\)$/,
      "",
    );
    const nomes = new Set([v.projectName, ...leProjetos().map((p) => p.name)]);
    const comSufixo = (s) => base.slice(0, MAX_NOME - s.length) + s;
    let nome = comSufixo(" (cópia)");
    for (let n = 2; nomes.has(nome); n++) nome = comSufixo(` (cópia ${n})`);
    v.projectName = nome;
    setProjectName(nome);
    chaveAtual.current = null;
    guardado.current = null;
    exportado.current = null;
    setGravacao(null);
    avisa("ok", `Está agora em «${nome}». Guarde a cópia para a manter.`, 4500);
  };
  const abreListaDeProjetos = () => {
    closeAllModals();
    setSavedProjects(leProjetos());
    setShowLoadModal(true);
  };
  const abreGuardado = async (chave) => {
    // lê-se antes de mais nada: a cópia do trabalho atual pode ir para esta mesma chave
    let d = null;
    try {
      d = JSON.parse(store.get(chave));
    } catch {}
    if (!(await podeSubstituir())) return;
    const copia = chave === CHAVE_AUTO || chave === CHAVE_ANTERIOR;
    const p = abreDados(d, { chave: copia ? null : chave, copia });
    if (p.erro) {
      informa("Não foi possível abrir o projeto", [p.erro, "O projeto guardado está danificado."]);
      return;
    }
    setShowLoadModal(false);
    if (p.avisos.length) informa("O projeto foi aberto com avisos", p.avisos);
    else avisa("ok", "Projeto aberto");
  };
  const apagaGuardado = (chave) => {
    store.del(chave);
    if (chave === chaveAtual.current) {
      // o projeto aberto deixou de estar guardado
      chaveAtual.current = null;
      guardado.current = null;
      setGravacao(null);
    }
    setSavedProjects(leProjetos());
    setConfirmDelete(null);
  };

  // ─── Ficheiros de projeto ───
  const exportFile = () => {
    const v = vivo.current;
    descarrega(
      new Blob([JSON.stringify({ ...dadosDoProjeto(), customLibrary: v.customLibrary }, null, 2)], {
        type: "application/json",
      }),
      `${nomeDeFicheiro(v.projectName)}.perfboard.json`,
    );
    exportado.current = resumoAtual();
    marcaGravacao("Descarregado");
    avisa("ok", "Ficheiro descarregado");
  };
  const importFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const limpa = () => {
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    if (file.size > 5 * 1024 * 1024) {
      limpa();
      informa("Ficheiro demasiado grande", [
        `«${file.name}» tem ${numeroPT(file.size / 1048576, 1)} MB. Um projeto do Perfboard Designer não chega a 5 MB.`,
      ]);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () =>
      informa("Não foi possível ler o ficheiro", [`O navegador não conseguiu ler «${file.name}».`]);
    reader.onload = async (ev) => {
      let d;
      try {
        d = JSON.parse(ev.target.result);
      } catch {
        informa("Ficheiro inválido", [
          `«${file.name}» não é um projeto do Perfboard Designer: não está em formato JSON.`,
          "Os projetos são os ficheiros «.perfboard.json» criados com «Descarregar projeto», no menu «Ficheiro».",
        ]);
        return;
      }
      // valida-se antes de perguntar seja o que for: um ficheiro inválido não toca no desenho atual
      const ensaio = normalizaProjeto(d, {});
      if (ensaio.erro) {
        informa("Ficheiro inválido", [`«${file.name}»: ${ensaio.erro}`, "O desenho atual não foi alterado."]);
        return;
      }
      if (!(await podeSubstituir())) return;
      const p = abreDados(d, {
        nomeAlternativo: file.name.replace(/(\.perfboard)?\.json$/i, ""),
        emFicheiro: true,
      });
      if (p.erro) return;
      closeAllModals();
      if (p.avisos.length) informa("O ficheiro foi aberto com avisos", p.avisos);
      else avisa("ok", "Ficheiro aberto");
    };
    reader.readAsText(file);
    limpa();
  };

  // ─── Imagem de fundo ───
  const handleBgImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setBgImage(ev.target.result);
    reader.readAsDataURL(file);
    if (bgInputRef.current) bgInputRef.current.value = "";
  };

  // ─── Impressão e exportações ───
  const mudaFolha = (campo, v) => {
    const nova = { ...folha, [campo]: v };
    setFolha(nova);
    store.set(CHAVE_FOLHA, JSON.stringify(nova));
  };
  const abreImpressao = () => {
    closeAllModals();
    setShowPrint(true);
  };
  const handlePrint = () => {
    setShowPrint(false);
    const v = vivo.current;
    const html = generatePrintHTML(v.projectName, v.board, v.components, v.holeColors, folha);
    const win = window.open("", "_blank");
    if (!win) {
      informa("A janela de impressão foi bloqueada", [
        "O navegador bloqueou a janela onde o esquema ia abrir.",
        "Autorize as janelas pop-up para este site e volte a tentar, ou use «Esquema em HTML», no menu «Ficheiro», e imprima o ficheiro descarregado.",
      ]);
      return;
    }
    win.document.write(html);
    win.document.close();
    try {
      win.opener = null; // a folha não precisa de chegar a esta janela
    } catch {}
    // imprime quando as letras e os banners estiverem prontos (ou ao fim de 3 s, se algum falhar)
    const d = win.document;
    const prontas = ['700 16px "DM Sans"', '600 12px "JetBrains Mono"'].map((l) => d.fonts?.load(l));
    const imagens = [...d.images].map((i) => i.decode().catch(() => {}));
    Promise.race([
      Promise.all([...prontas, ...imagens]).catch(() => {}),
      new Promise((acaba) => setTimeout(acaba, 3000)),
    ]).then(() =>
      setTimeout(() => {
        try {
          win.print();
        } catch {}
      }, 300),
    );
  };
  const exportaHTML = () => {
    const v = vivo.current;
    descarrega(
      new Blob([generatePrintHTML(v.projectName, v.board, v.components, v.holeColors, folha)], {
        type: "text/html",
      }),
      `${nomeDeFicheiro(v.projectName)}_esquema.html`,
    );
  };
  // O desenho tal como está na placa, com as medidas do próprio desenho (não as do zoom) e sem o que é
  // só do momento: seleção, pré-visualização e realce do furo debaixo do cursor.
  const svgDoDesenho = () => {
    const svg = svgRef.current;
    if (!svg) return null;
    const copia = svg.cloneNode(true);
    copia.querySelectorAll("[data-efemero]").forEach((n) => n.remove());
    copia.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
    ["style", "class", "role", "aria-label"].forEach((a) => copia.removeAttribute(a));
    // a letra das coordenadas e das etiquetas vai dentro do ficheiro, para se ver igual em qualquer lado
    const letras = LETRAS_CSS.split("@font-face").filter((t) => t.includes("JetBrains Mono"));
    if (letras.length) {
      const estilo = document.createElementNS("http://www.w3.org/2000/svg", "style");
      estilo.textContent = letras.map((t) => "@font-face" + t.trim()).join("");
      copia.insertBefore(estilo, copia.firstChild);
    }
    copia.setAttribute("width", String(svgW));
    copia.setAttribute("height", String(svgH));
    return new XMLSerializer().serializeToString(copia);
  };
  // Tira primeiro a seleção e as pré-visualizações, e só depois exporta
  const comDesenhoLimpo = (exporta) => {
    setSelectedComp(null);
    setWireStart(null);
    setHoverHole(null);
    setTimeout(exporta, 50);
  };
  const exportaSVG = () =>
    comDesenhoLimpo(() => {
      const xml = svgDoDesenho();
      if (!xml) return;
      descarrega(
        new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n', xml], { type: "image/svg+xml" }),
        `${nomeDeFicheiro(vivo.current.projectName)}_pcb.svg`,
      );
    });
  // PNG com o dobro das medidas do desenho, seja qual for o zoom do ecrã
  const exportaPNG = () =>
    comDesenhoLimpo(() => {
      const xml = svgDoDesenho();
      if (!xml) return;
      const falhou = () => avisa("error", "Não foi possível criar a imagem PNG.");
      const img = new Image();
      img.onerror = falhou;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = svgW * 2;
        canvas.height = svgH * 2;
        const ctx = canvas.getContext("2d");
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0, svgW, svgH);
        try {
          canvas.toBlob((blob) => {
            if (blob) descarrega(blob, `${nomeDeFicheiro(vivo.current.projectName)}_pcb.png`);
            else falhou();
          }, "image/png");
        } catch {
          falhou();
        }
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });

  // ─── Interação com a placa ───
  // Posição do rato ou do dedo na janela
  const noEcra = (e) => {
    const t = e.touches?.[0] || e.changedTouches?.[0] || e;
    return typeof t.clientX === "number" ? { x: t.clientX, y: t.clientY } : null;
  };
  // A mesma posição em unidades do desenho da frente
  const getPonto = (e) => {
    const q = e && noEcra(e);
    const rect = q && svgRef.current ? svgRef.current.getBoundingClientRect() : null;
    if (!rect || !rect.width) return null;
    const escala = rect.width / svgW;
    return {
      x: (q.x - rect.left) / escala,
      y: (q.y - rect.top) / escala,
      toque: !!(e.touches || e.changedTouches),
      escala,
    };
  };
  const furoDoPonto = (p) => ({
    r: Math.round((p.y - BP) / HS),
    c: Math.round((p.x - BP) / HS),
  });
  // Folga para acertar num componente: pelo menos 6 px no ecrã (meio intervalo entre furos com o dedo)
  const folga = (p) => (p.toque ? HS / 2 : limita(6 / p.escala, 7.5, HS / 2));
  const naoCabe = () =>
    avisa(
      "nota",
      board.type === "breadboard"
        ? "Não cabe aqui: há pinos que não ficariam em furos."
        : "Não cabe aqui: o componente sairia da placa.",
    );
  const semFuro = () => avisa("nota", "Aqui não há furo.");
  // O integrado, a barra de pinos, o bloco de terminais ou o componente da biblioteca que o próximo clique põe no
  // furo h (null se não há)
  const porColocar = (h, comps) => {
    if (tool === "header")
      return {
        type: "header",
        origin: h,
        len: headerLen,
        dir: headerDir,
        color: "#f39c12",
        label: proximaRef(comps, PREFIXOS.header),
      };
    if (tool === "terminal")
      return {
        type: "terminal",
        origin: h,
        len: numTerminais,
        passo: passoTerminais,
        rot: rotacoes.terminal,
        label: proximaRef(comps, PREFIXOS.terminal),
      };
    const valor = textoSeguro(valores[tool], MAX_ETIQUETA).trim();
    let novo = null;
    if (tool === "ic")
      novo = {
        type: "ic",
        origin: h,
        w: icWidth,
        h: icHeight,
        color: "#34495e",
        label: proximaRef(comps, PREFIXOS.ic),
        valor,
        rot: 0,
      };
    else if (tool === "library") {
      const def = [...PRESET_LIBRARY, ...vivo.current.customLibrary].find((l) => l.id === selectedLibComp);
      if (!def) return null;
      // com duas filas, a distância entre elas pode ser outra (há placas ESP32 mais estreitas, por exemplo)
      const alto = (def.filas && entreFilas[def.id]) || def.h;
      // o componente leva as medidas, os pinos e a cor: não depende de a definição continuar na biblioteca
      novo = {
        type: "library",
        libraryId: def.id,
        origin: h,
        label: proximaRef(comps, def.pre || "U"),
        valor,
        nome: def.name,
        pins:
          alto === def.h ? def.pins : def.pins.map((p) => (p.r === def.h - 1 ? { ...p, r: alto - 1 } : p)),
        w: def.w,
        h: alto,
        bodyColor: def.bodyColor || "#333",
        rot: 0,
      };
      if (def.chanfro) novo.chanfro = true;
    }
    for (let v = 0; novo && v < rotacoes[tool]; v += 90) novo = rodaComp(novo);
    return novo;
  };
  const handleSvgClick = (e) => {
    if (semClique.current) return;
    const p = getPonto(e);
    if (!p) return;
    const h = furoDoPonto(p);
    const v = vivo.current;
    if (tool === "select") {
      const idx = componenteEm(v.components, p.x, p.y, folga(p));
      // duplo clique: editar a etiqueta
      if (e.detail === 2 && idx >= 0) {
        editaEtiqueta(idx);
        return;
      }
      setSelectedComp(idx >= 0 ? idx : null);
      return;
    }
    // a borracha trabalha com o botão ou o dedo premido (comecaGesto), não com o clique
    if (tool === "eraser" || tool === "pan") return;
    if (!dentroDaPlaca(h.r, h.c, v.board)) return;
    // um componente com corpo marca-se pelo canto, que pode não ser um furo, e uma etiqueta é só texto
    if (!temFuro(v.board, h.r, h.c) && tool !== "label" && !TIPOS_AREA.includes(tool)) {
      semFuro();
      return;
    }
    if (tool === "rail") {
      if (!wireStart) {
        setWireStart(h);
        return;
      }
      setWireStart(null);
      if (wireStart.r === h.r && wireStart.c === h.c) return;
      const barras = barrasEntre(wireStart, h, railMode);
      const furos = barras.flatMap(furosDaBarra);
      if (!furos.every((f) => temFuro(v.board, f.r, f.c))) {
        avisa("nota", "O barramento passaria por sítios sem furos.");
        return;
      }
      // um barramento é uma peça só; por cima de outro, junta-se a ele e fica com a cor nova
      const comps = barras.reduce(
        (lista, b) => juntaBarra(lista, { type: "rail", ...b, color, label: "" }),
        v.components,
      );
      const cores = { ...v.holeColors };
      furos.forEach((f) => {
        cores[hk(f.r, f.c)] = color;
      });
      comps.slice(-barras.length).forEach((b) =>
        furosDaBarra(b).forEach((f) => {
          cores[hk(f.r, f.c)] = color;
        }),
      );
      if (assinatura(comps, cores, v.board) === resumoAtual()) return;
      pushHistory();
      poeDesenho(comps, cores);
      return;
    }
    if (TIPOS_2T.includes(tool)) {
      if (!wireStart) {
        setWireStart(h);
        return;
      }
      setWireStart(null);
      if (wireStart.r === h.r && wireStart.c === h.c) return;
      const novo = { type: tool, from: wireStart, to: h, color, label: "" };
      if (PREFIXOS[tool]) {
        novo.label = proximaRef(v.components, PREFIXOS[tool]);
        novo.valor = textoSeguro(valores[tool], MAX_ETIQUETA).trim();
      }
      acrescenta([novo], [wireStart, h]);
    } else if (TIPOS_AREA.includes(tool)) {
      const novo = porColocar(h, v.components);
      if (!novo) avisa("nota", "Escolha primeiro um componente na biblioteca.");
      else if (!cabeEmFuros(novo, v.board)) naoCabe();
      else {
        const pinos = furosDe(novo);
        // o corpo de um bloco de terminais tapa os furos: não há nenhum para pintar
        acrescenta(
          [novo],
          tool === "terminal" ? [] : [pinos.find((f) => f.r === h.r && f.c === h.c) || pinos[0]],
        );
      }
    } else if (tool === "label") {
      const text = textoSeguro(labelText, MAX_TEXTO);
      if (!text.trim()) avisa("nota", "Escreva primeiro o texto da etiqueta.");
      else acrescenta([{ type: "label", pos: h, text, color }], []);
    }
  };

  // ─── Furos ocupados por um componente ───
  const getCompHoles = (comp) => furosDe(comp).map((f) => hk(f.r, f.c));

  // ─── Apagar um componente e limpar os seus furos ───
  const deleteCompWithHoles = (idx) => {
    const v = vivo.current;
    if (idx === null || idx === undefined || idx < 0 || idx >= v.components.length) return;
    pushHistory();
    const r = retira(v.components, v.holeColors, [idx]);
    poeDesenho(r.comps, r.cores);
    setSelectedComp(null);
  };
  const limpaTudo = async () => {
    if (!temDesenho()) return;
    const sim = await confirma(
      "Apagar todos os componentes da placa?",
      ["Pode repor o desenho com «Anular» (Ctrl+Z)."],
      { ok: "Limpar placa", perigo: true },
    );
    if (!sim) return;
    pushHistory();
    poeDesenho([], {});
    setSelectedComp(null);
    setWireStart(null);
  };

  // ─── Gestos com o botão ou o dedo premido: arrastar um componente e apagar com a borracha ───
  // Troca um componente por ele próprio noutra posição e leva com ele as cores dos seus furos (as que não forem de
  // outro componente). «para» diz para onde vai cada furo.
  const mudaDeSitio = (idx, novo, para) => {
    const v = vivo.current;
    const comp = v.components[idx];
    pushHistory();
    const outros = new Set();
    v.components.forEach((c, i) => {
      if (i !== idx) getCompHoles(c).forEach((k) => outros.add(k));
    });
    const cores = { ...v.holeColors };
    const levadas = [];
    furosDe(comp).forEach((f) => {
      const k = hk(f.r, f.c);
      if (cores[k] === undefined) return;
      const n = para(f);
      levadas.push({ k: hk(n.r, n.c), cor: cores[k] });
      if (!outros.has(k)) delete cores[k];
    });
    levadas.forEach((l) => {
      cores[l.k] = l.cor;
    });
    poeDesenho(
      v.components.map((c, i) => (i === idx ? novo : c)),
      cores,
    );
  };
  const moveComponente = (idx, dr, dc) => {
    const comp = vivo.current.components[idx];
    if (comp && (dr || dc))
      mudaDeSitio(idx, deslocaComp(comp, dr, dc), (f) => ({ r: f.r + dr, c: f.c + dc }));
  };
  // Roda um componente um quarto de volta. Junto ao bordo, encosta-se para dentro; um de dois terminais que não
  // caiba nessa posição passa à seguinte.
  const rodaSelecionado = (idx) => {
    const v = vivo.current;
    const comp = v.components[idx];
    if (!comp) return;
    if (!rodaComp(comp)) {
      avisa("nota", comp.type === "label" ? "Uma etiqueta não roda." : "Um barramento não roda.");
      return;
    }
    let novo = comp,
      para = (f) => f;
    for (let volta = 0; volta < (comp.from ? 3 : 1); volta++) {
      const antes = novo,
        ate = para;
      novo = rodaComp(antes);
      para = (f) => rodaFuro(antes, ate(f));
      if (!comp.from) {
        const d = limitaDeslocamento(novo, 0, 0, v.board);
        const rodado = para;
        novo = deslocaComp(novo, d.dr, d.dc);
        para = (f) => {
          const q = rodado(f);
          return { r: q.r + d.dr, c: q.c + d.dc };
        };
      }
      if (cabeNaPlaca(novo, v.board)) {
        mudaDeSitio(idx, novo, para);
        return;
      }
    }
    avisa("nota", "Não há espaço para rodar este componente aqui.");
  };
  // Troca o ânodo com o cátodo de um LED ou de um díodo, sem o tirar do sítio
  const inverte = (idx) => {
    const c = vivo.current.components[idx];
    if (c) mudaDeSitio(idx, { ...c, from: c.to, to: c.from, valor: c.valor || "" }, (f) => f);
  };
  // Tecla R e botão «Rodar»: o que se vai colocar ou, com as outras ferramentas, o componente selecionado
  const rodaAtual = () => {
    if (tool === "header") setHeaderDir((d) => (d === "v" ? "h" : "v"));
    else if (tool === "ic" || tool === "terminal" || tool === "library")
      setRotacoes((a) => ({ ...a, [tool]: (a[tool] + 90) % 360 }));
    else if (selectedComp !== null) rodaSelecionado(selectedComp);
    else avisa("nota", "Selecione primeiro o componente que quer rodar.");
  };
  // Muda a referência, o valor ou o texto de um componente
  const mudaTexto = (idx, campo, escrito) => {
    const v = vivo.current;
    const c = v.components[idx];
    if (!c) return;
    const texto = textoSeguro(escrito, campo === "text" ? MAX_TEXTO : MAX_ETIQUETA);
    // sem alteração (ou com uma etiqueta de texto vazia) não há nada a registar
    if (texto === (c[campo] || "") || (campo === "text" && !texto.trim())) return;
    pushHistory();
    poeDesenho(
      v.components.map((x, i) => (i === idx ? { ...x, [campo]: texto } : x)),
      v.holeColors,
    );
    if (campo === "label" && texto.trim() && !CONDUTORES.includes(c.type))
      if (v.components.some((x, i) => i !== idx && !CONDUTORES.includes(x.type) && x.label === texto))
        avisa("nota", `Há outro componente com a referência «${texto}».`);
  };
  // Duplica o componente no furo ao lado; se aí não couber, procura noutro lado
  const duplica = (idx) => {
    const v = vivo.current;
    const orig = v.components[idx];
    if (!orig) return;
    const lados = orig.from
      ? [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ]
      : [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
    // numa breadboard, um integrado só cabe nas mesmas linhas: se for preciso, vai para depois dele próprio
    const cx = caixaDe(orig);
    if (orig.origin) lados.push([0, cx.c1 - cx.c0 + 1], [0, cx.c0 - cx.c1 - 1]);
    // um bloco de terminais duplica-se encostado ao primeiro: no furo ao lado, ficavam um em cima do outro
    if (orig.type === "terminal") {
      const n = orig.len * orig.passo;
      lados.unshift(
        ...(orig.rot % 180 === 0
          ? [
              [0, n],
              [0, -n],
            ]
          : [
              [n, 0],
              [-n, 0],
            ]),
      );
    }
    const lado = lados.find(([dr, dc]) => cabeNaPlaca(deslocaComp(orig, dr, dc), v.board));
    if (!lado) {
      avisa("nota", "Não há espaço na placa para duplicar este componente.");
      return;
    }
    pushHistory();
    const cores = { ...v.holeColors };
    furosDe(orig).forEach((f) => {
      const cor = v.holeColors[hk(f.r, f.c)];
      if (cor !== undefined) cores[hk(f.r + lado[0], f.c + lado[1])] = cor;
    });
    const copia = deslocaComp(orig, lado[0], lado[1]);
    // R1 dá R2, ou a primeira referência livre
    const ref = /^(\D+)\d+$/.exec(orig.label || "");
    if (ref && !CONDUTORES.includes(orig.type)) copia.label = proximaRef(v.components, ref[1]);
    poeDesenho([...v.components, copia], cores);
    setSelectedComp(v.components.length - 1);
  };
  // Borracha. Ao premir, apaga o componente de cima (ou, se não houver nenhum, a cor do furo).
  // A arrastar, depois de sair do furo onde começou, apaga tudo o que tocar. O gesto todo é um só
  // passo do histórico. Só apaga o que está mesmo debaixo dela: um fio no furo ao lado não sai.
  const apagaEm = (p, aArrastar) => {
    const v = vivo.current;
    const g = gesto.current;
    const h = furoDoPonto(p);
    const k = dentroDaPlaca(h.r, h.c, v.board) ? hk(h.r, h.c) : null;
    if (aArrastar && !g.saiu) {
      if (k === g.furo) return;
      g.saiu = true;
    }
    const furoNovo = k !== g.furo;
    g.furo = k;
    const tol = folga(p);
    let idx;
    if (!aArrastar) {
      const i = componenteEm(v.components, p.x, p.y, tol);
      idx = i >= 0 ? [i] : [];
    } else {
      const alvo = new Set(todosEm(v.components, p.x, p.y, tol));
      if (furoNovo && k) {
        const centro = hp(h.r, h.c);
        todosEm(v.components, centro.x, centro.y, 1).forEach((i) => alvo.add(i));
      }
      idx = [...alvo];
    }
    const comCor = k !== null && v.holeColors[k] !== undefined && (aArrastar ? furoNovo : idx.length === 0);
    if (!idx.length && !comCor) return;
    if (!g.comHistorico) {
      pushHistory();
      g.comHistorico = true;
    }
    const r = retira(v.components, v.holeColors, idx);
    if (comCor) delete r.cores[k];
    poeDesenho(r.comps, r.cores);
    setSelectedComp(null);
  };
  // Deslocar a bancada: a ferramenta «Deslocar», o botão do meio do rato, dois dedos ou, com «Selecionar»,
  // arrastar a partir de um sítio vazio
  const comecaDeslocacao = (e, comDedo) => {
    const q = noEcra(e);
    if (!q) return;
    const { x, y } = vivo.current.pos;
    gesto.current = { tipo: "deslocar", comDedo, x0: q.x, y0: q.y, px: x, py: y, andou: false };
  };
  // Botão ou dedo premido na bancada
  const comecaGesto = (e) => {
    confirmaCampo(); // o que estiver a ser escrito no painel pertence ao componente que ainda está selecionado
    terminaGesto(true); // um gesto que tenha ficado a meio não passa para este
    const comDedo = !!e.touches;
    const naFrente = !!svgRef.current && svgRef.current.contains(e.target);
    if (tool === "pan" || !naFrente) {
      comecaDeslocacao(e, comDedo);
      return;
    }
    const p = getPonto(e);
    if (!p) return;
    const h = furoDoPonto(p);
    if (tool === "eraser") {
      gesto.current = {
        tipo: "borracha",
        comDedo,
        comHistorico: false,
        saiu: false,
        furo: dentroDaPlaca(h.r, h.c, board) ? hk(h.r, h.c) : null,
      };
      apagaEm(p, false);
      return;
    }
    if (tool !== "select") return;
    // só se arrasta o componente que está debaixo do cursor
    const idx = componenteEm(vivo.current.components, p.x, p.y, folga(p));
    if (idx < 0) {
      comecaDeslocacao(e, comDedo);
      return;
    }
    gesto.current = { tipo: "arrasto", comDedo, idx, r0: h.r, c0: h.c, dr: 0, dc: 0 };
    setSelectedComp(idx);
    setDragging({ idx, dr: 0, dc: 0 });
  };
  // Furo debaixo do cursor ou do dedo (nenhum, fora da placa da frente)
  const atualizaFuro = (e) => {
    let dentro = null;
    if (svgRef.current && svgRef.current.contains(e.target)) {
      const p = getPonto(e);
      const h = p ? furoDoPonto(p) : null;
      const livre = tool === "label" || TIPOS_AREA.includes(tool);
      if (h && (livre ? dentroDaPlaca(h.r, h.c, board) : temFuro(board, h.r, h.c))) dentro = h;
    }
    setHoverHole((a) => (a && dentro && a.r === dentro.r && a.c === dentro.c ? a : dentro));
  };
  const moveGesto = (e) => {
    const g = gesto.current;
    // Um gesto começado com o dedo só obedece ao dedo, e um começado com o rato só ao rato: o navegador
    // repete os toques como se fossem o rato, e esse eco não pode acabar nem desviar o gesto.
    if (!g || g.comDedo !== !!e.touches) return;
    if (!g.comDedo && e.buttons === 0) {
      // o botão foi largado fora da janela
      terminaGesto(false);
      return;
    }
    if (g.tipo === "deslocar") {
      const q = noEcra(e);
      const dx = q.x - g.x0,
        dy = q.y - g.y0;
      if (!g.andou) {
        if (Math.hypot(dx, dy) < 4) return; // um clique com a mão a tremer não desloca
        g.andou = true;
        ajustada.current = false;
        setADeslocar(true);
      }
      poeVista(vivo.current.zoom, g.px + dx, g.py + dy);
      return;
    }
    const p = getPonto(e);
    if (!p) return;
    if (g.tipo === "borracha") {
      apagaEm(p, true);
      return;
    }
    // o componente não sai da placa: o deslocamento fica pelo que cabe
    const h = furoDoPonto(p);
    const comp = vivo.current.components[g.idx];
    const d = limitaDeslocamento(comp, h.r - g.r0, h.c - g.c0, vivo.current.board);
    // numa breadboard, salta de sítio em sítio onde os pinos tenham furos
    if (
      (d.dr !== g.dr || d.dc !== g.dc) &&
      ((!d.dr && !d.dc) || cabeNaPlaca(deslocaComp(comp, d.dr, d.dc), vivo.current.board))
    ) {
      g.dr = d.dr;
      g.dc = d.dc;
      setDragging({ idx: g.idx, dr: d.dr, dc: d.dc });
    }
  };
  // Fim do gesto. O arrasto fica onde a pré-visualização o mostra ou, com «cancelar», como estava. Com «desfazer»
  // (Escape ou um segundo dedo), o que a borracha já tenha apagado neste gesto também volta.
  const terminaGesto = (cancelar, desfazer) => {
    const g = gesto.current;
    gesto.current = null;
    if (!g) return;
    if (g.tipo === "deslocar") {
      if (!g.andou) return;
      setADeslocar(false);
      semClique.current = true;
      setTimeout(() => {
        semClique.current = false;
      }, 0);
      return;
    }
    if (g.tipo === "borracha") {
      const v = vivo.current;
      if (!desfazer || !g.comHistorico || !v.history.length) return;
      const passo = v.history[v.history.length - 1];
      v.history = v.history.slice(0, -1);
      setHistory(v.history);
      repoe(passo);
      return;
    }
    setDragging(null);
    if (!cancelar) moveComponente(g.idx, g.dr, g.dc);
  };
  // ─── Rato ───
  const premeRato = (e) => {
    // depois de um toque, o navegador repete-o como se fosse o rato: esse eco não conta
    if (Date.now() - ultimoToque.current < 700) return;
    if (e.target.closest("input, button")) return;
    if (e.button === 1) {
      e.preventDefault(); // sem o deslocamento automático do navegador
      terminaGesto(true);
      comecaDeslocacao(e, false);
    } else if (e.button === 0) comecaGesto(e);
  };
  // Largar o botão do rato (em qualquer sítio da janela) só acaba os gestos que o rato começou
  const largaRato = () => {
    if (gesto.current && !gesto.current.comDedo) terminaGesto(false);
  };
  // O rato segue-se na janela toda: com o botão premido, o gesto continua fora da placa
  const moveRato = (e) => {
    atualizaFuro(e);
    moveGesto(e);
  };
  // ─── Dedos: um faz o que a ferramenta fizer; dois aproximam, afastam e deslocam ───
  const doisDedos = (e) => {
    const r = telaRef.current.getBoundingClientRect();
    const [a, b] = [e.touches[0], e.touches[1]];
    return {
      d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
      x: (a.clientX + b.clientX) / 2 - r.left,
      y: (a.clientY + b.clientY) / 2 - r.top,
    };
  };
  const tocaNoEcra = (e) => {
    ultimoToque.current = Date.now();
    if (e.target.closest("input, button")) return;
    if (e.touches.length === 2) {
      // o que um dedo tinha começado fica sem efeito
      terminaGesto(true, true);
      pinca.current = doisDedos(e);
    } else if (e.touches.length === 1) comecaGesto(e);
  };
  const moveDedos = (e) => {
    if (e.touches.length === 2 && pinca.current) {
      const agora = doisDedos(e),
        antes = pinca.current;
      pinca.current = agora;
      zoomNoPonto((vivo.current.zoom * agora.d) / antes.d, antes.x, antes.y, agora.x, agora.y);
      return;
    }
    atualizaFuro(e);
    moveGesto(e);
  };
  const largaDedos = (e) => {
    ultimoToque.current = Date.now();
    pinca.current = null;
    if (!e.touches.length) terminaGesto(false);
  };
  const perdeDedos = () => {
    pinca.current = null;
    terminaGesto(true, true);
  };

  // ─── Edição das etiquetas na placa ───
  const editaEtiqueta = (idx) => {
    const c = vivo.current.components[idx];
    if (!c) return;
    if (vista === "verso") setVista("frente"); // a etiqueta escreve-se por cima da placa da frente
    setSelectedComp(idx);
    setEditingLabel(idx);
    setEditText(c.label || c.text || "");
    setTimeout(() => {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }, 50);
  };
  const commitLabel = () => {
    if (editingLabel === null) return;
    setEditingLabel(null);
    const c = vivo.current.components[editingLabel];
    if (c) mudaTexto(editingLabel, c.type === "label" ? "text" : "label", editText);
  };

  // ─── Criador de componentes ───
  const toggleCreatorPin = (r, c) => {
    const k = hk(r, c);
    setCreatorPins((p) => {
      const np = {
        ...p,
      };
      if (np[k]) delete np[k];
      else np[k] = true;
      return np;
    });
  };
  // Pinos marcados que estão dentro do corpo (os que ficaram de fora ao encolher o corpo não contam)
  const pinosDoCriador = () =>
    normalizaPinos(
      Object.keys(creatorPins).map((k) => {
        const [r, c] = k.split(",").map(Number);
        return { r, c };
      }),
      creatorW,
      creatorH,
    ).sort((a, b) => a.r - b.r || a.c - b.c); // o primeiro é o do canto superior esquerdo
  const saveCustomComponent = () => {
    const name = textoSeguro(creatorName, MAX_ETIQUETA).trim();
    if (!name) {
      avisa("nota", "Dê um nome ao componente.");
      return;
    }
    const pins = pinosDoCriador();
    if (!pins.length) {
      avisa("nota", "Marque pelo menos um pino.");
      return;
    }
    const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const comp = {
      id,
      name,
      cat: textoSeguro(creatorCat, 30).trim() || "Personalizado",
      w: creatorW,
      h: creatorH,
      bodyColor: corSegura(creatorColor, "#444"),
      pins,
    };
    guardaBiblioteca([...vivo.current.customLibrary, comp]);
    setShowCreator(false);
    setCreatorName("");
    setCreatorPins({});
    // fica escolhido, pronto a colocar
    setSelectedLibComp(id);
    setTool("library");
    setWireStart(null);
    avisa("ok", indica(`«${name}» guardado na biblioteca. Clique na placa para o colocar.`), 3500);
  };
  const deleteCustomComp = async (id) => {
    const def = vivo.current.customLibrary.find((c) => c.id === id);
    if (!def) return;
    const emUso = vivo.current.components.filter((c) => c.type === "library" && c.libraryId === id).length;
    const sim = await confirma(
      "Apagar o componente da biblioteca?",
      [
        `«${def.name}» sai da biblioteca.`,
        emUso
          ? `${emUso === 1 ? "O que já está colocado neste desenho mantém-se" : `Os ${emUso} que já estão colocados neste desenho mantêm-se`}, tal como nos projetos guardados.`
          : "Os projetos guardados que o usam continuam a mostrá-lo.",
      ],
      { ok: "Apagar", perigo: true },
    );
    if (!sim) return;
    guardaBiblioteca(vivo.current.customLibrary.filter((c) => c.id !== id));
    if (selectedLibComp === id) setSelectedLibComp(null);
  };

  // ─── Teclado ───
  const tecla = (e) => {
    const k = (e.key || "").toLowerCase();
    const ctrl = (e.ctrlKey || e.metaKey) && !e.altKey;
    const janela =
      showSaveModal ||
      showLoadModal ||
      showLibrary ||
      showCreator ||
      showBoardCreator ||
      showAjuda ||
      showPrint;
    // Ctrl+S e Ctrl+P são sempre do programa: o navegador não abre as suas janelas de guardar e imprimir
    const guardarOuImprimir = ctrl && (k === "s" || k === "p");
    if (guardarOuImprimir) e.preventDefault();
    // com um diálogo aberto, só o Escape (cancelar) passa por aqui; o resto é do diálogo
    if (dialogo) {
      if (k === "escape") {
        e.preventDefault();
        fechaDialogo(false);
      }
      return;
    }
    // não são teclas de escrita: valem também dentro de um campo de texto
    if (guardarOuImprimir) {
      // uma etiqueta que esteja a ser escrita na placa fica confirmada antes de guardar ou imprimir
      if (editingLabel !== null) commitLabel();
      confirmaCampo();
      if (k === "p" && showPrint) handlePrint();
      else if (k === "s" && showSaveModal) guardaProjeto(nomeGuardarComo);
      else if (janela) return;
      else if (k === "s") guardaProjeto();
      else abreImpressao();
      return;
    }
    // dentro de um campo de texto, as teclas são da escrita: os atalhos não valem
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (k === "escape") {
        // num campo de uma janela, fecha a janela; nos outros campos, sai do campo
        if (janela) closeAllModals();
        else {
          e.target.blur();
          setEditingLabel(null);
        }
      }
      return;
    }
    if (editingLabel !== null) {
      if (k === "enter") commitLabel();
      if (k === "escape") {
        setEditingLabel(null);
      }
      return;
    }
    if (k === "escape") {
      // primeiro fecha o que estiver aberto por cima; só depois mexe na seleção
      if (janela) {
        closeAllModals();
        return;
      }
      if (estreito && painelAberto) {
        setPainelAberto(false);
        return;
      }
      terminaGesto(true, true);
      setWireStart(null);
      setSelectedComp(null);
      return;
    }
    // com uma janela aberta, os atalhos de edição não mexem no desenho que está por baixo; a meio de um arrasto ou com
    // a borracha premida também não, porque o gesto conta com o desenho tal como estava
    if (janela || (gesto.current && gesto.current.tipo !== "deslocar")) return;
    if ((k === "delete" || k === "backspace") && selectedComp !== null) {
      e.preventDefault();
      deleteCompWithHoles(selectedComp);
      return;
    }
    // a tecla compara-se em minúsculas: com o Caps Lock ligado, Ctrl+Z continua a anular
    if (ctrl && !e.shiftKey && k === "z") {
      e.preventDefault();
      undo();
      return;
    }
    if (ctrl && (k === "y" || (e.shiftKey && k === "z"))) {
      e.preventDefault();
      redo();
      return;
    }
    if (ctrl && k === "d" && selectedComp !== null) {
      e.preventDefault();
      duplica(selectedComp);
      return;
    }
    // teclas simples: ferramentas, zoom e ajuda
    if (ctrl || e.altKey || e.metaKey || e.ctrlKey) return;
    const ferramenta = TOOLS.find((t) => t.tecla === k);
    if (ferramenta) escolheFerramenta(ferramenta.id);
    else if (k === "+") passoDeZoom(1.25);
    else if (k === "-") passoDeZoom(0.8);
    else if (k === "a") ajusta();
    else if (k === "r") rodaAtual();
    else if (k === "?") setShowAjuda(true);
    else return;
    e.preventDefault();
  };
  const escolheFerramenta = (id) => {
    setTool(id);
    setWireStart(null);
    if (id === "library") setShowLibrary(true);
    // num ecrã estreito, o painel sai da frente da placa (a não ser que a ferramenta tenha opções para escolher)
    if (estreito && !["ic", "header", "terminal", "label", "rail", "library"].includes(id))
      setPainelAberto(false);
  };
  acoes.current = { tecla, largaRato, moveRato, roda, mudouABancada, copiaAutomatica, porGuardar };

  // ─── Textos da barra de estado e do painel ───
  const ferramentaAtual = TOOLS.find((t) => t.id === tool) || TOOLS[0];
  const allLib = useMemo(() => [...PRESET_LIBRARY, ...customLibrary], [customLibrary]);
  const categories = useMemo(() => [...new Set(allLib.map((l) => l.cat))], [allLib]);
  const daBiblioteca = allLib.find((l) => l.id === selectedLibComp) || null;
  const selecionado = selectedComp !== null ? components[selectedComp] || null : null;
  const nomeDoSelecionado = (() => {
    if (!selecionado) return "";
    if (selecionado.type === "label") return `Etiqueta «${selecionado.text}»`;
    const tipo = selecionado.type === "library" ? selecionado.nome : NOMES[selecionado.type];
    const ref = selecionado.label || "";
    // «Resistência R1», mas «LED1» e não «LED LED1»
    return !ref || ref.startsWith(tipo) ? ref || tipo : `${tipo} ${ref}`;
  })();
  const dica = aDeslocar
    ? "largue para deixar a placa aqui"
    : vista === "verso" && tool !== "pan"
      ? "o verso é só para consultar, desenha-se na frente da placa"
      : dragging
        ? "largue no sítio novo, Escape cancela"
        : wireStart
          ? "clique no furo de chegada, Escape cancela"
          : tool === "library" && !daBiblioteca
            ? "escolha primeiro um componente"
            : ferramentaAtual.dica;
  const medida = (() => {
    if (!wireStart || !hoverHole) return null;
    const dr = Math.abs(hoverHole.r - wireStart.r),
      dc = Math.abs(hoverHole.c - wireStart.c);
    if (!dr && !dc) return null;
    const furos = dr && dc ? `${dc} × ${dr} furos` : dr + dc === 1 ? "1 furo" : `${dr + dc} furos`;
    return `${furos}, ${numeroPT(Math.hypot(dr, dc) * 2.54, 1)} mm`;
  })();
  const contagem = useMemo(() => {
    const pecas = contaPecas(components);
    return pecas ? `Na placa: ${pecas}.` : "A placa está vazia.";
  }, [components]);

  // O componente com corpo que se vai colocar, a transparecer debaixo do cursor
  const fantasma =
    hoverHole && !dragging && !aDeslocar && TIPOS_AREA.includes(tool)
      ? porColocar(hoverHole, components)
      : null;
  const fantasmaCabe = !!fantasma && cabeEmFuros(fantasma, board);
  const jaLaEsta =
    !!fantasma &&
    components.some((c) => c.origin && c.origin.r === fantasma.origin.r && c.origin.c === fantasma.origin.c);

  // ─── Desenho das placas ───
  const mesa = medeMesa(svgW, svgH, zoom, vista, empilhada);
  const clara = board.type === "breadboard";
  const resumoDaPlaca = `placa «${board.label}», ${medidasDaPlaca(board).replace("×", "por")}`;
  const medidasSvg = {
    width: svgW * zoom,
    height: svgH * zoom,
    viewBox: `0 0 ${svgW} ${svgH}`,
    style: { "--letra": limita(1.2 / zoom, 1, 1.5).toFixed(2) },
  };
  const placaDaFrente = (
    <svg
      ref={svgRef}
      className="pb-placa"
      {...medidasSvg}
      role="img"
      aria-label={`Frente da ${resumoDaPlaca}. ${contagem}`}
      onClick={handleSvgClick}
      onMouseLeave={() => setHoverHole(null)}
    >
      <CamadaDaPlaca placa={board} imagem={bgImage} opacidade={bgOpacity} />
      <CamadaDosFuros placa={board} cores={holeColors} redes={redes} alertas={alertas} />
      <CamadaDosComponentes
        lista={components}
        placa={board}
        selecionado={selectedComp}
        arrasto={dragging}
        claro={clara}
      />
      {wireStart && hoverHole && (
        <g data-efemero="1">
          <PreVisualizacao de={wireStart} ate={hoverHole} ferramenta={tool} modo={railMode} cor={color} />
        </g>
      )}
      {wireStart && (
        <circle
          data-efemero="1"
          className="pb-pulso"
          cx={hp(wireStart.r, wireStart.c).x}
          cy={hp(wireStart.r, wireStart.c).y}
          r={7}
          fill="none"
          stroke={color}
          strokeWidth={2}
          opacity={0.7}
        />
      )}
      {fantasma && !jaLaEsta && (
        <g data-efemero="1" opacity={fantasmaCabe ? 0.6 : 0.28}>
          {desenhaComponente(fantasma, clara)}
          {escreveComponente(fantasma, board, clara)}
        </g>
      )}
      {hoverHole && !dragging && !aDeslocar && tool !== "pan" && temFuro(board, hoverHole.r, hoverHole.c) && (
        <circle
          data-efemero="1"
          cx={hp(hoverHole.r, hoverHole.c).x}
          cy={hp(hoverHole.r, hoverHole.c).y}
          r={PR + 2}
          fill="none"
          stroke={tool === "eraser" ? "#FF6B5E" : clara ? "#153C22" : "#fff"}
          strokeWidth={tool === "eraser" ? 2 : 1.4}
          opacity={0.85}
        />
      )}
    </svg>
  );
  const placaDoVerso = (
    <svg
      className="pb-placa verso"
      {...medidasSvg}
      role="img"
      aria-label={`Verso da ${resumoDaPlaca}, espelhado`}
      onClick={() => {
        if (!semClique.current && tool !== "pan" && tool !== "select")
          avisa("nota", "O verso é só para consultar. Para desenhar, use a frente da placa.");
      }}
    >
      <CamadaDaPlaca placa={board} verso />
      <CamadaDosFuros placa={board} verso cores={holeColors} redes={redes} alertas={alertas} />
      <CamadaDoVerso lista={components} placa={board} />
    </svg>
  );

  // ─── Editor da etiqueta, por cima do componente ───
  const alvoDaEtiqueta = editingLabel !== null ? components[editingLabel] || null : null;
  const caixaDaEtiqueta = alvoDaEtiqueta ? caixaDe(alvoDaEtiqueta) : null;
  const editorDaEtiqueta = caixaDaEtiqueta && (
    <input
      ref={editInputRef}
      className="pb-editor"
      aria-label="Etiqueta do componente"
      value={editText}
      maxLength={MAX_TEXTO}
      onChange={(e) => setEditText(e.target.value)}
      onBlur={commitLabel}
      onKeyDown={(e) => {
        if (e.key === "Enter") commitLabel();
        if (e.key === "Escape") setEditingLabel(null);
      }}
      style={{
        left: (BP + ((caixaDaEtiqueta.c0 + caixaDaEtiqueta.c1) / 2) * HS) * zoom,
        top: TITULO_PLACA + (BP + ((caixaDaEtiqueta.r0 + caixaDaEtiqueta.r1) / 2) * HS) * zoom,
      }}
    />
  );

  // ─── Escolha da placa e da vista (na faixa ou, num ecrã estreito, no painel) ───
  const abreCriadorDePlacas = () => {
    closeAllModals();
    setShowBoardCreator(true);
  };
  const opcaoDePlaca = (b) => (
    <option key={b.id} value={b.id}>
      {BREADBOARDS.includes(b) ? b.label : `${b.label} (${medidasDaPlaca(b)})`}
    </option>
  );
  const escolhaDaPlaca = (
    <select
      className="pb-select"
      aria-label="Placa"
      value={board.id}
      onChange={(e) => {
        const id = e.target.value;
        e.target.blur(); // para os atalhos voltarem a ser do programa
        if (id === "nova") abreCriadorDePlacas();
        else {
          const b = allBoards.find((x) => x.id === id);
          if (b) mudaDePlaca(b);
        }
      }}
    >
      <optgroup label="Placas perfuradas">{PERFBOARDS.map(opcaoDePlaca)}</optgroup>
      <optgroup label="Breadboards">{BREADBOARDS.map(opcaoDePlaca)}</optgroup>
      {!allBoards.some((b) => b.id === board.id) && (
        <optgroup label="Deste projeto">{opcaoDePlaca(board)}</optgroup>
      )}
      {customBoards.length > 0 && (
        <optgroup label="As minhas placas">{customBoards.map(opcaoDePlaca)}</optgroup>
      )}
      {estreito && <option value="nova">Nova placa…</option>}
    </select>
  );
  const escolhaDaVista = (
    <Segmentos
      rotulo="Vista"
      largo={estreito}
      valor={vista}
      aoMudar={(v) => {
        if (v === "verso" && editingLabel !== null) commitLabel();
        setVista(v);
      }}
      opcoes={[
        ["frente", "Frente"],
        ["verso", "Verso"],
        [
          "ambas",
          <>
            <span className="pb-largo">Frente e verso</span>
            <span className="pb-curto">As duas</span>
          </>,
        ],
      ]}
    />
  );
  const interruptores = (
    <>
      <Interruptor
        ligado={showNets}
        aoMudar={setShowNets}
        title="Pinta com a mesma cor os furos que estão ligados entre si"
      >
        Redes
      </Interruptor>
      <Interruptor
        ligado={showConflicts}
        aoMudar={setShowConflicts}
        title="Assinala os furos onde se encontram ligações de cores diferentes"
      >
        Alertas
      </Interruptor>
    </>
  );
  const mudaBancada = (v) => {
    setEscura(v);
    store.set(CHAVE_BANCADA, v ? "escura" : "clara");
  };

  // ─── Opções da ferramenta em uso ───
  const botaoRodar = (accao) => (
    <button type="button" className="pb-bt" title="Rodar um quarto de volta (tecla R)" onClick={accao}>
      <Icone nome="rodar" />
      Rodar
    </button>
  );
  // Valor do próximo componente: 220 Ω, 100 nF, 1N4148… (pode ficar vazio)
  const campoDoValor = (
    <label className="pb-campo">
      Valor <small>(opcional)</small>
      <input
        value={valores[tool] || ""}
        maxLength={MAX_ETIQUETA}
        placeholder={EXEMPLOS[tool]}
        onChange={(e) => setValores({ ...valores, [tool]: e.target.value })}
      />
    </label>
  );
  const opcoesDoDoisTerminais = (
    <>
      <h2>{NOMES[tool]}</h2>
      {campoDoValor}
      <p className="pb-nota">{`O próximo é ${proximaRef(components, PREFIXOS[tool] || "")}.`}</p>
    </>
  );
  const campoEntreFilas = (valor, aoMudar) => (
    <label className="pb-campo">
      Entre filas
      <CampoNumero
        min={1}
        max={12}
        minimo={1}
        maximo={12}
        valor={valor - 1}
        aoMudar={(n) => aoMudar(n + 1)}
      />
    </label>
  );
  const notaEntreFilas = (valor) => (
    <p className="pb-nota">{`Entre filas: ${numeroPT((valor - 1) * 2.54, 2)} mm, em intervalos de 2,54 mm.`}</p>
  );
  const alturaDaBiblioteca = daBiblioteca ? entreFilas[daBiblioteca.id] || daBiblioteca.h : 0;
  const amostra = daBiblioteca && tool === "library" ? porColocar({ r: 0, c: 0 }, []) : null;
  const opcoesDaFerramenta = {
    select: selecionado && (
      <>
        <h2>{nomeDoSelecionado}</h2>
        {selecionado.type === "label" ? (
          <label className="pb-campo">
            Texto
            <CampoTexto
              key={`t${selectedComp}`}
              valor={selecionado.text}
              maxLength={MAX_TEXTO}
              aoConfirmar={(x) => mudaTexto(selectedComp, "text", x)}
            />
          </label>
        ) : (
          <div className={COM_VALOR.includes(selecionado.type) ? "pb-par" : undefined}>
            <label className="pb-campo">
              {CONDUTORES.includes(selecionado.type) ? "Etiqueta" : "Referência"}
              <CampoTexto
                key={`r${selectedComp}`}
                valor={selecionado.label || ""}
                maxLength={MAX_ETIQUETA}
                aoConfirmar={(x) => mudaTexto(selectedComp, "label", x)}
              />
            </label>
            {COM_VALOR.includes(selecionado.type) && (
              <label className="pb-campo">
                Valor
                <CampoTexto
                  key={`v${selectedComp}`}
                  valor={selecionado.valor || ""}
                  maxLength={MAX_ETIQUETA}
                  aoConfirmar={(x) => mudaTexto(selectedComp, "valor", x)}
                />
              </label>
            )}
          </div>
        )}
        <div className="pb-par">
          {selecionado.type !== "label" &&
            selecionado.type !== "rail" &&
            botaoRodar(() => rodaSelecionado(selectedComp))}
          <button
            type="button"
            className="pb-bt"
            title="Duplicar o componente (Ctrl+D)"
            onClick={() => duplica(selectedComp)}
          >
            <Icone nome="duplicar" />
            Duplicar
          </button>
        </div>
        {(selecionado.type === "led" || selecionado.type === "diode") && (
          <button
            type="button"
            className="pb-bt"
            title="Trocar o ânodo com o cátodo"
            onClick={() => inverte(selectedComp)}
          >
            <Icone nome="inverter" />
            Inverter polos
          </button>
        )}
      </>
    ),
    resistor: opcoesDoDoisTerminais,
    capacitor: opcoesDoDoisTerminais,
    led: opcoesDoDoisTerminais,
    diode: opcoesDoDoisTerminais,
    ic: (
      <>
        <h2>Integrado</h2>
        <div className="pb-par">
          <label className="pb-campo">
            Pinos por lado
            <CampoNumero min={2} max={20} minimo={2} maximo={20} valor={icWidth} aoMudar={setIcWidth} />
          </label>
          {campoEntreFilas(icHeight, setIcHeight)}
        </div>
        {notaEntreFilas(icHeight)}
        {campoDoValor}
        {botaoRodar(rodaAtual)}
      </>
    ),
    header: (
      <>
        <h2>Barra de pinos</h2>
        <label className="pb-campo">
          Número de pinos
          <CampoNumero min={1} max={40} minimo={1} maximo={40} valor={headerLen} aoMudar={setHeaderLen} />
        </label>
        <Segmentos
          rotulo="Direção"
          largo
          valor={headerDir}
          aoMudar={setHeaderDir}
          opcoes={[
            ["h", "Horizontal"],
            ["v", "Vertical"],
          ]}
        />
      </>
    ),
    terminal: (
      <>
        <h2>Bloco de terminais</h2>
        <div className="pb-par">
          <label className="pb-campo">
            Número de pinos
            <CampoNumero
              min={TERMINAIS_MIN}
              max={TERMINAIS_MAX}
              minimo={TERMINAIS_MIN}
              maximo={TERMINAIS_MAX}
              valor={numTerminais}
              aoMudar={setNumTerminais}
            />
          </label>
          <div className="pb-campo">
            Entre pinos
            <Segmentos
              rotulo="Distância entre pinos"
              largo
              valor={passoTerminais}
              aoMudar={setPassoTerminais}
              opcoes={[2, 1].map((p) => [p, BLOCOS[p].passo])}
            />
          </div>
        </div>
        <p className="pb-nota">
          {`Pinos em furos ${passoTerminais === 2 ? "alternados" : "seguidos"}. Entrada dos fios: ${ENTRADAS[rotacoes.terminal]}.`}
        </p>
        {botaoRodar(rodaAtual)}
      </>
    ),
    label: (
      <>
        <h2>Etiqueta</h2>
        <label className="pb-campo">
          Texto
          <input value={labelText} maxLength={MAX_TEXTO} onChange={(e) => setLabelText(e.target.value)} />
        </label>
      </>
    ),
    rail: (
      <>
        <h2>Barramento</h2>
        <Segmentos
          rotulo="Direção do barramento"
          largo
          valor={railMode}
          aoMudar={setRailMode}
          opcoes={[
            ["auto", "Automática"],
            ["row", "Linha"],
            ["col", "Coluna"],
          ]}
        />
        <div className="pb-par tres">
          {[
            ["#e74c3c", "VCC"],
            ["#3498db", "GND"],
            ["#2ecc71", "Sinal"],
          ].map(([cor, nome]) => (
            <button
              key={nome}
              type="button"
              className="pb-bt"
              aria-pressed={color === cor}
              onClick={() => setColor(cor)}
            >
              <i className="pb-bola" style={{ background: cor }} aria-hidden="true" />
              {nome}
            </button>
          ))}
        </div>
      </>
    ),
    library: (
      <>
        <h2>{daBiblioteca ? daBiblioteca.name : "Nenhum componente escolhido"}</h2>
        {amostra && <Pegada def={amostra} />}
        {daBiblioteca && daBiblioteca.filas && (
          <>
            {campoEntreFilas(alturaDaBiblioteca, (n) =>
              setEntreFilas({ ...entreFilas, [daBiblioteca.id]: n }),
            )}
            {notaEntreFilas(alturaDaBiblioteca)}
          </>
        )}
        {daBiblioteca && campoDoValor}
        <div className={daBiblioteca ? "pb-par" : undefined}>
          {daBiblioteca && botaoRodar(rodaAtual)}
          <button
            type="button"
            className="pb-bt"
            title="Escolher um componente na biblioteca"
            onClick={() => setShowLibrary(true)}
          >
            <Icone nome="library" />
            {daBiblioteca ? "Escolher" : "Escolher na biblioteca"}
          </button>
        </div>
      </>
    ),
  }[tool];

  // ─── Ecrã ───
  const abreCriador = () => {
    closeAllModals();
    setShowCreator(true);
    setCreatorPins({});
    setCreatorName("");
  };
  const LIGACOES = [
    { texto: "Manual", icone: "manual", href: "Nexus_ESECCinfaesCTE_Manual_Perfboard.html", fora: true },
    { texto: "Nexus", icone: "nexus", href: "index.html" },
  ];
  return (
    <div className="pb-app">
      <style>{ESTILOS}</style>
      <header className="pb-topo">
        <div className="pb-marca">
          {IDENTIDADE.logotipo && <img className="pb-logo" src={IDENTIDADE.logotipo} alt={ESCOLA} />}
          <div>
            <h1>Perfboard Designer</h1>
            <p>Nexus ESECCinfãesCTE</p>
          </div>
        </div>
        <input
          className="pb-nome"
          aria-label="Nome do projeto"
          title="Nome do projeto"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          maxLength={MAX_NOME}
        />
        <button
          type="button"
          className="pb-b"
          aria-label="Guardar"
          title="Guardar neste navegador (Ctrl+S)"
          onClick={() => guardaProjeto()}
        >
          <Icone nome="guardar" />
          <span>Guardar</span>
        </button>
        <button
          type="button"
          className="pb-b"
          aria-label="Abrir"
          title="Abrir um projeto guardado neste navegador"
          onClick={abreListaDeProjetos}
        >
          <Icone nome="abrir" />
          <span>Abrir</span>
        </button>
        <Menu
          rotulo="Ficheiro"
          icone="ficheiro"
          itens={[
            { texto: "Novo projeto", icone: "novo", accao: novoProjeto },
            { texto: "Duplicar projeto", icone: "duplicar", accao: duplicaProjeto },
            { texto: "Guardar como…", icone: "guardarComo", accao: abreGuardarComo },
            "-",
            { texto: "Descarregar projeto", icone: "descarregar", accao: exportFile },
            {
              texto: "Abrir ficheiro de projeto…",
              icone: "carregar",
              accao: () => fileInputRef.current?.click(),
            },
            "-",
            { texto: "Esquema em HTML", icone: "codigo", accao: exportaHTML },
            { texto: "Imagem SVG", icone: "imagem", accao: exportaSVG },
            { texto: "Imagem PNG", icone: "imagem", accao: exportaPNG },
            ...LIGACOES.map((l) => ({ ...l, classe: "pb-so-estreito" })),
          ]}
        />
        <span className="pb-espaco" />
        <nav className="pb-ligacoes" aria-label="Ligações">
          {LIGACOES.map((l) => (
            <a
              key={l.texto}
              href={l.href}
              target={l.fora ? "_blank" : undefined}
              rel={l.fora ? "noopener" : undefined}
            >
              {l.texto}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="pb-b principal"
          aria-label="Imprimir esquema"
          title="Escolher as folhas e imprimir (Ctrl+P)"
          onClick={abreImpressao}
        >
          <Icone nome="imprimir" />
          <span>Imprimir esquema</span>
        </button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={importFile} hidden />
        <input ref={bgInputRef} type="file" accept="image/*" onChange={handleBgImage} hidden />
      </header>
      <div className="pb-filete" aria-hidden="true" />
      <section className="pb-faixa" aria-label="Placa, vista e zoom">
        <button
          type="button"
          className={estreito ? "pb-bt" : "pb-bt icone"}
          aria-expanded={painelAberto}
          aria-controls="pb-painel"
          aria-label={painelAberto ? "Esconder as ferramentas" : "Mostrar as ferramentas"}
          title={painelAberto ? "Esconder as ferramentas" : "Mostrar as ferramentas"}
          onClick={() => setPainelAberto((a) => !a)}
        >
          <Icone nome={estreito ? ferramentaAtual.id : "painel"} />
          {estreito && <span>{ferramentaAtual.label}</span>}
        </button>
        <div className="pb-grupo cresce">
          <span className="pb-rotulo" aria-hidden="true">
            Placa
          </span>
          {escolhaDaPlaca}
          {!estreito && (
            <button
              type="button"
              className="pb-bt"
              aria-label="Nova placa"
              title="Criar uma placa com outras medidas"
              onClick={abreCriadorDePlacas}
            >
              <Icone nome="mais" />
              <span className="pb-largo">Nova</span>
            </button>
          )}
        </div>
        {!estreito && (
          <>
            <div className="pb-grupo">
              <span className="pb-rotulo" aria-hidden="true">
                Vista
              </span>
              {escolhaDaVista}
            </div>
            <div className="pb-grupo folgado">{interruptores}</div>
          </>
        )}
        <div className="pb-grupo pb-zoom">
          {estreito ? (
            <>
              <button
                type="button"
                className="pb-bt icone"
                aria-label="Anular"
                title="Anular"
                disabled={!history.length}
                onClick={undo}
              >
                <Icone nome="anular" />
              </button>
              <button
                type="button"
                className="pb-bt icone refazer"
                aria-label="Refazer"
                title="Refazer"
                disabled={!redoStack.length}
                onClick={redo}
              >
                <Icone nome="refazer" />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="pb-bt icone"
              aria-pressed={escura}
              aria-label="Bancada escura"
              title={escura ? "Voltar à bancada clara" : "Bancada escura (útil em projeção)"}
              onClick={() => mudaBancada(!escura)}
            >
              <Icone nome="escura" />
            </button>
          )}
          <button
            type="button"
            className={estreito ? "pb-bt icone" : "pb-bt"}
            aria-label="Ajustar"
            title="Mostrar a placa inteira (tecla A)"
            onClick={ajusta}
          >
            {estreito ? <Icone nome="ajustar" /> : "Ajustar"}
          </button>
          <button
            type="button"
            className="pb-bt icone passo"
            aria-label="Afastar"
            title="Afastar (tecla −)"
            onClick={() => passoDeZoom(0.8)}
          >
            <Icone nome="menos" />
          </button>
          <output aria-label="Zoom">{Math.round(zoom * 100)}%</output>
          <button
            type="button"
            className="pb-bt icone passo"
            aria-label="Aproximar"
            title="Aproximar (tecla +)"
            onClick={() => passoDeZoom(1.25)}
          >
            <Icone nome="mais" />
          </button>
          {!estreito && (
            <button
              type="button"
              className="pb-bt icone"
              aria-label="Teclas e gestos"
              title="Teclas e gestos (tecla ?)"
              onClick={() => setShowAjuda(true)}
            >
              <Icone nome="ajuda" />
            </button>
          )}
        </div>
      </section>
      <div className="pb-meio">
        {estreito && painelAberto && (
          <button
            type="button"
            className="pb-cortina"
            aria-label="Fechar o painel das ferramentas"
            tabIndex={-1}
            onClick={() => setPainelAberto(false)}
          />
        )}
        <aside id="pb-painel" className="pb-lado" aria-label="Ferramentas e opções" hidden={!painelAberto}>
          <section>
            <h2>Ferramentas</h2>
            <div className="pb-grelha">
              {TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="pb-ferr"
                  aria-pressed={tool === t.id}
                  aria-keyshortcuts={t.tecla}
                  title={`${NOMES[t.id] || t.label}: ${t.dica}`}
                  onClick={() => escolheFerramenta(t.id)}
                >
                  <kbd aria-hidden="true">{t.tecla.toUpperCase()}</kbd>
                  <Icone nome={t.id} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </section>
          {opcoesDaFerramenta && <section className="pb-opcoes">{opcoesDaFerramenta}</section>}
          <section>
            <h2>
              Cor <span className="pb-nota">{nomeDaCor(color)}</span>
            </h2>
            <div className="pb-cores" role="group" aria-label="Cor">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="pb-cor"
                  style={{ background: c, color: luminancia(c) > 0.35 ? "#153C22" : "#fff" }}
                  aria-label={nomeDaCor(c)}
                  title={nomeDaCor(c)}
                  aria-pressed={color === c}
                  onClick={() => setColor(c)}
                >
                  {color === c && <Icone nome="certo" />}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h2>Edição</h2>
            <div className="pb-par">
              <button
                type="button"
                className="pb-bt"
                title="Anular (Ctrl+Z)"
                disabled={!history.length}
                onClick={undo}
              >
                <Icone nome="anular" />
                Anular
              </button>
              <button
                type="button"
                className="pb-bt"
                title="Refazer (Ctrl+Y)"
                disabled={!redoStack.length}
                onClick={redo}
              >
                <Icone nome="refazer" />
                Refazer
              </button>
            </div>
            <div className="pb-par">
              <button
                type="button"
                className="pb-bt apagar"
                title="Apagar o componente selecionado (Delete)"
                disabled={selectedComp === null}
                onClick={() => deleteCompWithHoles(selectedComp)}
              >
                Apagar seleção
              </button>
              <button
                type="button"
                className="pb-bt apagar"
                title="Apagar tudo o que está na placa"
                disabled={!components.length && !Object.keys(holeColors).length}
                onClick={limpaTudo}
              >
                Limpar placa
              </button>
            </div>
          </section>
          {estreito && (
            <section>
              <h2>Vista</h2>
              {escolhaDaVista}
              <div className="pb-linha curta">
                {interruptores}
                <Interruptor ligado={escura} aoMudar={mudaBancada}>
                  Bancada escura
                </Interruptor>
              </div>
            </section>
          )}
          <details className="pb-detalhe">
            <summary>Imagem de fundo</summary>
            <button type="button" className="pb-bt" onClick={() => bgInputRef.current?.click()}>
              <Icone nome="imagem" />
              {bgImage ? "Trocar imagem" : "Carregar imagem"}
            </button>
            {bgImage && (
              <>
                <label className="pb-campo">
                  Opacidade <small>{Math.round(bgOpacity * 100)}%</small>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(bgOpacity * 100)}
                    onChange={(e) => setBgOpacity(e.target.value / 100)}
                  />
                </label>
                <button type="button" className="pb-bt apagar" onClick={() => setBgImage(null)}>
                  Remover imagem
                </button>
              </>
            )}
          </details>
          <div className="pb-conta pb-nota">
            <p>{contagem}</p>
            <p className="pb-so-estreito">{AUTORIA}</p>
          </div>
        </aside>
        <main
          ref={telaRef}
          aria-label="Bancada"
          className={[
            "pb-tela",
            tool,
            escura && "escura",
            aDeslocar && "a-deslocar",
            dragging && "a-arrastar",
          ]
            .filter(Boolean)
            .join(" ")}
          onMouseDown={premeRato}
          onDragStart={(e) => e.preventDefault()}
          onTouchStart={tocaNoEcra}
          onTouchMove={moveDedos}
          onTouchEnd={largaDedos}
          onTouchCancel={perdeDedos}
        >
          <div
            className="pb-mesa"
            style={{ width: mesa.w, height: mesa.h, transform: `translate(${pos.x}px, ${pos.y}px)` }}
          >
            <figure
              hidden={vista === "verso"}
              style={{ left: mesa.frente.x, top: mesa.frente.y, width: medidasSvg.width }}
            >
              <figcaption>Frente, o lado dos componentes</figcaption>
              {placaDaFrente}
              {editorDaEtiqueta}
            </figure>
            {vista !== "frente" && (
              <figure style={{ left: mesa.verso.x, top: mesa.verso.y, width: medidasSvg.width }}>
                <figcaption>
                  {clara ? "Verso, as tiras por dentro (espelhado)" : "Verso, o lado do cobre (espelhado)"}
                </figcaption>
                {placaDoVerso}
              </figure>
            )}
          </div>
        </main>
      </div>
      <footer className="pb-estado">
        <span className="pb-dica">
          <b>{NOMES[tool] || ferramentaAtual.label}</b>: {indica(dica)}
        </span>
        {(wireStart || hoverHole) && (
          <span className="pb-coord">
            <code>
              {wireStart
                ? `${coord(board, wireStart.r, wireStart.c)} → ${hoverHole ? coord(board, hoverHole.r, hoverHole.c) : "…"}`
                : temFuro(board, hoverHole.r, hoverHole.c)
                  ? coord(board, hoverHole.r, hoverHole.c)
                  : ""}
            </code>
            {hoverHole &&
              mapaPinos[hk(hoverHole.r, hoverHole.c)] &&
              `: ${mapaPinos[hk(hoverHole.r, hoverHole.c)]}`}
            {medida && `  ${medida}`}
          </span>
        )}
        <span className={haPorGuardar ? "pb-gravacao por-guardar" : "pb-gravacao"}>
          {haPorGuardar
            ? `Por guardar${copiaEm ? ` (cópia automática às ${copiaEm})` : ""}`
            : gravacao && components.length
              ? `${gravacao.feito} às ${gravacao.hora}`
              : ""}
        </span>
        <span className="pb-autoria">{AUTORIA}</span>
      </footer>
      {aviso && (
        <div role={aviso.tipo === "error" ? "alert" : "status"} className={`pb-aviso ${aviso.tipo}`}>
          {aviso.tipo === "ok" && <Icone nome="certo" />}
          {aviso.texto}
        </div>
      )}

      {/* ─── Imprimir esquema ─── */}
      {showPrint && (
        <Janela
          titulo="Imprimir esquema"
          largura={480}
          aoFechar={() => setShowPrint(false)}
          rodape={
            <>
              <button type="button" className="pb-bt" onClick={() => setShowPrint(false)}>
                Cancelar
              </button>
              <button type="button" className="pb-bt cheio" data-foco onClick={handlePrint}>
                Imprimir
              </button>
            </>
          }
        >
          <p>A folha leva o desenho da frente, as ligações e a lista de material. Pode juntar:</p>
          <section>
            <Interruptor ligado={folha.verso} aoMudar={(v) => mudaFolha("verso", v)}>
              Verso da placa
            </Interruptor>
            <p className="pb-nota">
              O lado das soldaduras, espelhado, com as ligações e o contorno dos componentes.
            </p>
          </section>
          <section>
            <Interruptor ligado={folha.real} aoMudar={(v) => mudaFolha("real", v)}>
              Tamanho real
            </Interruptor>
            <p className="pb-nota">
              À escala 1:1, para comparar com a placa ou marcar os furos. Imprima a 100 %, sem ajustar à
              página.
            </p>
          </section>
          <p className="pb-nota">Estas escolhas valem também para «Esquema em HTML», no menu «Ficheiro».</p>
        </Janela>
      )}

      {/* ─── Guardar como ─── */}
      {showSaveModal && (
        <Janela
          titulo="Guardar como"
          largura={440}
          aoFechar={() => setShowSaveModal(false)}
          rodape={
            <>
              <button type="button" className="pb-bt" onClick={() => setShowSaveModal(false)}>
                Cancelar
              </button>
              <button type="button" className="pb-bt cheio" onClick={() => guardaProjeto(nomeGuardarComo)}>
                Guardar
              </button>
            </>
          }
        >
          <label className="pb-campo">
            Nome do projeto
            <input
              data-foco
              value={nomeGuardarComo}
              maxLength={MAX_NOME}
              onChange={(e) => setNomeGuardarComo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") guardaProjeto(nomeGuardarComo);
              }}
            />
          </label>
          <p className="pb-nota">
            Fica guardado neste navegador, neste computador. Para o levar para outro, use «Descarregar
            projeto», no menu «Ficheiro».
          </p>
        </Janela>
      )}

      {/* ─── Abrir ─── */}
      {showLoadModal && (
        <Janela
          titulo="Abrir projeto"
          largura={560}
          aoFechar={() => {
            setShowLoadModal(false);
            setConfirmDelete(null);
          }}
        >
          {savedProjects.length === 0 ? (
            <p className="pb-vazio">
              Nenhum projeto guardado neste navegador. Para abrir um ficheiro, use «Abrir ficheiro de
              projeto…», no menu «Ficheiro».
            </p>
          ) : (
            <ul className="pb-lista">
              {savedProjects.map((p) => (
                <li key={p.key}>
                  <button type="button" className="pb-projeto" onClick={() => abreGuardado(p.key)}>
                    <b>
                      {p.tipo ? `${p.titulo} ` : p.titulo}
                      {p.tipo && <i className="pb-selo">{p.tipo}</i>}
                    </b>
                    <span>
                      {[
                        /^\d/.test(p.placa) ? `Placa ${p.placa}` : p.placa,
                        p.conteudo || "Vazio",
                        p.savedAt && dataEHora(new Date(p.savedAt)),
                      ]
                        .filter(Boolean)
                        .join(". ")}
                    </span>
                  </button>
                  {confirmDelete === p.key ? (
                    <span className="pb-pergunta">
                      Apagar?
                      <button
                        type="button"
                        className="pb-bt cheio apagar"
                        onClick={() => apagaGuardado(p.key)}
                      >
                        Sim
                      </button>
                      <button type="button" className="pb-bt" onClick={() => setConfirmDelete(null)}>
                        Não
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="pb-bt icone apagar"
                      aria-label={`Apagar «${p.titulo}»${p.tipo ? ` (${p.tipo.toLowerCase()})` : ""}`}
                      title="Apagar"
                      onClick={() => setConfirmDelete(p.key)}
                    >
                      <Icone nome="lixo" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Janela>
      )}

      {/* ─── Biblioteca ─── */}
      {showLibrary && (
        <Janela
          titulo="Biblioteca de componentes"
          largura={640}
          aoFechar={() => setShowLibrary(false)}
          rodape={
            <button type="button" className="pb-bt" onClick={abreCriador}>
              <Icone nome="mais" />
              Criar componente
            </button>
          }
        >
          <p className="pb-nota">
            {indica("Escolha um componente e clique na placa, no furo do canto superior esquerdo.")} As
            medidas são as reais, em furos de 2,54 mm, e{" "}
            {ECRA_TATIL ? "o botão «Rodar», no painel," : "a tecla R"} roda-o antes de o colocar.
          </p>
          {categories.map((cat) => (
            <section key={cat}>
              <h3>{cat}</h3>
              <div className="pb-pecas">
                {allLib
                  .filter((l) => l.cat === cat)
                  .map((l) => (
                    <div key={l.id} className="pb-peca">
                      <button
                        type="button"
                        aria-pressed={selectedLibComp === l.id}
                        data-foco={selectedLibComp === l.id ? "" : undefined}
                        onClick={() => {
                          if (l.id !== selectedLibComp) {
                            setRotacoes({ ...rotacoes, library: 0 });
                            setValores({ ...valores, library: "" });
                          }
                          setSelectedLibComp(l.id);
                          setTool("library");
                          setWireStart(null);
                          setShowLibrary(false);
                          if (estreito) setPainelAberto(false);
                        }}
                      >
                        <Pegada def={l} />
                        <b>{l.name}</b>
                        <span>{`${l.w} × ${l.h} furos, ${l.pins.length} ${l.pins.length === 1 ? "pino" : "pinos"}`}</span>
                      </button>
                      {customLibrary.some((c) => c.id === l.id) && (
                        <button
                          type="button"
                          className="pb-bt icone apagar pb-tira"
                          aria-label={`Apagar «${l.name}» da biblioteca`}
                          title="Apagar da biblioteca"
                          onClick={() => deleteCustomComp(l.id)}
                        >
                          <Icone nome="lixo" />
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </section>
          ))}
        </Janela>
      )}

      {/* ─── Criar componente ─── */}
      {showCreator && (
        <Janela
          titulo="Criar componente"
          largura={560}
          aoFechar={() => setShowCreator(false)}
          rodape={
            <>
              <button type="button" className="pb-bt" onClick={() => setShowCreator(false)}>
                Cancelar
              </button>
              <button type="button" className="pb-bt cheio" onClick={saveCustomComponent}>
                Guardar componente
              </button>
            </>
          }
        >
          <div className="pb-linha">
            <label className="pb-campo">
              Nome
              <input
                data-foco
                value={creatorName}
                maxLength={MAX_ETIQUETA}
                placeholder="Ex.: Módulo NRF24L01"
                onChange={(e) => setCreatorName(e.target.value)}
              />
            </label>
            <label className="pb-campo">
              Categoria
              <input value={creatorCat} maxLength={30} onChange={(e) => setCreatorCat(e.target.value)} />
            </label>
          </div>
          <div className="pb-linha">
            <label className="pb-campo">
              Largura <small>em furos</small>
              <CampoNumero min={1} max={30} minimo={1} maximo={30} valor={creatorW} aoMudar={setCreatorW} />
            </label>
            <label className="pb-campo">
              Altura <small>em furos</small>
              <CampoNumero min={1} max={10} minimo={1} maximo={10} valor={creatorH} aoMudar={setCreatorH} />
            </label>
            <label className="pb-campo">
              Cor do corpo
              <input type="color" value={creatorColor} onChange={(e) => setCreatorColor(e.target.value)} />
            </label>
          </div>
          <section>
            <h3>Pinos</h3>
            <div className="pb-linha curta">
              {[
                [
                  "DIP",
                  "Duas filas, em cima e em baixo",
                  () => {
                    const p = {};
                    for (let c = 0; c < creatorW; c++) {
                      p[hk(0, c)] = true;
                      p[hk(creatorH - 1, c)] = true;
                    }
                    setCreatorPins(p);
                  },
                ],
                [
                  "SIP",
                  "Uma só fila",
                  () => {
                    const p = {};
                    for (let c = 0; c < creatorW; c++) p[hk(0, c)] = true;
                    setCreatorPins(p);
                  },
                ],
                [
                  "Todos",
                  "Um pino em cada furo",
                  () => {
                    const p = {};
                    for (let r = 0; r < creatorH; r++) for (let c = 0; c < creatorW; c++) p[hk(r, c)] = true;
                    setCreatorPins(p);
                  },
                ],
                ["Limpar", "Tirar todos os pinos", () => setCreatorPins({})],
              ].map(([texto, ajuda, fn]) => (
                <button key={texto} type="button" className="pb-bt" title={ajuda} onClick={fn}>
                  {texto}
                </button>
              ))}
            </div>
          </section>
          <div className="pb-rola">
            <svg className="pb-pinos" width={creatorW * 26 + 14} height={creatorH * 26 + 14}>
              <rect
                x={7}
                y={7}
                width={creatorW * 26}
                height={creatorH * 26}
                rx={4}
                fill={corSegura(creatorColor, "#444")}
              />
              {Array.from({ length: creatorH }, (_, r) =>
                Array.from({ length: creatorW }, (_, c) => {
                  const k = hk(r, c);
                  const ligado = !!creatorPins[k];
                  return (
                    <circle
                      key={k}
                      cx={20 + c * 26}
                      cy={20 + r * 26}
                      r={9}
                      fill={ligado ? "#E6E6E6" : "rgba(255,255,255,.08)"}
                      stroke={ligado ? "#3F7D53" : "#9aa59d"}
                      strokeWidth={ligado ? 3 : 1.2}
                      role="checkbox"
                      aria-checked={ligado}
                      aria-label={`Pino na linha ${r + 1}, coluna ${c + 1}`}
                      tabIndex={0}
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleCreatorPin(r, c)}
                      onKeyDown={(e) => {
                        if (e.key !== " " && e.key !== "Enter") return;
                        e.preventDefault();
                        toggleCreatorPin(r, c);
                      }}
                    />
                  );
                }),
              )}
            </svg>
          </div>
          <p className="pb-nota">
            {`${indica("Clique nos furos que têm pino.")} ${pinosDoCriador().length} ${pinosDoCriador().length === 1 ? "pino marcado" : "pinos marcados"}.`}
          </p>
        </Janela>
      )}

      {/* ─── Nova placa ─── */}
      {showBoardCreator && (
        <Janela
          titulo="Nova placa"
          largura={560}
          aoFechar={() => setShowBoardCreator(false)}
          rodape={
            <>
              <button type="button" className="pb-bt" onClick={() => setShowBoardCreator(false)}>
                Cancelar
              </button>
              <button type="button" className="pb-bt cheio" onClick={createCustomBoard}>
                Criar placa
              </button>
            </>
          }
        >
          <label className="pb-campo">
            Nome <small>(opcional)</small>
            <input
              data-foco
              value={newBoardLabel}
              maxLength={40}
              placeholder="Ex.: Placa 10×5 cm"
              onChange={(e) => setNewBoardLabel(e.target.value)}
            />
          </label>
          <section>
            <h3>Tipo</h3>
            <Segmentos
              rotulo="Tipo de placa"
              valor={newBoardType}
              aoMudar={setNewBoardType}
              opcoes={[
                ["perfboard", "Placa perfurada"],
                ["breadboard", "Breadboard"],
              ]}
            />
          </section>
          {newBoardType === "breadboard" && (
            <>
              <label className="pb-campo">
                Colunas
                <CampoNumero
                  min={6}
                  max={COLS_MAX}
                  minimo={6}
                  maximo={COLS_MAX}
                  valor={Math.max(6, newBoardCols)}
                  aoMudar={setNewBoardCols}
                />
              </label>
              <p className="pb-nota">
                As linhas são as de uma breadboard: tiras de 5 furos (a–e e f–j), canal ao meio e uma calha +
                e outra − de cada lado.
              </p>
            </>
          )}
          {newBoardType !== "breadboard" && (
            <>
              <div className="pb-linha">
                <section className="pb-caixa">
                  <h3>Em centímetros</h3>
                  <div className="pb-par">
                    <label className="pb-campo">
                      Largura
                      <CampoNumero
                        min={0.5}
                        max={20.3}
                        step={0.1}
                        minimo={COLS_MIN}
                        maximo={COLS_MAX}
                        valor={newBoardCols}
                        aoMudar={setNewBoardCols}
                        paraTexto={(v) => (v * 0.254).toFixed(1)}
                        deTexto={(t) => Number(t) / 0.254}
                      />
                    </label>
                    <label className="pb-campo">
                      Altura
                      <CampoNumero
                        min={0.5}
                        max={12.7}
                        step={0.1}
                        minimo={LINHAS_MIN}
                        maximo={LINHAS_MAX}
                        valor={newBoardRows}
                        aoMudar={setNewBoardRows}
                        paraTexto={(v) => (v * 0.254).toFixed(1)}
                        deTexto={(t) => Number(t) / 0.254}
                      />
                    </label>
                  </div>
                </section>
                <section className="pb-caixa">
                  <h3>Em furos</h3>
                  <div className="pb-par">
                    <label className="pb-campo">
                      Colunas
                      <CampoNumero
                        min={COLS_MIN}
                        max={COLS_MAX}
                        minimo={COLS_MIN}
                        maximo={COLS_MAX}
                        valor={newBoardCols}
                        aoMudar={setNewBoardCols}
                      />
                    </label>
                    <label className="pb-campo">
                      Linhas
                      <CampoNumero
                        min={LINHAS_MIN}
                        max={LINHAS_MAX}
                        minimo={LINHAS_MIN}
                        maximo={LINHAS_MAX}
                        valor={newBoardRows}
                        aoMudar={setNewBoardRows}
                      />
                    </label>
                  </div>
                </section>
              </div>
              <p className="pb-nota">
                {`${newBoardCols} × ${newBoardRows} furos, cerca de ${numeroPT(newBoardCols * 0.254, 1)} × ${numeroPT(newBoardRows * 0.254, 1)} cm. A furação é a normal, de 2,54 mm.`}
              </p>
            </>
          )}
          {customBoards.length > 0 && (
            <section>
              <h3>As minhas placas</h3>
              <ul className="pb-lista">
                {customBoards.map((cb) => (
                  <li key={cb.id}>
                    <span className="pb-projeto">
                      <b>{cb.label}</b>
                      <span>{medidasDaPlaca(cb)}</span>
                    </span>
                    <button
                      type="button"
                      className="pb-bt icone apagar"
                      aria-label={`Apagar a placa «${cb.label}»`}
                      title="Apagar"
                      onClick={() => deleteCustomBoard(cb.id)}
                    >
                      <Icone nome="lixo" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </Janela>
      )}

      {/* ─── Teclas e gestos ─── */}
      {showAjuda && (
        <Janela titulo="Teclas e gestos" largura={620} aoFechar={() => setShowAjuda(false)}>
          <section>
            <h3>Ferramentas</h3>
            <dl className="pb-teclas colunas">
              {TOOLS.map((t) => (
                <div key={t.id}>
                  <dt>{t.tecla.toUpperCase()}</dt>
                  <dd>{NOMES[t.id] && t.id !== "library" ? NOMES[t.id] : t.label}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>Projeto e edição</h3>
            <dl className="pb-teclas colunas largas">
              {[
                ["Ctrl+S", "Guardar"],
                ["Ctrl+P", "Imprimir esquema"],
                ["Ctrl+Z", "Anular"],
                ["Ctrl+Y", "Refazer"],
                ["R", "Rodar um quarto de volta"],
                ["Ctrl+D", "Duplicar a seleção"],
                ["Delete", "Apagar a seleção"],
                ["Escape", "Cancelar ou fechar"],
              ].map(([tecla, texto]) => (
                <div key={tecla}>
                  <dt>{tecla}</dt>
                  <dd>{texto}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>Zoom e deslocação</h3>
            <dl className="pb-teclas">
              {[
                ["Roda do rato", "Aproxima e afasta no sítio do cursor"],
                ["+ e −", "Aproxima e afasta ao centro"],
                ["A", "Mostra a placa inteira"],
                ["Botão do meio", "Arrastar desloca a placa, com qualquer ferramenta"],
                ["Dois dedos", "Aproximam, afastam e deslocam, com qualquer ferramenta"],
              ].map(([tecla, texto]) => (
                <div key={tecla}>
                  <dt>{tecla}</dt>
                  <dd>{texto}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Janela>
      )}

      {/* ─── Confirmações e mensagens ─── */}
      {dialogo && (
        <Janela
          key={dialogo.titulo}
          titulo={dialogo.titulo}
          papel={dialogo.tipo === "confirmar" ? "alertdialog" : "dialog"}
          semX
          aoFechar={() => fechaDialogo(false)}
          rodape={
            <>
              {dialogo.tipo === "confirmar" && (
                <button
                  type="button"
                  className="pb-bt"
                  data-foco={dialogo.perigo ? "" : undefined}
                  onClick={() => fechaDialogo(false)}
                >
                  {dialogo.cancelar || "Cancelar"}
                </button>
              )}
              <button
                type="button"
                className={dialogo.perigo ? "pb-bt cheio apagar" : "pb-bt cheio"}
                data-foco={dialogo.perigo ? undefined : ""}
                onClick={() => fechaDialogo(true)}
              >
                {dialogo.ok || "Fechar"}
              </button>
            </>
          }
        >
          {(dialogo.linhas || []).map((linha, i) => (
            <p key={i}>{linha}</p>
          ))}
        </Janela>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PONTO DE ENTRADA (o componente que o HTML monta)
// ═══════════════════════════════════════════════════════════════════
export default function PerfboardDesigner() {
  return <LimiteDeErro />;
}
