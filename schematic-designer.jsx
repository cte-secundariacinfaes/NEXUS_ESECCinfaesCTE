import { useState, useRef, useCallback, useEffect, useMemo } from "react";

// Esquemas de Ligação v2.1 · Nexus ESECCinfãesCTE
// ES/3 Prof. Dr. Flávio F. Pinto Resende, Cinfães · Autor: Avelino A. Colaço
//
// Por esta ordem: constantes e bibliotecas (cabos, AWG, placas, componentes); nomes, cores e avisos automáticos;
// gravação e validação do que se abre; geometria e traçado dos cabos; desenho em SVG, o mesmo no ecrã, nas exportações
// e na impressão; folha impressa; peças da interface; janelas; aplicação.
//
// Para compilar, na pasta do repositório:
//   python3 -I compila_ferramenta.py schematic-designer.jsx Nexus_ESECCinfaesCTE_Esquemas.html SchematicDesigner --babel
// A primeira linha (o import) tem de se manter: o compila_ferramenta.py conta com ela. O React 18.2.0, as letras, o
// logótipo e os banners da escola já estão no HTML: a página não faz pedidos à rede.

// ═══════════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════════
// Cores dos cabos no desenho (a legenda do manual); real: cor do cabo físico que se propõe para cada uma
const WIRE_COLORS = [
  {
    id: "vcc",
    color: "#e74c3c",
    label: "VCC",
    real: "red",
  },
  {
    id: "gnd",
    color: "#222222",
    label: "GND",
    real: "black",
  },
  {
    id: "sda",
    color: "#2ecc71",
    label: "SDA",
    real: "green",
  },
  {
    id: "scl",
    color: "#f39c12",
    label: "SCL",
    real: "yellow",
  },
  {
    id: "tx",
    color: "#9b59b6",
    label: "TX",
    real: "purple",
  },
  {
    id: "rx",
    color: "#1abc9c",
    label: "RX",
    real: "blue",
  },
  {
    id: "mosi",
    color: "#e67e22",
    label: "MOSI",
    real: "orange",
  },
  {
    id: "miso",
    color: "#9e9e9e",
    label: "MISO",
    real: "grey",
  },
  {
    id: "sck",
    color: "#e91e63",
    label: "SCK",
    real: "white",
  },
  {
    id: "cs",
    color: "#00bcd4",
    label: "CS",
    real: "blue",
  },
  {
    id: "sig1",
    color: "#ff9800",
    label: "SIG",
    real: "orange",
  },
  {
    id: "sig2",
    color: "#795548",
    label: "SIG2",
    real: "brown",
  },
  {
    id: "sig3",
    color: "#607d8b",
    label: "SIG3",
    real: "grey",
  },
  {
    id: "sig4",
    color: "#8bc34a",
    label: "SIG4",
    real: "green",
  },
];
const PIN_TYPES = [
  {
    id: "digital",
    label: "Digital",
    color: "#3498db",
  },
  {
    id: "analog",
    label: "Analógico",
    color: "#e67e22",
  },
  {
    id: "power",
    label: "Alimentação",
    color: "#e74c3c",
  },
  {
    id: "gnd",
    label: "GND",
    color: "#34495e",
  },
  {
    id: "i2c",
    label: "I2C",
    color: "#2ecc71",
  },
  {
    id: "spi",
    label: "SPI",
    color: "#9b59b6",
  },
  {
    id: "uart",
    label: "UART",
    color: "#1abc9c",
  },
  {
    id: "pwm",
    label: "PWM",
    color: "#f39c12",
  },
  {
    id: "other",
    label: "Outro",
    color: "#95a5a6",
  },
];

// ─── Biblioteca de placas com microcontrolador ───
const MCU_LIBRARY = [
  {
    id: "nano",
    name: "Arduino Nano",
    cat: "Arduino",
    color: "#00607a",
    pinsL: [
      "D1/TX",
      "D0/RX",
      "RST",
      "GND",
      "D2",
      "D3~",
      "D4",
      "D5~",
      "D6~",
      "D7",
      "D8",
      "D9~",
      "D10~/SS",
      "D11~/MOSI",
      "D12/MISO",
    ],
    pinsR: [
      "VIN",
      "GND",
      "RST",
      "5V",
      "A7",
      "A6",
      "A5/SCL",
      "A4/SDA",
      "A3",
      "A2",
      "A1",
      "A0",
      "AREF",
      "3V3",
      "D13/SCK",
    ],
    pinsLTypes: [
      "uart",
      "uart",
      "other",
      "gnd",
      "digital",
      "pwm",
      "digital",
      "pwm",
      "pwm",
      "digital",
      "digital",
      "pwm",
      "pwm",
      "pwm",
      "digital",
    ],
    pinsRTypes: [
      "power",
      "gnd",
      "other",
      "power",
      "analog",
      "analog",
      "i2c",
      "i2c",
      "analog",
      "analog",
      "analog",
      "analog",
      "other",
      "power",
      "digital",
    ],
    procura: "atmega328 microcontrolador",
  },
  {
    id: "uno",
    name: "Arduino UNO",
    cat: "Arduino",
    color: "#006d77",
    pinsL: [
      "D0/RX",
      "D1/TX",
      "D2",
      "D3~",
      "D4",
      "D5~",
      "D6~",
      "D7",
      "D8",
      "D9~",
      "D10~/SS",
      "D11~/MOSI",
      "D12/MISO",
      "D13/SCK",
    ],
    pinsR: [
      "A0",
      "A1",
      "A2",
      "A3",
      "A4/SDA",
      "A5/SCL",
      "VIN",
      "GND",
      "GND",
      "5V",
      "3V3",
      "RST",
      "IOREF",
      "AREF",
    ],
    pinsLTypes: [
      "uart",
      "uart",
      "digital",
      "pwm",
      "digital",
      "pwm",
      "pwm",
      "digital",
      "digital",
      "pwm",
      "pwm",
      "pwm",
      "digital",
      "digital",
    ],
    pinsRTypes: [
      "analog",
      "analog",
      "analog",
      "analog",
      "i2c",
      "i2c",
      "power",
      "gnd",
      "gnd",
      "power",
      "power",
      "other",
      "other",
      "other",
    ],
    procura: "atmega328 microcontrolador",
  },
  {
    id: "mega",
    name: "Arduino Mega",
    cat: "Arduino",
    color: "#004d40",
    pinsL: [
      "D0/RX0",
      "D1/TX0",
      "D2~",
      "D3~",
      "D4~",
      "D5~",
      "D6~",
      "D7~",
      "D8~",
      "D9~",
      "D10~",
      "D11~",
      "D12~",
      "D13~",
      "D14/TX3",
      "D15/RX3",
      "D16/TX2",
      "D17/RX2",
      "D18/TX1",
      "D19/RX1",
      "D20/SDA",
      "D21/SCL",
      "D22",
      "D23",
      "D24",
      "D25",
      "D26",
      "D27",
      "D28",
      "D29",
      "D30",
      "D31",
      "D32",
      "D33",
      "D34",
      "D35",
      "D36",
      "D37",
      "D38",
    ],
    pinsR: [
      "D39",
      "D40",
      "D41",
      "D42",
      "D43",
      "D44~",
      "D45~",
      "D46~",
      "D47",
      "D48",
      "D49",
      "D50/MISO",
      "D51/MOSI",
      "D52/SCK",
      "D53/SS",
      "A0",
      "A1",
      "A2",
      "A3",
      "A4",
      "A5",
      "A6",
      "A7",
      "A8",
      "A9",
      "A10",
      "A11",
      "A12",
      "A13",
      "A14",
      "A15",
      "5V",
      "3V3",
      "GND",
      "GND",
      "VIN",
      "RST",
      "AREF",
      "IOREF",
    ],
    pinsLTypes: [
      "uart",
      "uart",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "pwm",
      "uart",
      "uart",
      "uart",
      "uart",
      "uart",
      "uart",
      "i2c",
      "i2c",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
    ],
    pinsRTypes: [
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "pwm",
      "pwm",
      "pwm",
      "digital",
      "digital",
      "digital",
      "spi",
      "spi",
      "spi",
      "spi",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "power",
      "power",
      "gnd",
      "gnd",
      "power",
      "other",
      "other",
      "other",
    ],
    procura: "atmega2560 microcontrolador",
  },
  {
    id: "esp32",
    name: "ESP32 DevKit",
    cat: "ESP",
    color: "#880000",
    pinsL: [
      "3V3",
      "GND",
      "D15",
      "D2",
      "D4",
      "D16/RX2",
      "D17/TX2",
      "D5/SS",
      "D18/SCK",
      "D19/MISO",
      "D21/SDA",
      "D3/RX0",
      "D1/TX0",
      "D22/SCL",
      "D23/MOSI",
    ],
    pinsR: [
      "VIN",
      "GND",
      "D13",
      "D12",
      "D14",
      "D27",
      "D26",
      "D25",
      "D33",
      "D32",
      "D35",
      "D34",
      "VN",
      "VP",
      "EN",
    ],
    pinsLTypes: [
      "power",
      "gnd",
      "digital",
      "digital",
      "digital",
      "uart",
      "uart",
      "digital",
      "spi",
      "spi",
      "i2c",
      "uart",
      "uart",
      "i2c",
      "spi",
    ],
    pinsRTypes: [
      "power",
      "gnd",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "other",
    ],
    procura: "wifi bluetooth microcontrolador",
  },
  {
    id: "esp8266",
    name: "ESP8266 NodeMCU",
    cat: "ESP",
    color: "#aa4400",
    pinsL: [
      "3V3",
      "GND",
      "D0",
      "D1/SCL",
      "D2/SDA",
      "D3",
      "D4",
      "D5/SCK",
      "D6/MISO",
      "D7/MOSI",
      "D8/SS",
      "RX",
      "TX",
    ],
    pinsR: ["VIN", "GND", "RST", "EN", "A0", "SD3", "SD2", "SD1", "CMD", "SD0", "CLK", "3V3", "GND"],
    pinsLTypes: [
      "power",
      "gnd",
      "digital",
      "i2c",
      "i2c",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "uart",
      "uart",
    ],
    pinsRTypes: [
      "power",
      "gnd",
      "other",
      "other",
      "analog",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "power",
      "gnd",
    ],
    procura: "wifi microcontrolador",
  },
  {
    id: "stm32",
    name: "STM32 Blue Pill",
    cat: "STM32",
    color: "#1a237e",
    pinsL: [
      "3V3",
      "GND",
      "PA0",
      "PA1",
      "PA2",
      "PA3",
      "PA4",
      "PA5",
      "PA6",
      "PA7",
      "PB0",
      "PB1",
      "PB10",
      "PB11",
    ],
    pinsR: [
      "5V",
      "GND",
      "PA8",
      "PA9/TX",
      "PA10/RX",
      "PA11",
      "PA12",
      "PA15",
      "PB3",
      "PB4",
      "PB5",
      "PB6/SCL",
      "PB7/SDA",
      "PB8",
    ],
    pinsLTypes: [
      "power",
      "gnd",
      "analog",
      "analog",
      "analog",
      "analog",
      "analog",
      "spi",
      "spi",
      "spi",
      "analog",
      "analog",
      "i2c",
      "i2c",
    ],
    pinsRTypes: [
      "power",
      "gnd",
      "digital",
      "uart",
      "uart",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "digital",
      "i2c",
      "i2c",
      "digital",
    ],
    procura: "arm microcontrolador",
  },
  {
    id: "attiny85",
    name: "ATtiny85",
    cat: "AVR",
    color: "#333",
    pinsL: ["PB5/RST", "PB3/A3", "PB4/A2", "GND"],
    pinsR: ["VCC", "PB2/SCL", "PB1/PWM", "PB0/SDA"],
    pinsLTypes: ["other", "analog", "analog", "gnd"],
    pinsRTypes: ["power", "i2c", "pwm", "i2c"],
    procura: "microcontrolador",
  },
  {
    id: "rpi_pico",
    name: "Raspberry Pi Pico",
    cat: "RPi",
    color: "#c51a4a",
    pinsL: [
      "GP0",
      "GP1",
      "GND",
      "GP2",
      "GP3",
      "GP4",
      "GP5",
      "GND",
      "GP6",
      "GP7",
      "GP8",
      "GP9",
      "GND",
      "GP10",
      "GP11",
      "GP12",
      "GP13",
      "GND",
      "GP14",
      "GP15",
    ],
    pinsR: [
      "VBUS",
      "VSYS",
      "GND",
      "3V3_EN",
      "3V3",
      "ADC_VREF",
      "GP28/A2",
      "GND",
      "GP27/A1",
      "GP26/A0",
      "RUN",
      "GP22",
      "GND",
      "GP21",
      "GP20",
      "GP19",
      "GP18",
      "GND",
      "GP17",
      "GP16",
    ],
    pinsLTypes: Array.from(
      {
        length: 20,
      },
      (_, i) => ([2, 7, 12, 17].includes(i) ? "gnd" : "digital"),
    ),
    pinsRTypes: [
      "power",
      "power",
      "gnd",
      "other",
      "power",
      "other",
      "analog",
      "gnd",
      "analog",
      "analog",
      "other",
      "digital",
      "gnd",
      "digital",
      "digital",
      "digital",
      "digital",
      "gnd",
      "digital",
      "digital",
    ],
    procura: "rp2040 microcontrolador",
  },
  {
    id: "plc_gen",
    name: "PLC Genérico",
    cat: "PLC",
    color: "#546e7a",
    pinsL: ["I0.0", "I0.1", "I0.2", "I0.3", "I0.4", "I0.5", "I0.6", "I0.7", "COM"],
    pinsR: ["Q0.0", "Q0.1", "Q0.2", "Q0.3", "Q0.4", "Q0.5", "COM", "24V", "0V"],
    pinsLTypes: Array.from(
      {
        length: 9,
      },
      () => "digital",
    ),
    pinsRTypes: [
      ...Array.from(
        {
          length: 6,
        },
        () => "digital",
      ),
      "other",
      "power",
      "gnd",
    ],
    procura: "autómato programável",
  },
  {
    id: "fpga_gen",
    name: "FPGA Genérica",
    cat: "FPGA",
    color: "#4a148c",
    pinsL: ["IO0", "IO1", "IO2", "IO3", "IO4", "IO5", "IO6", "IO7", "CLK", "RST", "GND", "VCC"],
    pinsR: [
      "IO8",
      "IO9",
      "IO10",
      "IO11",
      "IO12",
      "IO13",
      "IO14",
      "IO15",
      "JTAG_TDI",
      "JTAG_TDO",
      "JTAG_TMS",
      "JTAG_TCK",
    ],
    pinsLTypes: [
      ...Array.from(
        {
          length: 8,
        },
        () => "digital",
      ),
      "other",
      "other",
      "gnd",
      "power",
    ],
    pinsRTypes: [
      ...Array.from(
        {
          length: 8,
        },
        () => "digital",
      ),
      ...Array.from(
        {
          length: 4,
        },
        () => "other",
      ),
    ],
    procura: "lógica programável vhdl",
  },
];

// ─── Biblioteca de componentes ───
const COMP_LIBRARY = [
  // Componentes simples: os pinos não têm tipo de sinal, para a verificação não os tomar por entradas ou saídas.
  // Os de dois terminais têm um pino de cada lado, para ficarem em série no desenho
  {
    id: "led",
    name: "LED",
    cat: "Componentes",
    color: "#c62828",
    pinsL: ["A"],
    pinsR: ["K"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "díodo emissor de luz ânodo cátodo",
  },
  {
    id: "res_220",
    name: "Resistência 220 Ω",
    cat: "Componentes",
    color: "#8d6e63",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "resistor 220 ohm 220R",
  },
  {
    id: "res_1k",
    name: "Resistência 1 kΩ",
    cat: "Componentes",
    color: "#8d6e63",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "resistor 1k 1000 ohm",
  },
  {
    id: "res_4k7",
    name: "Resistência 4,7 kΩ",
    cat: "Componentes",
    color: "#8d6e63",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "resistor 4k7 4.7k ohm pull-up",
  },
  {
    id: "res_10k",
    name: "Resistência 10 kΩ",
    cat: "Componentes",
    color: "#8d6e63",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "resistor 10k ohm pull-down",
  },
  {
    id: "cond_100n",
    name: "Condensador 100 nF",
    cat: "Componentes",
    color: "#546e7a",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "capacitor cerâmico 104",
  },
  {
    id: "cond_10u",
    name: "Condensador eletrolítico 10 µF",
    cat: "Componentes",
    color: "#546e7a",
    pinsL: ["+"],
    pinsR: ["−"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "capacitor 10uF polaridade",
  },
  {
    id: "diodo",
    name: "Díodo 1N4148",
    cat: "Componentes",
    color: "#37474f",
    pinsL: ["A"],
    pinsR: ["K"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "diode 1N4007 roda livre ânodo cátodo",
  },
  {
    id: "npn",
    name: "Transístor NPN BC337",
    cat: "Componentes",
    color: "#263238",
    pinsL: ["C", "B", "E"],
    pinsLTypes: ["other", "other", "other"],
    procura: "transistor PN2222 2N2222 S8050 coletor base emissor",
  },
  {
    id: "dht22",
    name: "DHT22",
    cat: "Sensores",
    color: "#4caf50",
    pinsL: ["VCC", "DATA", "NC", "GND"],
    pinsLTypes: ["power", "digital", "other", "gnd"],
    procura: "temperatura humidade",
  },
  {
    id: "hcsr04",
    name: "HC-SR04",
    cat: "Sensores",
    color: "#2196f3",
    pinsL: ["VCC", "TRIG", "ECHO", "GND"],
    pinsLTypes: ["power", "digital", "digital", "gnd"],
    procura: "distância ultrassons",
  },
  {
    id: "bme280",
    name: "BME280 I2C",
    cat: "Sensores",
    color: "#9c27b0",
    pinsL: ["VCC", "GND", "SCL", "SDA"],
    pinsLTypes: ["power", "gnd", "i2c", "i2c"],
    procura: "temperatura humidade pressão",
  },
  {
    id: "mpu6050",
    name: "MPU-6050",
    cat: "Sensores",
    color: "#ff5722",
    pinsL: ["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"],
    pinsLTypes: ["power", "gnd", "i2c", "i2c", "i2c", "i2c", "digital", "digital"],
    procura: "acelerómetro giroscópio inclinação",
  },
  {
    id: "max30102",
    name: "MAX30102",
    cat: "Sensores",
    color: "#e91e63",
    pinsL: ["VIN", "GND", "SCL", "SDA", "INT"],
    pinsLTypes: ["power", "gnd", "i2c", "i2c", "digital"],
    procura: "pulso batimento oxímetro",
  },
  {
    id: "pn532",
    name: "PN532 NFC",
    cat: "Sensores",
    color: "#795548",
    pinsL: ["VCC", "GND", "SCL/RX", "SDA/TX", "IRQ", "RST"],
    pinsLTypes: ["power", "gnd", "i2c", "i2c", "digital", "digital"],
    procura: "leitor cartão tag rfid",
  },
  {
    id: "rc522",
    name: "RC522 RFID",
    cat: "Sensores",
    color: "#0277bd",
    pinsL: ["SDA/SS", "SCK", "MOSI", "MISO", "IRQ", "GND", "RST", "3.3V"],
    pinsLTypes: ["spi", "spi", "spi", "spi", "digital", "gnd", "digital", "power"],
    procura: "leitor cartão tag mfrc522",
  },
  {
    id: "hcsr501",
    name: "HC-SR501 PIR",
    cat: "Sensores",
    color: "#00796b",
    pinsL: ["VCC", "OUT", "GND"],
    pinsLTypes: ["power", "digital", "gnd"],
    procura: "sensor movimento presença",
  },
  {
    id: "ds18b20",
    name: "DS18B20",
    cat: "Sensores",
    color: "#3949ab",
    pinsL: ["GND", "DQ", "VDD"],
    pinsLTypes: ["gnd", "digital", "power"],
    procura: "sensor temperatura onewire 1-wire",
  },
  {
    id: "solo_cap",
    name: "Sensor de solo capacitivo",
    cat: "Sensores",
    color: "#6d4c41",
    pinsL: ["GND", "VCC", "AOUT"],
    pinsLTypes: ["gnd", "power", "analog"],
    procura: "humidade terra rega",
  },
  {
    id: "keypad44",
    name: "Teclado 4×4",
    cat: "Interface",
    color: "#607d8b",
    pinsL: ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"],
    pinsLTypes: Array.from(
      {
        length: 8,
      },
      () => "digital",
    ),
    procura: "teclas matriz",
  },
  {
    id: "keypad_i2c",
    name: "Teclado I2C (PCF8574)",
    cat: "Interface",
    color: "#455a64",
    pinsL: ["VCC", "GND", "SCL", "SDA"],
    pinsLTypes: ["power", "gnd", "i2c", "i2c"],
    procura: "teclas matriz",
  },
  {
    id: "oled_128x64",
    name: "OLED 128×64 I2C",
    cat: "Displays",
    color: "#212121",
    pinsL: ["GND", "VCC", "SCL", "SDA"],
    pinsLTypes: ["gnd", "power", "i2c", "i2c"],
    procura: "ecrã visor ssd1306",
  },
  {
    id: "oled_sh1106",
    name: 'OLED 1,3" SH1106 I2C',
    cat: "Displays",
    color: "#263238",
    pinsL: ["GND", "VCC", "SCL", "SDA"],
    pinsLTypes: ["gnd", "power", "i2c", "i2c"],
    procura: "ecrã 128x64",
  },
  {
    id: "lcd1602",
    name: "LCD 16×2 I2C",
    cat: "Displays",
    color: "#1b5e20",
    pinsL: ["GND", "VCC", "SDA", "SCL"],
    pinsLTypes: ["gnd", "power", "i2c", "i2c"],
    procura: "ecrã visor",
  },
  {
    id: "relay_1ch",
    name: "Módulo Relé 1CH",
    cat: "Atuadores",
    color: "#1565c0",
    pinsL: ["VCC", "GND", "IN", "NO", "COM", "NC"],
    pinsLTypes: ["power", "gnd", "digital", "other", "other", "other"],
    procura: "carga 230V comutação",
  },
  {
    id: "relay_2ch",
    name: "Módulo Relé 2CH",
    cat: "Atuadores",
    color: "#1565c0",
    pinsL: ["GND", "IN1", "IN2", "VCC"],
    pinsR: ["NO1", "COM1", "NC1", "NO2", "COM2", "NC2"],
    pinsLTypes: ["gnd", "digital", "digital", "power"],
    pinsRTypes: ["other", "other", "other", "other", "other", "other"],
    procura: "2 canais carga 230V comutação",
  },
  {
    id: "relay_4ch",
    name: "Módulo Relé 4CH",
    cat: "Atuadores",
    color: "#1565c0",
    pinsL: ["GND", "IN1", "IN2", "IN3", "IN4", "VCC"],
    pinsR: ["NO1", "COM1", "NC1", "NO2", "COM2", "NC2", "NO3", "COM3", "NC3", "NO4", "COM4", "NC4"],
    pinsLTypes: ["gnd", "digital", "digital", "digital", "digital", "power"],
    pinsRTypes: Array.from({ length: 12 }, () => "other"),
    procura: "4 canais carga 230V comutação",
  },
  {
    id: "servo",
    name: "Servo Motor",
    cat: "Atuadores",
    color: "#ff6f00",
    pinsL: ["GND", "VCC", "SIGNAL"],
    pinsLTypes: ["gnd", "power", "pwm"],
    procura: "posição ângulo",
  },
  {
    id: "motor_dc",
    name: "Motor DC (via driver)",
    cat: "Atuadores",
    color: "#4e342e",
    pinsL: ["IN1", "IN2", "ENA", "VCC", "GND", "OUT1", "OUT2"],
    pinsLTypes: ["digital", "digital", "pwm", "power", "gnd", "other", "other"],
    procura: "corrente contínua",
  },
  {
    id: "stepper_a4988",
    name: "A4988 Stepper Driver",
    cat: "Atuadores",
    color: "#880e4f",
    pinsL: ["VMOT", "GND", "2B", "2A", "1A", "1B", "VDD", "GND"],
    pinsR: ["EN", "MS1", "MS2", "MS3", "RST", "SLP", "STEP", "DIR"],
    pinsLTypes: ["power", "gnd", "other", "other", "other", "other", "power", "gnd"],
    pinsRTypes: ["digital", "digital", "digital", "digital", "digital", "digital", "digital", "digital"],
    procura: "motor de passo",
  },
  {
    id: "l298n",
    name: "L298N Ponte H",
    cat: "Atuadores",
    color: "#c62828",
    pinsL: ["ENA", "IN1", "IN2", "IN3", "IN4", "ENB"],
    pinsR: ["OUT1", "OUT2", "OUT3", "OUT4", "12V", "GND", "5V"],
    pinsLTypes: ["pwm", "digital", "digital", "digital", "digital", "pwm"],
    pinsRTypes: ["other", "other", "other", "other", "power", "gnd", "power"],
    procura: "driver motor dc",
  },
  {
    id: "passo_28byj",
    name: "28BYJ-48 + ULN2003",
    cat: "Atuadores",
    color: "#00695c",
    pinsL: ["IN1", "IN2", "IN3", "IN4", "GND", "VCC"],
    pinsLTypes: ["digital", "digital", "digital", "digital", "gnd", "power"],
    procura: "motor de passo stepper driver",
  },
  {
    id: "buzzer",
    name: "Buzzer ativo",
    cat: "Atuadores",
    color: "#333",
    pinsL: ["SIG", "GND"],
    pinsLTypes: ["digital", "gnd"],
    procura: "som besouro",
  },
  {
    id: "buzzer_passivo",
    name: "Buzzer passivo",
    cat: "Atuadores",
    color: "#333333",
    pinsL: ["+", "−"],
    pinsLTypes: ["other", "other"],
    procura: "som besouro tone",
  },
  {
    id: "led_rgb",
    name: "LED RGB",
    cat: "Atuadores",
    color: "#e040fb",
    pinsL: ["R", "G", "B", "GND"],
    pinsLTypes: ["pwm", "pwm", "pwm", "gnd"],
    procura: "luz cor",
  },
  {
    id: "btn_pulldown",
    name: "Botão (pull-up interno)",
    cat: "Interface",
    color: "#78909c",
    pinsL: ["SIGNAL", "GND"],
    pinsLTypes: ["digital", "gnd"],
    procura: "interruptor pulsador pull-up input_pullup",
  },
  {
    id: "botao_painel",
    name: "Botão de painel",
    cat: "Interface",
    color: "#78909c",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "pulsador botoneira pressão push",
  },
  {
    id: "interruptor",
    name: "Interruptor",
    cat: "Interface",
    color: "#607d8b",
    pinsL: ["1"],
    pinsR: ["2"],
    pinsLTypes: ["other"],
    pinsRTypes: ["other"],
    procura: "switch ligar desligar",
  },
  {
    id: "pot_10k",
    name: "Potenciómetro 10K",
    cat: "Interface",
    color: "#5d4037",
    pinsL: ["VCC", "WIPER", "GND"],
    pinsLTypes: ["power", "analog", "gnd"],
    procura: "resistência variável",
  },
  {
    id: "sd_card",
    name: "Módulo SD Card",
    cat: "Armazenamento",
    color: "#37474f",
    pinsL: ["GND", "VCC", "MISO", "MOSI", "SCK", "CS"],
    pinsLTypes: ["gnd", "power", "spi", "spi", "spi", "spi"],
    procura: "cartão memória",
  },
  {
    id: "nrf24",
    name: "NRF24L01",
    cat: "Comunicação",
    color: "#006064",
    pinsL: ["GND", "VCC", "CE", "CSN", "SCK", "MOSI", "MISO", "IRQ"],
    pinsLTypes: ["gnd", "power", "digital", "digital", "spi", "spi", "spi", "digital"],
    procura: "rádio sem fios",
  },
  {
    id: "hc05",
    name: "HC-05 Bluetooth",
    cat: "Comunicação",
    color: "#01579b",
    pinsL: ["VCC", "GND", "TX", "RX", "STATE", "EN"],
    pinsLTypes: ["power", "gnd", "uart", "uart", "digital", "digital"],
    procura: "sem fios série",
  },
  {
    id: "power_supply",
    name: "Fonte de Alimentação",
    cat: "Alimentação",
    color: "#b71c1c",
    pinsL: ["V+", "GND"],
    pinsLTypes: ["power", "gnd"],
    procura: "bateria transformador",
  },
  {
    id: "reg_7805",
    name: "Regulador 7805",
    cat: "Alimentação",
    color: "#424242",
    pinsL: ["IN", "GND", "OUT"],
    pinsLTypes: ["power", "gnd", "power"],
    procura: "linear 5V",
  },
  {
    id: "lm2596",
    name: "LM2596 Step-down",
    cat: "Alimentação",
    color: "#2e7d32",
    pinsL: ["IN+", "IN-"],
    pinsR: ["OUT+", "OUT-"],
    pinsLTypes: ["power", "gnd"],
    pinsRTypes: ["power", "gnd"],
    procura: "conversor regulador buck dc-dc",
  },
  {
    id: "tp4056",
    name: "TP4056 Carregador Li-ion",
    cat: "Alimentação",
    color: "#283593",
    pinsL: ["IN+", "IN-"],
    pinsR: ["B+", "B-", "OUT+", "OUT-"],
    pinsLTypes: ["power", "gnd"],
    pinsRTypes: ["power", "gnd", "power", "gnd"],
    procura: "bateria pilha 18650 usb",
  },
  {
    id: "mt3608",
    name: "Conversor MT3608",
    cat: "Alimentação",
    color: "#2e7d32",
    pinsL: ["IN+", "IN-"],
    pinsR: ["OUT+", "OUT-"],
    pinsLTypes: ["power", "gnd"],
    pinsRTypes: ["power", "gnd"],
    procura: "step-up elevador boost",
  },
  {
    id: "suporte_18650",
    name: "Suporte de bateria 18650",
    cat: "Alimentação",
    color: "#455a64",
    pinsL: ["+", "−"],
    pinsLTypes: ["power", "gnd"],
    procura: "pilha lítio li-ion célula",
  },
  {
    id: "rtc_ds3231",
    name: "RTC DS3231",
    cat: "Auxiliares",
    color: "#5e35b1",
    pinsL: ["32K", "SQW", "SCL", "SDA", "VCC", "GND"],
    pinsLTypes: ["digital", "digital", "i2c", "i2c", "power", "gnd"],
    procura: "relógio data hora",
  },
  {
    id: "nivel_logico",
    name: "Conversor de nível 4CH",
    cat: "Auxiliares",
    color: "#8e24aa",
    pinsL: ["LV1", "LV2", "LV", "GND", "LV3", "LV4"],
    pinsR: ["HV1", "HV2", "HV", "GND", "HV3", "HV4"],
    pinsLTypes: ["digital", "digital", "power", "gnd", "digital", "digital"],
    pinsRTypes: ["digital", "digital", "power", "gnd", "digital", "digital"],
    procura: "lógico 3V3 5V level shifter",
  },
  {
    id: "bloco_2",
    name: "Bloco de terminais (2 polos)",
    cat: "Auxiliares",
    color: "#1b5e20",
    pinsL: ["1", "2"],
    pinsR: ["1", "2"],
    pinsLTypes: ["other", "other"],
    pinsRTypes: ["other", "other"],
    procura: "borne régua ligador",
  },
  {
    id: "bloco_3",
    name: "Bloco de terminais (3 polos)",
    cat: "Auxiliares",
    color: "#1b5e20",
    pinsL: ["1", "2", "3"],
    pinsR: ["1", "2", "3"],
    pinsLTypes: ["other", "other", "other"],
    pinsRTypes: ["other", "other", "other"],
    procura: "borne régua ligador",
  },
];

// ─── Tabela AWG (capacidade a 30 °C, cobre, cablagem em chassis) ───
const AWG_TABLE = [
  {
    awg: 30,
    mm2: 0.051,
    diam_mm: 0.255,
    amps: 0.86,
    ohm_per_m: 0.339,
  },
  {
    awg: 28,
    mm2: 0.081,
    diam_mm: 0.321,
    amps: 1.4,
    ohm_per_m: 0.213,
  },
  {
    awg: 26,
    mm2: 0.129,
    diam_mm: 0.405,
    amps: 2.2,
    ohm_per_m: 0.134,
  },
  {
    awg: 24,
    mm2: 0.205,
    diam_mm: 0.511,
    amps: 3.5,
    ohm_per_m: 0.0842,
  },
  {
    awg: 22,
    mm2: 0.326,
    diam_mm: 0.644,
    amps: 7.0,
    ohm_per_m: 0.053,
  },
  {
    awg: 20,
    mm2: 0.518,
    diam_mm: 0.812,
    amps: 11,
    ohm_per_m: 0.0333,
  },
  {
    awg: 18,
    mm2: 0.823,
    diam_mm: 1.024,
    amps: 16,
    ohm_per_m: 0.021,
  },
  {
    awg: 16,
    mm2: 1.31,
    diam_mm: 1.291,
    amps: 22,
    ohm_per_m: 0.0132,
  },
  {
    awg: 14,
    mm2: 2.08,
    diam_mm: 1.628,
    amps: 32,
    ohm_per_m: 0.00829,
  },
  {
    awg: 12,
    mm2: 3.31,
    diam_mm: 2.053,
    amps: 41,
    ohm_per_m: 0.00521,
  },
];
const REAL_WIRE_COLORS = [
  {
    id: "red",
    label: "Vermelho",
    hex: "#e74c3c",
  },
  {
    id: "black",
    label: "Preto",
    hex: "#1a1a1a",
  },
  {
    id: "blue",
    label: "Azul",
    hex: "#2980b9",
  },
  {
    id: "yellow",
    label: "Amarelo",
    hex: "#f1c40f",
  },
  {
    id: "green",
    label: "Verde",
    hex: "#27ae60",
  },
  {
    id: "white",
    label: "Branco",
    hex: "#ecf0f1",
  },
  {
    id: "orange",
    label: "Laranja",
    hex: "#e67e22",
  },
  {
    id: "brown",
    label: "Castanho",
    hex: "#795548",
  },
  {
    id: "purple",
    label: "Roxo",
    hex: "#8e44ad",
  },
  {
    id: "grey",
    label: "Cinzento",
    hex: "#95a5a6",
  },
];

// ─── Etiquetas automáticas dos cabos, pelo nome e pelo tipo dos pinos ───
const TAG_PRESETS = [
  {
    match: ["power", "power"],
    prefix: "PWR",
  },
  {
    match: ["gnd", "gnd"],
    prefix: "GND",
  },
  {
    match: ["i2c", "i2c"],
    prefix: "I2C",
  },
  {
    match: ["spi", "spi"],
    prefix: "SPI",
  },
  {
    match: ["uart", "uart"],
    prefix: "UART",
  },
  {
    match: ["pwm"],
    prefix: "PWM",
  },
  {
    match: ["analog"],
    prefix: "ADC",
  },
  {
    match: ["digital"],
    prefix: "DIG",
  },
];
// Categorias das placas com microcontrolador: numa ligação série, o nome do cabo é o do lado da placa
const MCU_CATS = [...new Set(MCU_LIBRARY.map((m) => m.cat))];
// Linhas de alimentação com nome de tensão (5V, 3V3, 12V…) ou de origem (VIN, VBUS…)
const RAIL_NAMES = /^(\d+V\d*|VIN|VBUS|VSYS|VBAT|VMOT)$/;
// Preferência entre nomes de alimentação: a tensão, depois a origem e só no fim os genéricos (VCC, VDD, V+),
// para duas linhas diferentes não ficarem com o mesmo nome
const supplyRank = (f) =>
  /^\d/.test(f) ? 0 : RAIL_NAMES.test(f) ? 1 : f === "VCC" ? 2 : f === "VDD" ? 3 : 4;
const bestSupply = (nomes) => nomes.filter(Boolean).sort((a, b) => supplyRank(a) - supplyRank(b))[0] || null;
// Sinais de barramento que se reconhecem pelo nome do pino, e o tipo de pino a que pertencem
const BUS_SIGNALS = [
  [/^SDA\d*$/, "SDA", "i2c"],
  [/^SCL\d*$/, "SCL", "i2c"],
  [/^TXD?\d*$/, "TX", "uart"],
  [/^RXD?\d*$/, "RX", "uart"],
  [/^(MOSI|COPI|SDI)$/, "MOSI", "spi"],
  [/^(MISO|CIPO|SDO)$/, "MISO", "spi"],
  [/^(SCK|SCLK)$/, "SCK", "spi"],
  [/^(CS|CSN|SS|NSS)$/, "CS", "spi"],
];
// O que o nome de um pino indica:
//   supply   — massa ou alimentação: «GND», «5V», «3.3V» → 3V3, «VIN», «VCC», «VDD», «V+»
//   signals  — sinais de barramento: «SDA» → SDA, «D1/TX» → TX, «SCL/RX» → SCL e RX
//   portAlt  — o sinal é a função alternativa de uma porta («A4/SDA», «D1/TX», «PA9/TX»)
//   base     — nome curto para a etiqueta: «A4/SDA» → A4, «D3~» → D3
function pinInfo(pinName) {
  const tokens = String(pinName || "")
    .toUpperCase()
    .replace(/(\d)[.,](\d)\s*V/g, "$1V$2")
    .split(/[^A-Z0-9+]+/)
    .map((t) => t.replace(/^\++(?=\d)/, ""))
    .filter(Boolean);
  // Massa e alimentação: só quando o nome não tem mais nada («3V3_EN» é um pino de controlo)
  const alim = tokens.map((t) =>
    /^(GND|AGND|DGND|PGND|VSS|0V)$/.test(t)
      ? "GND"
      : RAIL_NAMES.test(t) || /^(VCC|VDD|V\+)$/.test(t)
        ? t
        : null,
  );
  let supply = null;
  if (alim.length && alim.every(Boolean)) supply = alim.includes("GND") ? "GND" : bestSupply(alim);
  const signals = [];
  if (!supply)
    tokens.forEach((t) => {
      const sinal = BUS_SIGNALS.find(([re]) => re.test(t));
      if (sinal && !signals.includes(sinal[1])) signals.push(sinal[1]);
    });
  const portAlt = tokens.length > 1 && /^(D|A|GP|GPIO|IO|P[A-Z]?)\d+$/.test(tokens[0]);
  const base = String(pinName || "")
    .split("/")[0]
    .replace(/[^a-zA-Z0-9]/g, "");
  return { supply, signals, portAlt, base };
}
// Componentes simples (resistência, LED, botão…): pinos sem tipo de sinal, só com o número ou a letra do terminal
const ehSimples = (n) => {
  const pinos = [...(n.pinsL || []), ...(n.pinsR || [])];
  return (
    pinos.length > 0 &&
    [...(n.pinsLTypes || []), ...(n.pinsRTypes || [])].every((t) => t === "other") &&
    pinos.every((p) => /^(\d+|[ABCEK]|\+|-|−)$/.test(p))
  );
};
function generateTag(srcNode, srcSide, srcIdx, dstNode, dstSide, dstIdx) {
  const srcPin = ((srcSide === "L" ? srcNode.pinsL : srcNode.pinsR) || [])[srcIdx] || "";
  const dstPin = ((dstSide === "L" ? dstNode.pinsL : dstNode.pinsR) || [])[dstIdx] || "";
  const srcType = ((srcSide === "L" ? srcNode.pinsLTypes : srcNode.pinsRTypes) || [])[srcIdx] || "digital";
  const dstType = ((dstSide === "L" ? dstNode.pinsLTypes : dstNode.pinsRTypes) || [])[dstIdx] || "digital";
  // Num pino com mais de um sinal («SDA/SS» do RC522, que é SPI), vale primeiro o do barramento do próprio pino
  const doTipo = (info, tipo) => ({
    ...info,
    signals: [...info.signals].sort(
      (a, b) =>
        (BUS_SIGNALS.find((x) => x[1] === b)[2] === tipo) - (BUS_SIGNALS.find((x) => x[1] === a)[2] === tipo),
    ),
  });
  const s = doTipo(pinInfo(srcPin), srcType);
  const d = doTipo(pinInfo(dstPin), dstType);
  // Massa: basta um dos pinos ser de massa
  if (srcType === "gnd" || dstType === "gnd" || s.supply === "GND" || d.supply === "GND") return "GND";
  // Qual dos dois é a placa: o que vem de uma categoria de placas ou, na falta disso, o que tem mais pinos
  // (em caso de empate, o do 1.º pino). O resultado não depende da ordem dos cliques.
  const peso = (n) => (MCU_CATS.includes(n.cat) ? 1000 : 0) + (n.pinsL || []).length + (n.pinsR || []).length;
  const placaNoDestino = peso(dstNode) > peso(srcNode);
  const [placa, comp] = placaNoDestino ? [d, s] : [s, d];
  const [tipoPlaca, tipoComp] = placaNoDestino ? [dstType, srcType] : [srcType, dstType];
  if (srcType === "power" || dstType === "power" || (s.supply && d.supply)) {
    // Alimentação: o melhor nome dos dois pinos (ver supplyRank); entre nomes do mesmo género, primeiro os
    // dos pinos de alimentação e, desses, o do lado da placa, que é de onde vem a alimentação
    const linha = bestSupply([
      tipoPlaca === "power" ? placa.supply : null,
      tipoComp === "power" ? comp.supply : null,
      placa.supply,
      comp.supply,
    ]);
    if (linha) return linha;
  } else {
    // Série: TX de um lado e RX do outro — fica o nome do lado da placa
    if (s.signals.includes("TX") && d.signals.includes("RX")) return placaNoDestino ? "RX" : "TX";
    if (s.signals.includes("RX") && d.signals.includes("TX")) return placaNoDestino ? "TX" : "RX";
    // O mesmo sinal nos dois pinos (SDA com SDA, SCK com SCK…)
    const comum = (placaNoDestino ? s : d).signals.find((f) => (placaNoDestino ? d : s).signals.includes(f));
    if (comum) return comum;
    // Sinais diferentes nos dois pinos: fica o do componente
    if (s.signals.length && d.signals.length) return comp.signals[0];
    // Só um dos pinos tem nome de barramento. Uma porta da placa com função alternativa («A4/SDA», «D1/TX»)
    // usada como entrada ou saída simples não dá o nome ao cabo: só conta se o outro pino for desse barramento
    const [comSinal, tipoDoOutro, outro] = s.signals.length ? [s, dstType, dstNode] : [d, srcType, srcNode];
    if (comSinal.signals.length) {
      const sinal = comSinal.signals[0];
      const barramento = BUS_SIGNALS.find((b) => b[1] === sinal)[2];
      // um LED, uma resistência ou um bloco de terminais no D13 não fazem do cabo o relógio do SPI
      const simples = barramento === "spi" && ehSimples(outro);
      if (!comSinal.portAlt || tipoDoOutro === barramento || (tipoDoOutro === "other" && !simples))
        return sinal;
    }
  }
  // Sinal simples: prefixo pelo tipo do pino do componente e nome do pino da placa («DIG_D2», «PWM_D9»,
  // «ADC_A0»). Assim, dois sensores iguais ligados a pinos diferentes ficam com cabos de nomes diferentes
  // Entre um componente simples e outro pino sem tipo, o nome vem da letra do terminal («SIG_A») e não do número
  if (srcType === "other" && dstType === "other" && (ehSimples(srcNode) || ehSimples(dstNode))) {
    const [letra] = [s.base, d.base]
      .filter(Boolean)
      .sort((a, b) => /\d/.test(a) - /\d/.test(b) || a.localeCompare(b));
    return letra ? "SIG_" + letra : "SIG";
  }
  const pinName = placa.base || comp.base;
  // Um botão, um LED ou uma resistência num D32 ou D33 do ESP32 são sinais digitais, mesmo que o pino também meça tensões
  if (
    tipoPlaca === "analog" &&
    tipoComp === "other" &&
    /^D(?!3[4-9])\d+$/.test(pinName) &&
    ehSimples(placaNoDestino ? srcNode : dstNode)
  )
    return "DIG_" + pinName;
  const preset =
    TAG_PRESETS.find((tp) => tp.match.includes(tipoComp)) ||
    TAG_PRESETS.find((tp) => tp.match.includes(tipoPlaca));
  if (preset) return preset.prefix + "_" + pinName;
  return "SIG_" + pinName.substring(0, 8);
}

// ─── Cor automática de um cabo, pelo nome ───
// Massa, alimentação e barramentos têm a cor da legenda (WIRE_COLORS). Os outros sinais vão rodando pelas quatro
// cores «SIG», começando pela menos usada no esquema, para dois cabos vizinhos não ficarem iguais
const CORES_SINAL = ["sig1", "sig2", "sig3", "sig4"];
const corDe = (id) => WIRE_COLORS.find((c) => c.id === id).color;
// Cores que mudaram na v2.1: o GND era azul, a cor dos pinos digitais, e o MISO confundia-se com o GND a preto. Ao abrir
// um projeto antigo, os cabos de GND e de MISO que tinham essas cores passam às novas
const CORES_ANTIGAS = { "#3498db": "GND", "#34495e": "MISO" };
// O nome do cabo diz que é de alimentação, de massa ou de um barramento? Esses têm a cor da legenda
function temCorPropria(nomeCabo) {
  const info = pinInfo(nomeCabo);
  return !!info.supply || info.signals.length > 0 || /^PWR(_|$)/i.test(String(nomeCabo || ""));
}
function corAutomatica(nomeCabo, fios) {
  const info = pinInfo(nomeCabo);
  if (info.supply) return corDe(info.supply === "GND" ? "gnd" : "vcc");
  if (/^PWR(_|$)/i.test(String(nomeCabo || ""))) return corDe("vcc");
  if (info.signals.length) return corDe(info.signals[0].toLowerCase());
  const usos = CORES_SINAL.map((id) => fios.filter((w) => w.color === corDe(id)).length);
  return corDe(CORES_SINAL[usos.indexOf(Math.min(...usos))]);
}

// Cor do cabo físico, quando não se escolhe: preto na massa, vermelho na alimentação e, no resto, a mais parecida
// com a cor do desenho
function corRealAutomatica(cor) {
  const daPaleta = WIRE_COLORS.find((c) => c.color === cor);
  if (daPaleta) return daPaleta.real;
  const d = (a, b) => a.reduce((soma, v, i) => soma + (v - b[i]) * (v - b[i]), 0);
  return [...REAL_WIRE_COLORS].sort((a, b) => d(rgb(a.hex), rgb(cor)) - d(rgb(b.hex), rgb(cor)))[0].id;
}

// ─── Validação elétrica de um cabo ───
const num = (v, casas) => (casas === undefined ? String(v) : v.toFixed(casas)).replace(".", ",");
function validateWire(wire, awgEntry) {
  const warnings = [];
  if (!awgEntry || !(wire.currentMA > 0)) return warnings;
  const currentA = wire.currentMA / 1000;
  // Capacidade de corrente (não depende de a tensão estar preenchida)
  if (currentA > awgEntry.amps) {
    warnings.push({
      severity: "red",
      msg: `Corrente de ${num(wire.currentMA)} mA acima da capacidade do AWG ${awgEntry.awg} (${Math.round(awgEntry.amps * 1000)} mA). Usar um cabo mais grosso.`,
    });
  } else if (currentA > awgEntry.amps * 0.8) {
    warnings.push({
      severity: "yellow",
      msg: `Corrente de ${num(wire.currentMA)} mA a ${Math.round((currentA / awgEntry.amps) * 100)} % da capacidade do AWG ${awgEntry.awg}: margem reduzida.`,
    });
  }
  // Queda de tensão (ida e volta)
  if (wire.lengthCm > 0 && wire.voltageV > 0) {
    const lengthM = wire.lengthCm / 100;
    const vDrop = currentA * awgEntry.ohm_per_m * lengthM * 2;
    const vDropPct = (vDrop / wire.voltageV) * 100;
    if (vDropPct > 10) {
      warnings.push({
        severity: "red",
        msg: `Queda de tensão de ${num(vDrop, 2)} V (${num(vDropPct, 1)} %): o circuito pode não funcionar. Encurtar o cabo ou usar um AWG menor (cabo mais grosso).`,
      });
    } else if (vDropPct > 5) {
      warnings.push({
        severity: "yellow",
        msg: `Queda de tensão de ${num(vDrop, 2)} V (${num(vDropPct, 1)} %): aceitável, mas convém monitorizar.`,
      });
    }
  }
  return warnings;
}

// ─── Recomendações por componente ───
// Nomes dos componentes: procuram-se palavras inteiras, em minúsculas e sem acentos («relé» não é
// «relógio»). Os algarismos não contam como letras, para «Relé1» e «LED2» também serem reconhecidos
const semAcentos = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const palavra = (lista, soInicio) => new RegExp("(^|[^a-z])(" + lista + ")" + (soInicio ? "" : "([^a-z]|$)"));
const NOMES = {
  sensor: palavra("bme|dht|mpu|max301|aht|bmp", true),
  solo: palavra("capacitivo|solo|soil"),
  indutiva: palavra(
    "rele|reles|relay|relays|solenoide|solenoides|solenoid|solenoids|eletrovalvula|electrovalvula|bobina|bobinas|contactor|contator",
  ),
  servo: palavra("servo", true),
  passo: palavra("stepper|nema|a4988|drv8825|l298|l293|28byj|uln2003", true),
  led: palavra("led|leds"),
  mcu: palavra("arduino|esp|nodemcu|stm|pico|mega|nano|uno|attiny"),
};
function getRecommendations(nodes, wires, ledsVistos = new Set()) {
  const recs = [];
  const diretos = semBlocos(nodes, wires); // sem os blocos de terminais pelo meio
  const byId = new Map(nodes.map((n) => [n.id, n]));
  // as pontas dos cabos e o ponto elétrico a que cada uma pertence
  const chave = (p) => `${p.node}|${p.side}|${p.idx}`;
  const pontos = conjuntos();
  const pontas = diretos.flatMap((w) => {
    const a = { node: w.srcNode, side: w.srcSide, idx: w.srcIdx },
      b = { node: w.dstNode, side: w.dstSide, idx: w.dstIdx };
    pontos.junta(chave(a), chave(b));
    return [a, b];
  });
  const ponto = (p) => pontos.raiz(chave(p));
  const pinType = (n, side, idx) =>
    (n && ((side === "L" ? n.pinsLTypes : n.pinsRTypes) || [])[idx]) || "other";
  const pinosDoLado = (n, side) => n && (side === "L" ? n.pinsL : n.pinsR);
  const nomeDoPino = (p) => (pinosDoLado(byId.get(p.node), p.side) || [])[p.idx] || "";
  const noMesmoPonto = (p) => pontas.filter((q) => ponto(q) === ponto(p));
  // há uma resistência entre este pino e um pino de alimentação?
  const comPullUp = (n, pino) =>
    pontas
      .filter((p) => p.node === n.id && pino.test(nomeDoPino(p)))
      .some((p) =>
        noMesmoPonto(p)
          .filter((q) => modeloDe(byId.get(q.node)) === "res")
          .some((q) =>
            pontas.some(
              (x) =>
                x.node === q.node &&
                ponto(x) !== ponto(q) &&
                noMesmoPonto(x).some((y) => pinType(byId.get(y.node), y.side, y.idx) === "power"),
            ),
          ),
      );

  // Percorre cada componente
  nodes.forEach((n) => {
    // numa peça simples, o nome não conta: «Botão do motor» não é um motor
    const peca = pecaSimples(n);
    const name = peca ? (peca === "led" ? "led" : "") : semAcentos(n.name);
    const allPinTypes = [...(n.pinsLTypes || []), ...(n.pinsRTypes || [])];
    // Fios ligados a este componente, com o tipo do pino a que chegam aqui e o do pino da outra ponta
    const connected = wires
      .filter((w) => w.srcNode === n.id || w.dstNode === n.id)
      .map((w) => {
        const aqui = w.srcNode === n.id;
        const tSrc = pinType(byId.get(w.srcNode), w.srcSide, w.srcIdx);
        const tDst = pinType(byId.get(w.dstNode), w.dstSide, w.dstIdx);
        return {
          w,
          label: String(w.label || "").toUpperCase(),
          type: aqui ? tSrc : tDst,
          otherType: aqui ? tDst : tSrc,
        };
      });
    const hasI2C = allPinTypes.includes("i2c");
    const hasSPI = allPinTypes.includes("spi");
    const hasPower = allPinTypes.includes("power");
    // Cabo de I2C: pelo nome (SDA, SCL) ou por ligar dois pinos de I2C (um «A4/SDA» usado como entrada não conta)
    const isI2CWire = (c) =>
      c.label.includes("SDA") || c.label.includes("SCL") || (c.type === "i2c" && c.otherType === "i2c");
    const isServo = NOMES.servo.test(name);
    const isMotor = !isServo && name.includes("motor");

    // I2C: resistências de pull-up
    if (hasI2C && connected.some(isI2CWire)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "info",
        msg: "Barramento I2C: verificar as resistências de pull-up de 4,7 kΩ no SDA e no SCL (se o módulo não as tiver).",
      });
    }

    // Sensores que pedem desacoplamento
    if (NOMES.sensor.test(name) || NOMES.solo.test(name)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "info",
        msg: "Recomenda-se um condensador de 100 nF entre VCC e GND, junto ao sensor, para filtrar o ruído.",
      });
    }

    // Sensor capacitivo do solo
    if (NOMES.solo.test(name)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "yellow",
        msg: "Cabo curto (menos de 30 cm), de preferência par entrançado, e afastado de fontes de ruído.",
      });
    }

    // Módulos com uma exigência própria de ligação
    if (/ds18b20/.test(name) && !comPullUp(n, /^(DQ|DATA)$/i)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "yellow",
        msg: "Resistência de pull-up de 4,7 kΩ entre DQ e VDD (uma por barramento).",
      });
    }
    const ligadoA = connected.filter((c) => c.type === "power").map((c) => c.w);
    if (/rc522/.test(name) && !ligadoA.length) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "yellow",
        msg: "Alimentar só a 3,3 V; com 5 V o módulo pode ficar danificado.",
      });
    }
    if (/lm2596|mt3608/.test(name)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "yellow",
        msg: "Acertar a tensão de saída com o multímetro antes de ligar a carga.",
      });
    }

    // Tem alimentação própria? Vê-se o que está no mesmo ponto que os pinos de alimentação: uma fonte (que pode
    // alimentar também a placa, pelo VIN) ou, pelo menos, nenhuma placa. Num driver com duas alimentações conta a dos motores, e não a da lógica (VDD, 5V)
    const deAlimentacao = pontas.filter((p) => p.node === n.id && pinType(n, p.side, p.idx) === "power");
    const dosMotores =
      allPinTypes.filter((t) => t === "power").length > 1
        ? deAlimentacao.filter((p) => !/^(VDD|5V)$/i.test(nomeDoPino(p)))
        : deAlimentacao;
    const meus = new Set(dosMotores.map(ponto));
    const alimentam = pontas.filter((p) => p.node !== n.id && meus.has(ponto(p)));
    const eFonte = (p) => {
      const q = byId.get(p.node);
      return (
        pinType(q, p.side, p.idx) === "power" &&
        !/^IN/i.test(nomeDoPino(p)) &&
        (q.cat === "Alimentação" || SEM_TENSAO_CERTA.test(semAcentos(q.name)))
      );
    };
    const comFonte =
      alimentam.some(eFonte) || (alimentam.length > 0 && !alimentam.some((p) => ehPlaca(byId.get(p.node))));

    // Cargas indutivas: relé, solenoide, bobina e motor (o servo tem aviso próprio)
    if (NOMES.indutiva.test(name) || isMotor) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "yellow",
        msg:
          "Carga indutiva: díodo de roda livre (1N4007) em antiparalelo com a bobina, se o módulo não o tiver." +
          (comFonte ? "" : " Alimentação separada recomendada."),
      });
    }

    // Servo
    if (isServo && comFonte)
      recs.push({
        node: n.name,
        id: n.id,
        severity: "info",
        msg: "Condensador de 100 µF junto ao servo, entre a alimentação e o GND.",
      });
    else if (isServo) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "yellow",
        msg: "Alimentação separada recomendada (não usar o pino 5V da placa), com um condensador de 100 µF.",
      });
    }

    // Motor DC, motor de passo e os seus drivers
    if (isMotor || NOMES.passo.test(name)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: comFonte ? "info" : "yellow",
        msg: comFonte
          ? "Condensador de 100 µF junto ao driver, entre a alimentação dos motores e o GND."
          : "Alimentação separada obrigatória, com o GND comum ao da placa, e um condensador de 100 µF junto ao driver.",
      });
    }

    // LED (não o OLED). Com a resistência posta, ou já com o aviso de que falta, o lembrete não é preciso
    if (NOMES.led.test(name) && !ledsVistos.has(n.id)) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "info",
        msg: "Confirmar a resistência em série (220 Ω a 1 kΩ com 5 V; 100 Ω a 470 Ω com 3,3 V).",
      });
    }

    // Cabos compridos, conforme o pino a que o cabo chega
    connected.forEach((c) => {
      const len = c.w.lengthCm;
      if (len > 100 && isI2CWire(c)) {
        recs.push({
          node: n.name,
          id: n.id,
          severity: "red",
          msg: `I2C com um cabo de ${num(len)} cm: o limite prático é cerca de 100 cm. Considerar um extensor I2C, um buffer (PCA9600) ou RS-485.`,
        });
      }
      if (len > 50 && c.type === "analog") {
        recs.push({
          node: n.name,
          id: n.id,
          severity: "yellow",
          msg: "Sinal analógico com mais de 50 cm de cabo: usar cabo blindado ou par entrançado para reduzir o ruído.",
        });
      }
      if (hasSPI && len > 20 && (c.label.includes("MOSI") || c.label.includes("SCK"))) {
        recs.push({
          node: n.name,
          id: n.id,
          severity: "yellow",
          msg: `SPI com um cabo de ${num(len)} cm: manter os cabos SPI curtos (menos de 20 cm) ou reduzir a frequência do relógio.`,
        });
      }
    });

    // Placas com microcontrolador: desacoplamento da alimentação
    if (NOMES.mcu.test(name) && hasPower) {
      recs.push({
        node: n.name,
        id: n.id,
        severity: "info",
        msg: "Condensador de 100 nF entre VCC e GND junto a cada integrado ou módulo, e de 100 µF na entrada da alimentação.",
      });
    }
  });

  // Sem repetições
  const seen = new Set();
  return recs.filter((r) => {
    const key = r.node + r.msg;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
// ─── Verificação das ligações ───
// As regras olham para os pinos que os cabos juntam, e não para o nome do cabo. Pinos ligados entre si, mesmo através de
// outros, formam um nó: «5V → DATA» e «DATA → GND» juntos são um curto-circuito.
// Vermelho: curto-circuito ou tensão que danifica. Amarelo: não funciona, ou só funciona com uma condição
const BUS_DE = {
  SDA: "i2c",
  SCL: "i2c",
  TX: "uart",
  RX: "uart",
  MOSI: "spi",
  MISO: "spi",
  SCK: "spi",
  CS: "spi",
};
const NOME_DO_BUS = { i2c: "I2C", uart: "série", spi: "SPI" };
// Conjuntos de pontos ligados: junta() une dois, raiz() diz a que conjunto um pertence
function conjuntos() {
  const pai = new Map();
  const raiz = (x) => {
    let r = x;
    while (pai.has(r) && pai.get(r) !== r) r = pai.get(r);
    pai.set(x, r);
    return r;
  };
  return { raiz, junta: (x, y) => pai.set(raiz(x), raiz(y)) };
}
// ─── Blocos de terminais: os dois lados de cada polo são o mesmo ponto ───
// Reconhecem-se pelo nome ou, se o mudarem, por terem números dos dois lados e a categoria «Auxiliares»
function eBloco(n) {
  const l = n.pinsL || [],
    r = n.pinsR || [];
  if (!l.length || !r.length) return false;
  if (/bloco de terminais|borne|regua de terminais/.test(semAcentos(n.name))) return true;
  return n.cat === "Auxiliares" && l.every((p) => /^\d+$/.test(p) && r.includes(p));
}
// Os cabos como se os blocos de terminais não existissem: cada par de pinos que um polo junta passa a um cabo direto,
// com o id do cabo que chega ao primeiro deles (é esse que o aviso destaca)
function semBlocos(nodes, wires) {
  const blocos = new Map(nodes.filter(eBloco).map((n) => [n.id, n]));
  if (!blocos.size) return wires;
  const polo = (p) => {
    const n = blocos.get(p.node);
    return n ? `${p.node}|${((p.side === "L" ? n.pinsL : n.pinsR) || [])[p.idx]}` : null;
  };
  const polos = conjuntos(),
    chegadas = [], // cabos entre o pino de um componente e um polo
    diretos = [];
  wires.forEach((w) => {
    const src = { node: w.srcNode, side: w.srcSide, idx: w.srcIdx },
      dst = { node: w.dstNode, side: w.dstSide, idx: w.dstIdx };
    const a = polo(src),
      b = polo(dst);
    if (a && b) polos.junta(a, b);
    else if (a) chegadas.push({ polo: a, ponta: dst, w });
    else if (b) chegadas.push({ polo: b, ponta: src, w });
    else diretos.push(w);
  });
  const porPolo = new Map();
  chegadas.forEach((c) => {
    const r = polos.raiz(c.polo);
    if (!porPolo.has(r)) porPolo.set(r, []);
    porPolo.get(r).push(c);
  });
  porPolo.forEach((lista) =>
    lista.forEach((x, i) =>
      lista.slice(i + 1).forEach((y) => {
        const a = x.ponta,
          b = y.ponta;
        if (a.node === b.node && a.side === b.side && a.idx === b.idx) return;
        diretos.push({
          id: x.w.id,
          srcNode: a.node,
          srcSide: a.side,
          srcIdx: a.idx,
          dstNode: b.node,
          dstSide: b.side,
          dstIdx: b.idx,
        });
      }),
    ),
  );
  return diretos;
}
// Peças simples da biblioteca: reconhecem-se pela cor e pelos terminais, que não mudam quando se muda o nome. Assim,
// «Verde» continua a ser um LED, e «Díodo do relé» não passa por relé
const MODELO_DA_PECA = {
  led: "led",
  res_220: "res",
  res_1k: "res",
  res_4k7: "res",
  res_10k: "res",
  cond_100n: "cond",
  cond_10u: "eletrolitico",
  diodo: "diodo",
  botao_painel: "botao",
  interruptor: "botao",
  buzzer_passivo: "buzzer",
};
const marcaDaPeca = (n) =>
  [...[...(n.pinsL || []), ...(n.pinsR || [])].sort(), String(n.color || "").toLowerCase()].join("|");
const PECAS_SIMPLES = new Map(
  COMP_LIBRARY.filter((c) => MODELO_DA_PECA[c.id]).map((c) => [marcaDaPeca(c), MODELO_DA_PECA[c.id]]),
);
// o novo nome só manda quando diz claramente que a peça passou a ser outra
const OUTRA_PECA =
  /(fita|barra|matriz|modulo|painel)( de)? leds?|ws28|neopixel|fusivel|lampada|bobina|solenoide|bateria|pilha|ventoinha|altifalante|sirene|bomba|^motor|^rele/;
function pecaSimples(n) {
  const nome = semAcentos(n.name);
  const daBiblioteca = OUTRA_PECA.test(nome) ? "" : PECAS_SIMPLES.get(marcaDaPeca(n));
  const eDiodo = /diodo|zener|schottky|^1n\d/.test(nome) && !/(^|[^a-z])led/.test(nome);
  if (daBiblioteca) return daBiblioteca === "led" && eDiodo ? "diodo" : daBiblioteca;
  // as que o utilizador criou, pelo nome e pelos terminais
  const pinos = [...(n.pinsL || []), ...(n.pinsR || [])].map((p) => p.toUpperCase());
  if (pinos.length === 3 && ["C", "B", "E"].every((p) => pinos.includes(p))) return "transistor";
  if (pinos.length !== 2) return "";
  if (/resist|^r\d+($|[^a-z])/.test(nome)) return "res";
  if (eDiodo) return "diodo";
  // uma fita ou uma matriz de LED já traz as resistências
  if (
    /(^|[^a-z])leds?([^a-z]|$)/.test(nome) &&
    !/fita|matriz|barra|painel|modulo|rgb|ws28|neopixel/.test(nome)
  )
    return "led";
  if (/botao|interruptor|switch|pulsador|botoneira/.test(nome)) return "botao";
  if (pinos.includes("+") && /eletrolit|electrolit|tantalo/.test(nome)) return "eletrolitico";
  if (pinos.includes("+") && /buzzer/.test(nome)) return "buzzer";
  return "";
}
const ehPlaca = (n) => MCU_CATS.includes(n.cat) || (!pecaSimples(n) && NOMES.mcu.test(semAcentos(n.name)));
// Tensão dos sinais de uma placa: 3.3, 5 ou null (não se sabe, ou os pinos aceitam as duas)
function logicaDaPlaca(n) {
  const nome = semAcentos(n.name);
  if (/esp|nodemcu|pico|raspberry|rp2040|nano 33|due|zero|mkr/.test(nome)) return 3.3;
  return /arduino|uno|nano|mega/.test(nome) ? 5 : null;
}
// Componentes que se reconhecem também pelos pinos, para valer quando alguém lhes muda o nome
function modeloDe(n) {
  const nome = semAcentos(n.name),
    pinos = [...(n.pinsL || []), ...(n.pinsR || [])].map((p) => p.toUpperCase());
  const peca = pecaSimples(n);
  if (peca) return peca;
  const tem = (...ps) => ps.every((p) => pinos.includes(p));
  if (/rc522/.test(nome) || tem("SDA/SS", "3.3V")) return "rc522";
  if (/nrf24/.test(nome) || tem("CE", "CSN")) return "nrf24";
  if (/sr04/.test(nome) || tem("TRIG", "ECHO")) return "sr04";
  if (/l298/.test(nome)) return "l298";
  if (/dht/.test(nome)) return "dht";
  if (/7805/.test(nome)) return "7805";
  if (tem("WIPER")) return "pot";
  return "";
}
// Fonte que se pode regular, ou bateria: a tensão que dá não se sabe
const SEM_TENSAO_CERTA = /fonte|power supply|bateria|pilha|lm2596|mt3608|step-?(down|up)|tp4056/;
function verificaLigacoes(nodes, wires) {
  // um objeto por pino com cabo, com o que interessa às regras
  const porId = new Map(nodes.map((n) => [n.id, n]));
  const fichas = new Map();
  const fichaDe = (n) => {
    if (!fichas.has(n.id)) fichas.set(n.id, { n, placa: ehPlaca(n), logica: null, modelo: modeloDe(n) });
    const f = fichas.get(n.id);
    if (f.placa) f.logica = logicaDaPlaca(n);
    return f;
  };
  const pinos = new Map();
  const pinoDe = (id, lado, i) => {
    const chave = `${id}|${lado}|${i}`;
    if (!pinos.has(chave)) {
      const n = porId.get(id);
      const f = fichaDe(n);
      const nome = ((lado === "L" ? n.pinsL : n.pinsR) || [])[i] || "";
      const tipo = ((lado === "L" ? n.pinsLTypes : n.pinsRTypes) || [])[i] || "other";
      const info = pinInfo(nome);
      const gnd = tipo === "gnd" || info.supply === "GND";
      const alim = !gnd && (tipo === "power" || (!!info.supply && tipo === "other"));
      // tensão escrita no nome («5V», «3.3V»); no L298N, «12V» é só o nome do pino, que aceita de 5 a 35 V
      const m = alim && /^(\d+)V(\d*)$/.exec(info.supply || "");
      let volts = m ? parseFloat(`${m[1]}.${m[2] || 0}`) : null;
      if (f.modelo === "l298" && volts === 12) volts = null;
      if (alim && (info.supply === "VBUS" || (f.modelo === "7805" && /^OUT/i.test(nome)))) volts = 5;
      pinos.set(chave, {
        chave,
        f,
        n,
        nome,
        tipo,
        gnd,
        alim,
        volts,
        partes: nome.toUpperCase().split(/[^A-Z0-9]+/),
        sinais: info.signals,
        so33: alim && (f.modelo === "rc522" || f.modelo === "nrf24"),
        incerta:
          alim && f.modelo !== "7805" && SEM_TENSAO_CERTA.test(semAcentos(n.name)) && !/^IN/i.test(nome),
      });
    }
    return pinos.get(chave);
  };
  const cabos = semBlocos(nodes, wires)
    .filter((w) => porId.has(w.srcNode) && porId.has(w.dstNode))
    .map((w) => ({
      w,
      a: pinoDe(w.srcNode, w.srcSide, w.srcIdx),
      b: pinoDe(w.dstNode, w.dstSide, w.dstIdx),
    }));
  const rede = conjuntos(),
    massa = conjuntos(); // na massa, os vários GND do mesmo componente contam como um
  cabos.forEach(({ a, b }) => {
    rede.junta(a.chave, b.chave);
    massa.junta(a.chave, b.chave);
  });
  pinos.forEach((p) => p.gnd && massa.junta(p.chave, `gnd|${p.n.id}`));
  const nos = new Map();
  pinos.forEach((p) => {
    const r = rede.raiz(p.chave);
    if (!nos.has(r)) nos.set(r, { pinos: [], cabos: [], curto: false });
    nos.get(r).pinos.push(p);
  });
  cabos.forEach((c) => nos.get(rede.raiz(c.a.chave)).cabos.push(c));
  const noDe = (p) => nos.get(rede.raiz(p.chave));

  const avisos = [];
  const noCabo = (c, severity, msg) =>
    avisos.push({
      severity,
      titulo: `${c.a.n.name}, ${c.a.nome} → ${c.b.n.name}, ${c.b.nome}`,
      msg,
      fio: c.w.id,
    });
  const noComponente = (n, severity, msg) => avisos.push({ severity, titulo: n.name, msg, no: n.id });
  const V = (v) => `${num(v)} V`;

  // ── Curto-circuitos e tensões, nó a nó ──
  nos.forEach((no) => {
    const alims = no.pinos.filter((p) => p.alim);
    if (alims.length && no.pinos.some((p) => p.gnd)) {
      no.curto = true;
      const diretos = no.cabos.filter(({ a, b }) => (a.alim && b.gnd) || (a.gnd && b.alim));
      const culpados = diretos.length ? diretos : no.cabos.filter(({ a, b }) => a.gnd !== b.gnd).slice(0, 1);
      culpados.forEach((c) =>
        noCabo(
          c,
          "red",
          diretos.length
            ? "Curto-circuito: a alimentação está ligada ao GND. Apague este cabo antes de ligar a montagem."
            : "Curto-circuito: por este cabo e pelos que se ligam a ele, a alimentação chega ao GND.",
        ),
      );
      return;
    }
    // a tensão do nó: a que está escrita nos pinos; o VIN de uma placa ESP ligada por USB dá cerca de 5 V
    const escritas = alims.filter((p) => p.volts !== null && !p.so33);
    no.volts = escritas.length
      ? Math.max(...escritas.map((p) => p.volts))
      : !alims.some((p) => p.incerta) && alims.some((p) => p.f.logica === 3.3 && /^VIN$/i.test(p.nome))
        ? 5
        : null;
    const incerta = alims.find((p) => p.incerta);
    const caboDe = (p, quer) => no.cabos.find(({ a, b }) => (a === p && quer(b)) || (b === p && quer(a)));
    alims
      .filter((p) => p.so33)
      .forEach((p) => {
        const c = caboDe(p, () => true);
        if (no.volts > 3.6)
          noCabo(
            c,
            "red",
            `Este módulo só aceita 3,3 V e está ligado a ${V(no.volts)}: fica danificado. Use o 3V3 da placa.`,
          );
        else if (incerta && no.volts === null)
          noCabo(
            c,
            "yellow",
            "Este módulo só aceita 3,3 V: confirme com o multímetro a tensão da fonte antes de ligar.",
          );
      });
    const minima = escritas.length ? Math.min(...escritas.map((p) => p.volts)) : 0;
    if (escritas.length && no.volts - minima > 0.5) {
      const baixos = escritas.filter((p) => p.volts === minima);
      const c =
        no.cabos.find(
          ({ a, b }) => a.volts !== null && b.volts !== null && a.volts !== b.volts && !a.so33 && !b.so33,
        ) || caboDe(baixos[0], () => true);
      noCabo(
        c,
        "red",
        `Um pino de ${V(minima)} está ligado a ${V(no.volts)}: pode danificar a placa ou o módulo.`,
      );
    } else if (incerta && escritas.length) {
      const c = caboDe(incerta, (q) => q.volts !== null) || caboDe(incerta, () => true);
      noCabo(
        c,
        "yellow",
        `Só serve se a fonte der ${V(minima)} certos: confirme com o multímetro.` +
          (no.pinos.some((p) => p.f.placa && [...p.n.pinsL, ...p.n.pinsR].some((x) => /^VIN$/i.test(x)))
            ? " Para outra tensão, use o VIN da placa."
            : ""),
      );
    }
    const l298 = alims.find((p) => p.f.modelo === "l298" && p.volts === 5);
    if (l298 && escritas.some((p) => p.n !== l298.n))
      noCabo(
        caboDe(l298, () => true),
        "yellow",
        "Com a ponte (jumper) posta, o pino 5V do L298N é uma saída: não o ligue a outra fonte de 5 V. Só recebe 5 V com a ponte tirada.",
      );
  });

  // ── Cabo a cabo ──
  // o componente recebe o sinal da placa neste pino? (ou, como o DHT22, precisa que a placa lhe peça os dados)
  const RECEBE =
    /^(IN\d*|TRIG|EN[AB]?|CE|CSN?|SS|NSS|SCK|SCLK|MOSI|SDI|DIN|CLK|RST|STEP|DIR|MS\d|SLP|RXD?|SCL|SDA|DATA|DQ|STB)$/;
  const recebe = (p) =>
    p.tipo === "pwm" ||
    (p.tipo === "digital" &&
      (/^VCC$/i.test(p.nome) || (/^SIG$/i.test(p.nome) && /buzzer/i.test(p.n.name)))) ||
    p.partes.some((t) => RECEBE.test(t));
  // peças que só um pino capaz de comandar alimenta, diretamente ou através de uma resistência
  const eSaida = (x) =>
    x.f.modelo === "led" || x.f.modelo === "buzzer" || (x.f.modelo === "transistor" && x.nome === "B");
  const alemDaResistencia = (q) =>
    q.f.modelo !== "res"
      ? []
      : [...pinos.values()]
          .filter((x) => x.n === q.n && x !== q)
          .flatMap((x) => (noDe(x).pinos.some((y) => y.alim || y.gnd) ? [] : noDe(x).pinos));
  const voltsDoComponente = (f) => {
    let v = null;
    pinos.forEach((p) => {
      if (p.n === f.n && p.alim && !noDe(p).curto && noDe(p).volts) v = Math.max(v || 0, noDe(p).volts);
    });
    return v;
  };
  cabos.forEach((c) => {
    const { a, b } = c;
    if (noDe(a).curto) return;
    // barramentos: SDA com SDA, MOSI com MOSI, mas TX com RX. No RC522, «SDA» é o CS do SPI
    const doBus = (p, bus) =>
      bus === "i2c" && p.tipo === "spi" ? [] : p.sinais.filter((s) => BUS_DE[s] === bus);
    const trocado = ["i2c", "uart", "spi"].find((bus) => {
      const [x, y] = [doBus(a, bus), doBus(b, bus)];
      if (!x.length || !y.length) return false;
      return bus === "uart" ? x.join() === y.join() && x.length === 1 : !x.some((s) => y.includes(s));
    });
    if (trocado)
      noCabo(
        c,
        "yellow",
        trocado === "uart"
          ? "Série trocada: o TX de um lado liga ao RX do outro."
          : `${NOME_DO_BUS[trocado]} trocado: cada pino liga ao do mesmo nome (${trocado === "i2c" ? "SDA com SDA, SCL com SCL" : "MOSI com MOSI, MISO com MISO"}).`,
      );
    // daqui para baixo: um pino de uma placa (p) e o que está do outro lado (q)
    [
      [a, b],
      [b, a],
    ].forEach(([p, q]) => {
      if (!p.f.placa || p.alim || p.gnd || q.gnd) return;
      const placa = p.f,
        nomeDaPlaca = semAcentos(p.n.name);
      if (q.alim) {
        if (placa.logica === 3.3 && noDe(q).volts > 3.6)
          noCabo(c, "red", `Os pinos desta placa só aceitam 3,3 V: ${V(noDe(q).volts)} danificam-na.`);
        return;
      }
      if (q.f.placa) {
        if (placa.logica === 3.3 && q.f.logica === 5)
          noCabo(
            c,
            "yellow",
            "Uma placa de 5 V ligada a uma de 3,3 V: use um conversor de nível ou um divisor de tensão.",
          );
        return;
      }
      // tensão do sinal que o componente devolve à placa
      if (placa.logica === 3.3 && voltsDoComponente(q.f) > 3.6) {
        const sai = (q.f.modelo === "sr04" && /^ECHO$/i.test(q.nome)) || q.f.modelo === "pot";
        if (sai)
          noCabo(
            c,
            "red",
            q.f.modelo === "pot"
              ? "O sinal chega a 5 V e a placa só aceita 3,3 V: alimente o potenciómetro pelo 3V3."
              : "O ECHO dá 5 V e a placa só aceita 3,3 V: ponha um divisor de tensão (1 kΩ e 2 kΩ) ou um conversor de nível.",
          );
        else if (q.f.modelo === "dht" || (q.tipo === "i2c" && doBus(q, "i2c").length))
          noComponente(
            q.n,
            "yellow",
            "Alimentado a 5 V e ligado a uma placa de 3,3 V: as resistências de pull-up podem levar os sinais a 5 V. Use o 3V3, se o módulo o aceitar, ou um conversor de nível.",
          );
      }
      // pinos que a placa usa para si, ou que só leem
      if (/esp32/.test(nomeDaPlaca) && p.partes.some((t) => /^(D|IO|GPIO)?(34|35|36|39)$|^V[NP]$/.test(t))) {
        if (recebe(q) || eSaida(q) || alemDaResistencia(q).some(eSaida))
          noCabo(
            c,
            "yellow",
            "Este pino do ESP32 é só de entrada (34, 35, VP e VN): não comanda nada. Use outro pino.",
          );
        else if (
          (/^(SIGNAL|SW|KEY|BTN)$/i.test(q.nome) || q.f.modelo === "botao") &&
          !noDe(p).pinos.some((x) => x.f.modelo === "res")
        )
          noCabo(
            c,
            "yellow",
            "Este pino do ESP32 não tem pull-up interno: junte uma resistência de 10 kΩ ou use outro pino.",
          );
      }
      if (/esp|nodemcu/.test(nomeDaPlaca) && /^(CMD|CLK|SD[0-3])$/i.test(p.nome))
        noCabo(
          c,
          "yellow",
          "Pino ligado à memória flash da placa: usá-lo impede o programa de arrancar. Use outro pino.",
        );
      if (/esp32/.test(nomeDaPlaca) && /^(D|IO|GPIO)?12$/i.test(p.nome))
        noCabo(
          c,
          "info",
          "O pino 12 do ESP32 tem de estar a 0 V no arranque: se o componente o puser a 3,3 V, a placa não arranca.",
        );
      // saída analógica num pino que não mede tensões
      const mede =
        p.tipo === "analog" ||
        p.partes.some((t) => /^A\d+$/.test(t)) ||
        (/stm32/.test(nomeDaPlaca) && /^P(A[0-7]|B[01])\b/i.test(p.nome)) ||
        (/attiny/.test(nomeDaPlaca) && /^PB[2-5]\b/i.test(p.nome));
      if (q.tipo === "analog" && !mede && !/^(PLC|FPGA)$/.test(p.n.cat))
        noCabo(
          c,
          "yellow",
          /esp32/.test(nomeDaPlaca) && /^(D|IO|GPIO)?(0|2|4|12|13|14|15|25|26|27)$/i.test(p.nome)
            ? "Este pino só lê tensões com o Wi-Fi desligado (ADC2). Com Wi-Fi, use os pinos 32 a 35, VP ou VN."
            : "Saída analógica num pino que só lê 0 ou 1: ligue-a a um pino analógico da placa.",
        );
      // nas placas Arduino, o I2C está em pinos fixos
      if (placa.logica === 5 && q.tipo === "i2c" && !doBus(q, "uart").length && !doBus(p, "i2c").length)
        doBus(q, "i2c").forEach((s) => {
          const certo = [...p.n.pinsL, ...p.n.pinsR].find((x) => pinInfo(x).signals.includes(s));
          if (certo)
            noCabo(
              c,
              "yellow",
              `Nesta placa, o ${s} está no pino ${certo}: noutro pino, o I2C não funciona.`,
            );
        });
    });
  });

  // ── Tensões altas (24 V): nos pinos de uma placa e nos módulos, que são quase todos de 3,3 V ou 5 V ──
  const TENSAO_ALTA = 20;
  const ePlc = (n) => n.cat === "PLC";
  const saidaDePlc = (p) => ePlc(p.n) && !p.alim && !p.gnd && /^Q\d/i.test(p.nome);
  const aguenta = (p) =>
    ePlc(p.n) ||
    !!pecaSimples(p.n) ||
    /24 ?v/i.test(p.n.name) ||
    p.f.modelo === "l298" ||
    (p.n.cat === "Alimentação" && !/tp4056/.test(semAcentos(p.n.name))) ||
    (p.alim
      ? p.f.modelo === "pot" || /^(VMOT|VM)$/i.test(p.nome) || /motor dc/.test(semAcentos(p.n.name))
      : p.tipo === "other" || /^(COM|NO|NC)\d*$/i.test(p.nome));
  const DA_BIBLIOTECA = new Set([...MCU_LIBRARY, ...COMP_LIBRARY].map(marcaDaPeca));
  nos.forEach((no) => {
    if (no.curto) return;
    const plc = no.pinos.some(saidaDePlc);
    const volts = Math.max(
      no.volts || 0,
      ...no.pinos
        .filter((p) => p.f.modelo === "pot" && !p.alim && !p.gnd)
        .map((p) => voltsDoComponente(p.f) || 0),
    );
    no.pinos.forEach((p) => {
      if (p.gnd || p.so33 || (p.alim && p.volts !== null) || saidaDePlc(p)) return;
      const pinoDaPlaca = p.f.placa && !p.alim && !ePlc(p.n);
      const demais = volts > (pinoDaPlaca ? 5.5 : TENSAO_ALTA);
      if (!(demais || (plc && !p.alim)) || (!pinoDaPlaca && aguenta(p))) return;
      const c = no.cabos.find(({ a, b }) => a === p || b === p);
      if (!c || avisos.some((x) => x.severity === "red" && x.fio === c.w.id)) return;
      const conhecido = p.f.placa || DA_BIBLIOTECA.has(marcaDaPeca(p.n));
      const quanto = demais ? V(volts) : "24 V";
      if (!conhecido)
        noCabo(
          c,
          "yellow",
          `Confirme na folha de características que este pino aceita ${quanto}: a maior parte dos módulos só aceita 3,3 V ou 5 V.`,
        );
      else if (!demais)
        noCabo(
          c,
          "red",
          "As saídas de um PLC dão, em geral, 24 V, e este pino não os aguenta: use um relé ou um optoacoplador.",
        );
      else
        noCabo(
          c,
          "red",
          p.alim
            ? `${p.f.placa ? "Esta placa" : "Este módulo"} não aguenta ${quanto}: baixe a tensão com um conversor, como o LM2596.`
            : `Este pino não aguenta ${quanto}: ${p.f.placa ? "a placa" : "o módulo"} fica danificad${p.f.placa ? "a" : "o"}.`,
        );
    });
  });

  // ── Componentes com sinais ligados e a alimentação por acabar ──
  const ligado = new Map();
  pinos.forEach((p) => {
    const l = ligado.get(p.n) || { gnd: false, alim: false, sinal: false };
    if (p.gnd) l.gnd = true;
    else if (p.alim) l.alim = true;
    else if (p.tipo !== "other") l.sinal = true;
    ligado.set(p.n, l);
  });
  const tem = (n, t) => [...(n.pinsLTypes || []), ...(n.pinsRTypes || [])].includes(t);
  ligado.forEach((l, n) => {
    if (!l.sinal || fichaDe(n).placa || n.cat === "Alimentação") return;
    if (tem(n, "gnd") && !l.gnd) noComponente(n, "yellow", "Falta ligar o GND.");
    if (tem(n, "power") && !l.alim) noComponente(n, "yellow", "Falta ligar a alimentação.");
  });
  cabos.forEach(({ a, b }) => {
    if (a.n === b.n || a.alim || a.gnd || b.alim || b.gnd || (!a.f.placa && !b.f.placa)) return;
    // x: o componente ou, entre duas placas, a que foi posta depois
    const trocar = a.f.placa === b.f.placa ? nodes.indexOf(a.n) < nodes.indexOf(b.n) : a.f.placa;
    const [x, y] = trocar ? [b, a] : [a, b];
    if (!tem(x.n, "gnd") || !tem(y.n, "gnd") || (!x.f.placa && !ligado.get(x.n).gnd)) return;
    if (massa.raiz(`gnd|${x.n.id}`) !== massa.raiz(`gnd|${y.n.id}`))
      noComponente(
        x.n,
        "yellow",
        `O GND não está ligado ao da placa (${y.n.name}): sem um GND comum, os sinais não se entendem.`,
      );
  });
  // ── Botões, interruptores e LED ──
  const terminais = new Map(); // os pinos com cabo de cada componente
  pinos.forEach((p) => {
    if (!terminais.has(p.n)) terminais.set(p.n, []);
    terminais.get(p.n).push(p);
  });
  // o que acontece quando um botão ou um interruptor fecha
  terminais.forEach((ps, n) => {
    if (fichaDe(n).modelo !== "botao" || ps.length !== 2) return;
    const [x, y] = ps.map(noDe);
    if (x === y || x.curto || y.curto) return;
    [
      [x, y],
      [y, x],
    ].forEach(([alto, outro]) => {
      if (!alto.pinos.some((p) => p.alim)) return;
      if (outro.pinos.some((p) => p.gnd && p.n !== n))
        noComponente(n, "red", "Curto-circuito ao fechar o contacto: liga a alimentação ao GND.");
      else if (alto.volts > 5.5 && outro.pinos.some((p) => p.f.placa && !ePlc(p.n) && !p.alim && !p.gnd))
        noComponente(
          n,
          "red",
          `Ao fechar o contacto, chegam ${V(alto.volts)} a um pino da placa, que não os aguenta.`,
        );
      else if (
        alto.volts > 3.6 &&
        outro.pinos.some((p) => p.f.placa && p.f.logica === 3.3 && !p.alim && !p.gnd)
      )
        noComponente(
          n,
          "red",
          `Ao fechar o contacto, chegam ${V(alto.volts)} a um pino de uma placa de 3,3 V: use o 3V3.`,
        );
    });
  });
  // Polaridade: a que é que um terminal chega, pelos cabos e através de resistências, contactos, transístores e outros
  // LED? Para no primeiro ponto que já tem uma tensão sua: alimentação, GND ou pino de uma placa
  const sinalDaPlaca = (p) => p.f.placa && !p.alim && !p.gnd && p.tipo !== "other";
  const CONDUZ = ["res", "botao", "led", "diodo", "transistor"];
  const alcance = (p) => {
    const r = { gnd: false, alim: false, sinal: false },
      visto = new Set(),
      fila = [noDe(p)];
    while (fila.length) {
      const no = fila.pop();
      if (visto.has(no)) continue;
      visto.add(no);
      const gnd = no.pinos.some((x) => x.gnd),
        alim = no.pinos.some((x) => x.alim),
        sinal = no.pinos.some(sinalDaPlaca);
      r.gnd = r.gnd || gnd;
      r.alim = r.alim || alim;
      r.sinal = r.sinal || sinal;
      if (gnd || alim || sinal) continue;
      no.pinos
        .filter(
          (x) =>
            x.n !== p.n && CONDUZ.includes(x.f.modelo) && !(x.f.modelo === "transistor" && x.nome === "B"),
        )
        .forEach((x) =>
          terminais
            .get(x.n)
            .filter((y) => y !== x && !(x.f.modelo === "transistor" && y.nome === "B"))
            .forEach((y) => fila.push(noDe(y))),
        );
    }
    return r;
  };
  terminais.forEach((ps, n) => {
    const modelo = fichaDe(n).modelo;
    if (!["led", "eletrolitico"].includes(modelo) || ps.length !== 2 || ps.some((p) => noDe(p).curto)) return;
    const mais = ps.find((p) => /^(a|\+|anodo)$/.test(semAcentos(p.nome))),
      menos = ps.find((p) => p !== mais);
    if (!mais || noDe(mais) === noDe(menos)) return;
    const m = alcance(mais),
      k = alcance(menos);
    if (k.gnd || m.alim) return;
    // o «+» no GND e o «−» na alimentação ou num sinal; no LED, também o ânodo num sinal e o cátodo na alimentação
    const trocado = (m.gnd && !m.sinal && (k.alim || k.sinal)) || (modelo === "led" && m.sinal && k.alim);
    if (!trocado) return;
    if (modelo === "led")
      noComponente(
        n,
        "yellow",
        "LED ao contrário: o ânodo (A) vai para o lado positivo e o cátodo (K) para o do GND. Assim não acende: troque os cabos do A e do K.",
      );
    else
      noComponente(
        n,
        "red",
        "Condensador eletrolítico ao contrário: o «+» está do lado do GND. Pode aquecer e rebentar: troque os dois cabos.",
      );
  });
  // LED sem resistência em série: há perigo quando, só por cabos, contactos ou transístores, um lado chega a uma fonte
  // (alimentação ou pino da placa) e o outro ao GND ou a um pino da placa. Uma resistência pelo meio não os junta
  const ledsVistos = new Set(); // os que já têm a resistência, ou o aviso de que falta
  terminais.forEach((ps, n) => {
    if (fichaDe(n).modelo !== "led") return;
    const emSerie = (no) =>
      no.pinos.some((x) => x.f.modelo === "res") && !no.pinos.some((x) => x.alim || x.gnd || sinalDaPlaca(x));
    if (ps.some((p) => emSerie(noDe(p)))) ledsVistos.add(n.id);
    if (ps.length !== 2 || ps.some((p) => noDe(p).curto)) return;
    const contactos = conjuntos();
    terminais.forEach((qs, m) => {
      const modelo = fichaDe(m).modelo;
      const par =
        modelo === "transistor"
          ? qs.filter((q) => q.nome !== "B")
          : modelo === "botao" || (modelo === "led" && m !== n)
            ? qs
            : [];
      if (par.length === 2) contactos.junta(noDe(par[0]), noDe(par[1]));
    });
    const lado = (p) => {
      const r = contactos.raiz(noDe(p));
      return {
        r,
        pinos: [...nos.values()].filter((no) => contactos.raiz(no) === r).flatMap((no) => no.pinos),
      };
    };
    const eAnodo = (p) => /^(a|\+|anodo)$/.test(semAcentos(p.nome));
    const eCatodo = (p) => /^(k|c|-|−|catodo)$/.test(semAcentos(p.nome));
    const [p0, p1] = ps;
    // sem nomes que digam qual é o ânodo, experimentam-se os dois sentidos
    const sentidos =
      eAnodo(p0) || eCatodo(p1)
        ? [[p0, p1]]
        : eAnodo(p1) || eCatodo(p0)
          ? [[p1, p0]]
          : [
              [p0, p1],
              [p1, p0],
            ];
    for (const [anodo, catodo] of sentidos) {
      const a = lado(anodo),
        k = lado(catodo);
      if (a.r === k.r) break; // os dois lados no mesmo ponto: não passa corrente
      if (!a.pinos.some((p) => p.alim || sinalDaPlaca(p)) || !k.pinos.some((p) => p.gnd || sinalDaPlaca(p)))
        continue;
      const direto = a.pinos.some((p) => p.alim) && k.pinos.some((p) => p.gnd);
      noComponente(
        n,
        direto ? "red" : "yellow",
        (direto
          ? "LED sem resistência em série, entre a alimentação e o GND: queima."
          : "LED sem resistência em série: pode queimar o LED e o pino.") +
          " Ponha uma resistência (220 Ω a 1 kΩ com 5 V; 100 Ω a 470 Ω com 3,3 V).",
      );
      ledsVistos.add(n.id);
      break;
    }
  });
  // cada componente uma só vez em cada aviso
  const vistos = new Set();
  const unicos = avisos.filter((x) => {
    const k = (x.fio || x.no) + x.msg;
    return !vistos.has(k) && vistos.add(k);
  });
  unicos.ledsVistos = ledsVistos;
  return unicos;
}
// Avisos iguais numa linha só: { severity, msg, titulos, alvos }. Dois componentes com o mesmo nome contam-se («2 × DHT22»)
function agrupaAvisos(avisos) {
  const grupos = new Map();
  avisos.forEach((a) => {
    const k = a.severity + a.msg;
    if (!grupos.has(k)) grupos.set(k, { severity: a.severity, msg: a.msg, quem: new Map(), alvos: [] });
    const g = grupos.get(k);
    g.quem.set(a.titulo, (g.quem.get(a.titulo) || 0) + 1);
    if (a.fio || a.no) g.alvos.push(a.fio ? { fio: a.fio } : { no: a.no });
  });
  return [...grupos.values()].map(({ quem, ...g }) => ({
    ...g,
    titulos: [...quem].map(([t, n]) => (n > 1 ? `${n} × ${t}` : t)),
  }));
}
// Avisos dos cabos e recomendações dos componentes, pela mesma ordem no painel e na folha impressa.
// severity: "red" (corrigir) | "yellow" (atenção) | "info" (recomendação); fio ou no: id do cabo ou do componente
function calculaAvisos(nodes, wires) {
  const nome = new Map(nodes.map((n) => [n.id, n.name]));
  const avisos = [];
  wires.forEach((w) => {
    const awgE = AWG_TABLE.find((a) => a.awg === (w.awg || 22));
    validateWire(w, awgE).forEach((v) =>
      avisos.push({
        severity: v.severity,
        titulo: `${w.label || "Cabo"} (${nome.get(w.srcNode) || "?"} → ${nome.get(w.dstNode) || "?"})`,
        msg: v.msg,
        fio: w.id,
      }),
    );
  });
  // se uma regra falhar, o esquema continua a poder desenhar-se e guardar-se
  let ledsVistos = new Set();
  try {
    const ligacoes = verificaLigacoes(nodes, wires);
    ledsVistos = ligacoes.ledsVistos;
    avisos.push(...ligacoes);
  } catch (e) {
    console.error("Esquemas de Ligação — erro ao verificar as ligações:", e);
  }
  getRecommendations(nodes, wires, ledsVistos).forEach((r) =>
    avisos.push({ severity: r.severity, titulo: r.node, msg: r.msg, no: r.id }),
  );
  const ordem = { red: 0, yellow: 1, info: 2 };
  return avisos.sort((a, b) => ordem[a.severity] - ordem[b.severity]);
}

// ═══════════════════════════════════════════════════════════════════
// ARMAZENAMENTO (localStorage do navegador)
// ═══════════════════════════════════════════════════════════════════
const store = {
  async get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  async set(k, v) {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch (e) {
      return false;
    }
  },
  async del(k) {
    try {
      localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  },
  async list(prefix) {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!prefix || k.startsWith(prefix)) keys.push(k);
      }
      return keys;
    } catch (e) {
      return [];
    }
  },
};
const CHAVE_AUTO = "schema:__autosave__"; // cópia automática do trabalho em curso
const CHAVE_ANTERIOR = "schema:__anterior__"; // o trabalho por guardar que foi trocado por outro projeto
const CHAVE_TELA = "schema_tela"; // tela clara ou escura
const INTERVALO_COPIA = 30000; // cópia automática de 30 em 30 segundos, como no Perfboard Designer
// Chave de um projeto: o nome exato. A v1.2 trocava acentos e espaços por «_», e nomes diferentes
// («Estufa nº1» e «Estufa nª1») ficavam com a mesma chave
function chaveProjeto(nome) {
  return /^__(autosave|anterior)__$/.test(nome) ? "schema:_" + nome : "schema:" + nome;
}
function chaveProjetoV12(nome) {
  return `schema:${nome.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}
// A cópia automática da v1.2 guardava o nome já com «(auto) » à frente
function semPrefixoAuto(nome) {
  let s = String(nome || "");
  while (/^\((auto|cópia anterior)\)\s*/.test(s)) s = s.replace(/^\((auto|cópia anterior)\)\s*/, "");
  return s;
}
// O esquema em texto, para saber se mudou desde a última gravação
const assinatura = (nodes, wires) => JSON.stringify({ nodes, wires });

// ═══════════════════════════════════════════════════════════════════
// AUXILIARES
// ═══════════════════════════════════════════════════════════════════
let _uid = 0;
const uid = () => `n${Date.now()}_${++_uid}`;
const VERSAO = "2.1"; // versão da ferramenta (a mesma que está no HTML)
const HISTORY_MAX = 40; // estados que o «Anular» guarda
const ZOOM_MIN = 0.15;
const ZOOM_MAX = 3;
const PINO_VAZIO = "—"; // espaço sem pino (placas da v1.2): não aceita ligações
// Texto seguro para a folha impressa, que é gerada como texto
function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
// Só passam cores hexadecimais (#rgb, #rgba, #rrggbb, #rrggbbaa); qualquer outro valor dá a cor alternativa
function corSegura(c, alt) {
  return typeof c === "string" && /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c.trim())
    ? c.trim()
    : alt;
}
// Nome de base dos ficheiros exportados, igual em todos os formatos
function nomeFicheiro(nomeProjeto) {
  const base = String(nomeProjeto || "")
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-")
    .replace(/\s+/g, "_");
  return base || "esquema";
}

// ─── Validação do que se abre (armazenamento do navegador ou ficheiro) ───
// Tudo o que vem de fora passa por aqui: textos limitados, cores e tipos válidos, números finitos,
// fios só entre pinos que existem. Um ficheiro incompleto abre com o que tiver de válido.
const LIMITES = {
  nome: 120,
  categoria: 60,
  pino: 60,
  cabo: 80,
  pinosPorLado: 200,
  componentes: 2000,
  fios: 20000,
};
function texto(v, max) {
  const s = typeof v === "string" ? v : typeof v === "number" && isFinite(v) ? String(v) : "";
  return s
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, max);
}
function idTexto(v) {
  return typeof v === "string" ? v.slice(0, 80) : typeof v === "number" && isFinite(v) ? String(v) : "";
}
// Número finito (também aceita o número escrito como texto); senão, undefined
function numero(v) {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && isFinite(n) ? n : undefined;
}
// Um componente (colocado no esquema ou guardado na biblioteca pessoal)
function normalizaItem(c) {
  if (!c || typeof c !== "object") return null;
  const pinos = (a) =>
    Array.isArray(a) ? a.slice(0, LIMITES.pinosPorLado).map((p) => texto(p, LIMITES.pino)) : [];
  const tipos = (a, n) =>
    Array.from({ length: n }, (_, i) =>
      Array.isArray(a) && PIN_TYPES.some((t) => t.id === a[i]) ? a[i] : "other",
    );
  const pinsL = pinos(c.pinsL);
  const pinsR = pinos(c.pinsR);
  return {
    name: texto(c.name, LIMITES.nome) || "Componente",
    cat: texto(c.cat, LIMITES.categoria) || "Outro",
    color: corSegura(c.color, "#444444"),
    pinsL,
    pinsR,
    pinsLTypes: tipos(c.pinsLTypes, pinsL.length),
    pinsRTypes: tipos(c.pinsRTypes, pinsR.length),
  };
}
// Biblioteca pessoal: cada componente com identificador próprio, diferente dos da biblioteca de origem
const IDS_DE_ORIGEM = new Set([...MCU_LIBRARY, ...COMP_LIBRARY].map((l) => l.id));
function normalizaBiblioteca(lista) {
  const vistos = new Set();
  return (Array.isArray(lista) ? lista : [])
    .slice(0, 500)
    .map((c) => {
      const base = normalizaItem(c);
      const id = idTexto(c && c.id);
      if (!base || !id || vistos.has(id) || IDS_DE_ORIGEM.has(id)) return null;
      vistos.add(id);
      return { id, ...base };
    })
    .filter(Boolean);
}
// Devolve o projeto pronto a usar, ou null se os dados não forem um esquema
function normalizaProjeto(d) {
  if (!d || typeof d !== "object" || !Array.isArray(d.nodes)) return null;
  const coord = (v, alt) => {
    const n = numero(v);
    return n === undefined ? alt : Math.max(-100000, Math.min(100000, n));
  };
  const porId = new Map();
  const nodes = [];
  d.nodes.slice(0, LIMITES.componentes).forEach((n, i) => {
    const base = normalizaItem(n);
    if (!base) return;
    const idDado = idTexto(n.id);
    const id = idDado && !porId.has(idDado) ? idDado : uid();
    const no = {
      id,
      ...base,
      x: coord(n.x, 60 + (i % 5) * 170),
      y: coord(n.y, 60 + Math.floor(i / 5) * 130),
    };
    porId.set(id, no);
    nodes.push(no);
  });
  const lado = (s) => (s === "L" || s === "R" ? s : null);
  const pinoExiste = (n, s, i) =>
    !!n && !!s && Number.isInteger(i) && i >= 0 && i < (s === "L" ? n.pinsL : n.pinsR).length;
  const positivo = (v, max) => {
    const n = numero(v);
    return n !== undefined && n >= 0 ? Math.min(n, max) : undefined;
  };
  const idsFios = new Set();
  const wires = [];
  let ignorados = 0;
  (Array.isArray(d.wires) ? d.wires : []).slice(0, LIMITES.fios).forEach((w) => {
    const valido = !!w && typeof w === "object";
    const a = valido ? porId.get(idTexto(w.srcNode)) : null;
    const b = valido ? porId.get(idTexto(w.dstNode)) : null;
    const sS = a ? lado(w.srcSide) : null;
    const dS = b ? lado(w.dstSide) : null;
    if (
      !pinoExiste(a, sS, valido && w.srcIdx) ||
      !pinoExiste(b, dS, valido && w.dstIdx) ||
      (a === b && sS === dS && w.srcIdx === w.dstIdx) // do pino para ele próprio
    ) {
      ignorados++;
      return;
    }
    let id = idTexto(w.id);
    if (!id || idsFios.has(id)) id = uid();
    idsFios.add(id);
    const fio = {
      id,
      srcNode: a.id,
      srcSide: sS,
      srcIdx: w.srcIdx,
      dstNode: b.id,
      dstSide: dS,
      dstIdx: w.dstIdx,
      color: corSegura(w.color, "#888888"),
      label: texto(w.label, LIMITES.cabo),
    };
    const antiga = CORES_ANTIGAS[fio.color.toLowerCase()];
    const eDesse = (nome) => pinInfo(nome).supply === antiga || pinInfo(nome).signals.includes(antiga);
    if (antiga && (eDesse(fio.label) || eDesse(generateTag(a, sS, w.srcIdx, b, dS, w.dstIdx))))
      fio.color = corDe(antiga.toLowerCase());
    // propriedades do cabo: só ficam as que vierem válidas
    const awg = numero(w.awg);
    if (AWG_TABLE.some((x) => x.awg === awg)) fio.awg = awg;
    if (REAL_WIRE_COLORS.some((x) => x.id === w.realColor)) fio.realColor = w.realColor;
    const comprimento = positivo(w.lengthCm, 100000);
    if (comprimento !== undefined) fio.lengthCm = comprimento;
    const tensao = positivo(w.voltageV, 100000);
    if (tensao !== undefined) fio.voltageV = tensao;
    const corrente = positivo(w.currentMA, 1000000);
    if (corrente !== undefined) fio.currentMA = corrente;
    wires.push(fio);
  });
  return {
    projectName: semPrefixoAuto(texto(d.projectName, LIMITES.nome)) || "Sem título",
    nodes,
    wires,
    customComps: normalizaBiblioteca(d.customComps),
    customMCUs: normalizaBiblioteca(d.customMCUs),
    ignorados,
  };
}

// ═══════════════════════════════════════════════════════════════════
// CORES
// ═══════════════════════════════════════════════════════════════════
// Cor hexadecimal → [r, g, b] (a transparência de #rrggbbaa não conta)
function rgb(cor) {
  let h = corSegura(cor, "#888888").slice(1);
  if (h.length < 6) h = [...h].map((x) => x + x).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
// Luminância e contraste, como nas regras WCAG 2
function luminancia(c) {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
// Escurece (ou aclara, sobre fundo escuro) uma cor até ter o contraste mínimo com o fundo. As cores que já o têm
// ficam iguais: a paleta dos cabos e dos pinos é a legenda do manual e só se ajusta onde não se lia
const CORES_AJUSTADAS = new Map();
function ajustaCor(cor, fundo, minimo) {
  const chave = `${cor}|${fundo}|${minimo}`;
  let r = CORES_AJUSTADAS.get(chave);
  if (!r) {
    const f = rgb(fundo);
    const alvo = luminancia(f) > 0.18 ? 0 : 255;
    let c = rgb(cor);
    for (let i = 0; i < 40 && contraste(c, f) < minimo; i++) c = c.map((v) => v + (alvo - v) * 0.06);
    r = hex(c);
    if (CORES_AJUSTADAS.size > 2000) CORES_AJUSTADAS.clear();
    CORES_AJUSTADAS.set(chave, r);
  }
  return r;
}
// Cor de um cabo no desenho: o preto do GND não se via na tela escura, e lá passa a cinzento-claro
const corNoTema = (cor, tema) => (tema.id === "escura" && cor === corDe("gnd") ? "#D5DED8" : cor);
const mistura = (cor, com, parte) => {
  const a = rgb(cor),
    b = rgb(com);
  return hex(a.map((v, i) => v + (b[i] - v) * parte));
};
// Aspeto do desenho: tela clara, tela escura (para projetar numa sala escurecida), papel e papel a preto e branco
const TEMAS = {
  clara: {
    id: "clara",
    fundo: "#F4F9F5",
    ponto: "#D2DFD6",
    corpo: "#FFFFFF",
    tinta: "#2B2B2B",
    tinta2: "#595959",
    realce: "#1E5631",
    apagar: "#B42318",
  },
  escura: {
    id: "escura",
    fundo: "#17211B",
    ponto: "#313C35",
    corpo: "#223029",
    tinta: "#EEF5F0",
    tinta2: "#B9CBBE",
    realce: "#8FD6A6",
    apagar: "#FF8A7D",
  },
  papel: {
    id: "papel",
    fundo: "#FFFFFF",
    ponto: "#FFFFFF",
    corpo: "#FFFFFF",
    tinta: "#1F2A22",
    tinta2: "#454F48",
    realce: "#1E5631",
    apagar: "#B42318",
  },
  pb: {
    id: "pb", // folha a preto e branco: sem cores, com os cabos em traços diferentes
    fundo: "#FFFFFF",
    ponto: "#FFFFFF",
    corpo: "#FFFFFF",
    cabecalho: "#E2E2E2",
    tinta: "#000000",
    tinta2: "#333333",
    realce: "#000000",
    apagar: "#000000",
  },
};

// ═══════════════════════════════════════════════════════════════════
// GEOMETRIA
// ═══════════════════════════════════════════════════════════════════
const PIN_H = 18,
  PIN_PAD = 6,
  BLOCK_MIN_W = 120,
  HEADER_H = 28,
  PIN_DOT_R = 4.5;
const LETRA = "'DM Sans','Segoe UI',system-ui,sans-serif";
const LETRA_MONO = "'JetBrains Mono',Consolas,'Courier New',monospace";
const TITULO_PX = 12.5;
// Largura de cada caráter da DM Sans a negrito, em milésimos do corpo, do espaço ao «~»
const LARGURAS = [
  235, 309, 367, 857, 604, 902, 781, 197, 405, 405, 513, 579, 246, 576, 252, 427, 704, 364, 577, 603, 650,
  622, 634, 537, 633, 635, 254, 278, 579, 579, 579, 538, 1046, 709, 638, 738, 707, 583, 556, 778, 714, 272,
  541, 653, 558, 886, 729, 784, 614, 784, 631, 604, 597, 685, 706, 1018, 670, 635, 577, 377, 427, 377, 677,
  725, 235, 586, 655, 607, 655, 602, 371, 596, 618, 274, 274, 578, 267, 941, 617, 610, 655, 655, 409, 532,
  433, 616, 565, 820, 571, 604, 490, 470, 272, 470, 579,
];
function titleWidth(name) {
  let w = 0;
  // as letras acentuadas têm a largura da letra de base
  for (const ch of String(name || "").normalize("NFD")) {
    const c = ch.codePointAt(0);
    if (c >= 0x300 && c <= 0x36f) continue;
    w += LARGURAS[c - 32] || (c > 0x2000 ? 950 : 600);
  }
  return (w * TITULO_PX) / 1000;
}
function getBlockHeight(comp) {
  const maxPins = Math.max((comp.pinsL || []).length, (comp.pinsR || []).length, 1);
  return HEADER_H + maxPins * PIN_H + PIN_PAD * 2;
}
// Cada componente é um objeto que não se altera (muda-se sempre para um novo): a largura só se calcula uma vez
const LARGURA_DO_BLOCO = new WeakMap();
function getBlockWidth(comp) {
  let w = LARGURA_DO_BLOCO.get(comp);
  if (w === undefined) {
    const lMax = Math.max(...(comp.pinsL || []).map((p) => p.length * 6.5 + 30), BLOCK_MIN_W / 2);
    const rMax = (comp.pinsR || []).length
      ? Math.max(...comp.pinsR.map((p) => p.length * 6.5 + 30), BLOCK_MIN_W / 2)
      : BLOCK_MIN_W / 2;
    // o título também conta, para um nome comprido não sair do bloco (8 px de folga de cada lado)
    w = Math.max(lMax + rMax, BLOCK_MIN_W, titleWidth(comp.name) + 16);
    LARGURA_DO_BLOCO.set(comp, w);
  }
  return w;
}
function getPinPos(comp, side, idx) {
  return {
    x: side === "L" ? comp.x : comp.x + getBlockWidth(comp),
    y: comp.y + HEADER_H + PIN_PAD + idx * PIN_H + PIN_H / 2,
  };
}
// Curva em S entre dois pinos:
//   d      — caminho SVG
//   ponto  — função que dá o ponto a uma fração do cabo (0 a 1), para lá pôr o nome
//   caixa  — limites [x0, y0, x1, y1]
function getWireGeometry(p1, side1, p2, side2) {
  const cpOff = Math.max(40, Math.abs(p2.x - p1.x) * 0.4);
  const cp1x = side1 === "R" ? p1.x + cpOff : p1.x - cpOff;
  const cp2x = side2 === "R" ? p2.x + cpOff : p2.x - cpOff;
  const ponto = (t) => {
    const u = 1 - t;
    const [a, b, c, e] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return { x: a * p1.x + b * cp1x + c * cp2x + e * p2.x, y: (a + b) * p1.y + (c + e) * p2.y };
  };
  const xs = Array.from({ length: 13 }, (_, i) => ponto(i / 12).x);
  return {
    d: `M${p1.x},${p1.y} C${cp1x},${p1.y} ${cp2x},${p2.y} ${p2.x},${p2.y}`,
    ponto,
    caixa: [Math.min(...xs) - 1, Math.min(p1.y, p2.y) - 1, Math.max(...xs) + 1, Math.max(p1.y, p2.y) + 1],
  };
}
// O segmento de a para b passa pelo interior do retângulo r = [x0, y0, x1, y1]?
// (corre milhares de vezes em cada passo de um arrasto: sem criar listas nem objetos)
function atravessa(a, b, r) {
  if (
    (a.x <= r[0] && b.x <= r[0]) ||
    (a.x >= r[2] && b.x >= r[2]) ||
    (a.y <= r[1] && b.y <= r[1]) ||
    (a.y >= r[3] && b.y >= r[3])
  )
    return false;
  const dx = b.x - a.x,
    dy = b.y - a.y;
  // parte do segmento, de t0 a t1, que fica entre os lados verticais e entre os horizontais
  let t0 = 0,
    t1 = 1;
  if (dx) {
    const u = (r[0] - a.x) / dx,
      v = (r[2] - a.x) / dx;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  if (dy) {
    const u = (r[1] - a.y) / dy,
      v = (r[3] - a.y) / dy;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  return t0 < t1;
}
const alarga = (r, m) => [r[0] - m, r[1] - m, r[2] + m, r[3] + m];
// ── Contorno: o caminho de um cabo à volta dos componentes ──
// f.via é a lista dos cantos por onde o cabo vira, cada um [componente, canto de 0 a 3]. Os pontos tiram-se daí para
// qualquer distância: m px aos dois componentes que o cabo liga e mOutros px aos que estão pelo caminho
const canto = (r, c, m) => ({
  x: c === 0 || c === 3 ? r[0] - m : r[2] + m,
  y: c < 2 ? r[1] - m : r[3] + m,
});
const saida = (p, lado, m) => ({ x: p.x + (lado === "R" ? m : -m), y: p.y });
function pontosDoContorno(f, via, blocos, m, mOutros) {
  const meio = via.map(([i, c]) => canto(blocos[i], c, i === f.i1 || i === f.i2 ? m : mOutros));
  return [f.p1, saida(f.p1, f.w.srcSide, m), ...meio, saida(f.p2, f.w.dstSide, m), f.p2];
}
// Índice do primeiro componente que o caminho atravessa, ou −1. juntos: retângulos dos componentes com a sua folga;
// salta: índices a não ver. O troço que sai de um pino não conta para o componente desse pino
function primeiroAtravessado(f, pts, juntos, salta) {
  const fim = pts.length - 1;
  return juntos.findIndex((r, i) => {
    if (salta && salta.includes(i)) return false;
    for (let k = 1; k <= fim; k++)
      if (!(k === 1 && i === f.i1) && !(k === fim && i === f.i2) && atravessa(pts[k - 1], pts[k], r))
        return true;
    return false;
  });
}
// Caminho mais curto de um pino ao outro, a m px dos componentes: { via, obstaculos }, ou null se não couber nenhum.
// Começa por ver só os dois componentes ligados; os outros juntam-se à medida que aparecem no caminho
function contorna(f, blocos, juntos, m) {
  const s1 = saida(f.p1, f.w.srcSide, m),
    s2 = saida(f.p2, f.w.dstSide, m);
  const obstaculos = f.i1 === f.i2 ? [f.i1] : [f.i1, f.i2];
  while (obstaculos.length < 26) {
    const rs = obstaculos.map((i) => alarga(blocos[i], m - 0.5));
    const pts = [s1, s2];
    obstaculos.forEach((i) => pts.push(...[0, 1, 2, 3].map((c) => canto(blocos[i], c, m))));
    // A* sobre os pontos que se veem uns aos outros
    const custo = pts.map((_, i) => (i ? Infinity : 0)),
      falta = pts.map((p) => Math.hypot(p.x - s2.x, p.y - s2.y)),
      vindo = pts.map(() => -1),
      feito = pts.map(() => false);
    for (;;) {
      let u = -1;
      for (let i = 0; i < pts.length; i++)
        if (!feito[i] && custo[i] < Infinity && (u < 0 || custo[i] + falta[i] < custo[u] + falta[u])) u = i;
      if (u < 0 || u === 1) break;
      feito[u] = true;
      for (let v = 1; v < pts.length; v++) {
        if (feito[v]) continue;
        const c = custo[u] + Math.hypot(pts[v].x - pts[u].x, pts[v].y - pts[u].y) + 4; // 4: menos curvas
        if (c < custo[v] && !rs.some((r) => atravessa(pts[u], pts[v], r))) {
          custo[v] = c;
          vindo[v] = u;
        }
      }
    }
    if (custo[1] === Infinity) return null;
    const via = [];
    for (let k = vindo[1]; k > 0; k = vindo[k]) via.unshift([obstaculos[(k - 2) >> 2], (k - 2) & 3]);
    const novo = primeiroAtravessado(f, pontosDoContorno(f, via, blocos, m, m), juntos, obstaculos);
    if (novo < 0) return { via, obstaculos };
    obstaculos.push(novo);
  }
  return null;
}
// Linha quebrada com os cantos arredondados, com as mesmas funções da curva em S
function linhaArredondada(pts, raio) {
  const n1 = (v) => Math.round(v * 10) / 10;
  const comp = pts.map((p, i) => (i ? Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0));
  let d = `M${n1(pts[0].x)},${n1(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const r = Math.min(raio, comp[i] / 2, comp[i + 1] / 2);
    const pe = (q, l) =>
      `${n1(b.x + ((q.x - b.x) * r) / (l || 1))},${n1(b.y + ((q.y - b.y) * r) / (l || 1))}`;
    d += ` L${pe(a, comp[i])} Q${n1(b.x)},${n1(b.y)} ${pe(c, comp[i + 1])}`;
  }
  const fim = pts[pts.length - 1];
  d += ` L${n1(fim.x)},${n1(fim.y)}`;
  const total = comp.reduce((a, b) => a + b, 0);
  const ponto = (t) => {
    let falta = total * t;
    for (let i = 1; i < pts.length; i++) {
      if (falta <= comp[i] || i === pts.length - 1) {
        const f = comp[i] ? Math.min(1, falta / comp[i]) : 0;
        return {
          x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f,
          y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f,
        };
      }
      falta -= comp[i];
    }
  };
  // o nome do cabo fica melhor a meio dos troços mais compridos
  let antes = 0;
  const meios = comp
    .map((c, i) => {
      antes += c;
      return { c, t: i && total ? (antes - c / 2) / total : 0.5 };
    })
    .filter((x) => x.c > 30)
    .sort((a, b) => b.c - a.c)
    .map((x) => x.t);
  const xs = pts.map((p) => p.x),
    ys = pts.map((p) => p.y);
  return { d, ponto, meios, caixa: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}
// Traçado e nome de todos os cabos: o mesmo no ecrã, nas exportações e na impressão.
// Entre pinos virados um para o outro é uma curva em S. Quando a curva passaria por trás de um componente (de um pino do
// lado esquerdo para um bloco à direita, por exemplo), o cabo contorna-o; por trás, parecia ligado a outro pino.
// Os cabos que contornam um componente ficam em faixas separadas, para se poderem seguir de um pino ao outro.
// O nome fica sobre o próprio cabo, no primeiro sítio livre: fora dos componentes e sem tapar outro nome
const MARGENS = [14, 9, 5], // distância aos componentes; as menores são para passagens apertadas
  FAIXA = 8,
  FAIXAS = 10;
const FOLGA = 3, // entre um cabo e um componente
  FOLGA_PINOS = 8; // do lado dos pinos: a bola e o cabo ocupam 6,5 px, e mais perto o cabo parecia ligado a eles
const NOME_H = 16;
const NOME_TENTATIVAS = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82];
// do meio para as pontas, de 4 em 4 % do cabo: para quando nenhum dos pontos habituais serve
const NOME_PONTOS = Array.from({ length: 23 }, (_, k) => 0.5 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 0.04);
const NOME_PESO_PINO = 6;
const sobreposicao = (a, b) =>
  Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
// Traçado de cada cabo na última vez, com os componentes de que depende. Ao arrastar um componente, só se recalculam os
// cabos que ele afeta
const TRACADOS = new WeakMap();
const mesmoRet = (a, b) => a && b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
function dispoeFios(nodes, wires) {
  const indice = new Map(nodes.map((n, i) => [n.id, i]));
  const blocos = nodes.map((n) => [n.x, n.y, n.x + getBlockWidth(n), n.y + getBlockHeight(n)]);
  // largos: com os pinos livres; estreitos: só para quando não há outra passagem
  const estreitos = blocos.map((r) => alarga(r, FOLGA));
  const largos = nodes.map((n, i) => [
    blocos[i][0] - ((n.pinsL || []).length ? FOLGA_PINOS : FOLGA),
    blocos[i][1] - FOLGA,
    blocos[i][2] + ((n.pinsR || []).length ? FOLGA_PINOS : FOLGA),
    blocos[i][3] + FOLGA,
  ]);
  const dentro = (p, r) => p.x > r[0] + 1 && p.x < r[2] - 1 && p.y > r[1] + 1 && p.y < r[3] - 1;
  const traca = (f) => {
    const { w, i1, i2, p1, p2 } = f;
    const t = TRACADOS.get(w);
    if (
      t &&
      t.p1.x === p1.x &&
      t.p1.y === p1.y &&
      t.p2.x === p2.x &&
      t.p2.y === p2.y &&
      [...t.deps].every(([id, r]) => mesmoRet(blocos[indice.get(id)], r))
    ) {
      // nada do que o condicionava mudou: falta ver se algum outro componente se pôs no caminho
      const via = t.via && t.via.map(([id, c]) => [indice.get(id), c]);
      const livre = via
        ? primeiroAtravessado(f, pontosDoContorno(f, via, blocos, t.margem, t.margem), largos) < 0
        : largos.every((r, i) => t.deps.has(nodes[i].id) || !sobreposicao(r, t.g.caixa));
      if (livre) return Object.assign(f, { g: t.g, via, margem: t.margem });
    }
    f.g = getWireGeometry(p1, w.srcSide, p2, w.dstSide);
    // a curva passa por dentro de algum componente? (um ponto em cada 4 px, mais ou menos)
    const perto = largos.map((_, i) => i).filter((i) => sobreposicao(largos[i], f.g.caixa) > 0);
    const rs = perto.map((i) => (i === i1 || i === i2 ? blocos[i] : largos[i]));
    const passos = Math.min(
      300,
      Math.ceil((Math.abs(p2.y - p1.y) + 1.5 * (f.g.caixa[2] - f.g.caixa[0]) + 40) / 4),
    );
    let c = null,
      deps = perto;
    const noutroPino = (p, i, lado, meu) => {
      const n = nodes[i],
        topo = n.y + HEADER_H + PIN_PAD,
        quantos = ((lado === "L" ? n.pinsL : n.pinsR) || []).length;
      return (
        Math.abs(p.x - meu.x) < FOLGA_PINOS &&
        Math.abs(p.y - meu.y) > PIN_H / 2 &&
        p.y > topo &&
        p.y < topo + quantos * PIN_H
      );
    };
    for (let k = 1; k < passos && rs.length; k++) {
      const p = f.g.ponto(k / passos);
      const tapa = perto.findIndex(
        (i, j) =>
          dentro(p, rs[j]) ||
          (i === i1 && noutroPino(p, i, w.srcSide, p1)) ||
          (i === i2 && noutroPino(p, i, w.dstSide, p2)),
      );
      if (tapa < 0) continue;
      f.margem = MARGENS.find((m) => m > FOLGA_PINOS && (c = contorna(f, blocos, largos, m)));
      if (!c) {
        f.margem = MARGENS.find((m) => (c = contorna(f, blocos, estreitos, m)));
        f.apertado = true;
      }
      f.via = c && c.via;
      deps = [perto[tapa], ...(c ? c.obstaculos : [])];
      break;
    }
    // numa passagem apertada, ou sem caminho, o traçado depende também do que impediu a distância normal: não se guarda
    const apertado = deps !== perto && (f.apertado || f.margem !== MARGENS[0]);
    if (apertado) TRACADOS.delete(w);
    else
      TRACADOS.set(w, {
        p1,
        p2,
        g: f.g,
        margem: f.margem,
        via: f.via && f.via.map(([i, x]) => [nodes[i].id, x]),
        deps: new Map(deps.map((i) => [nodes[i].id, blocos[i]])),
      });
    return f;
  };
  const lista = [];
  wires.forEach((w) => {
    const i1 = indice.get(w.srcNode),
      i2 = indice.get(w.dstNode);
    if (i1 === undefined || i2 === undefined) return;
    const p1 = getPinPos(nodes[i1], w.srcSide, w.srcIdx),
      p2 = getPinPos(nodes[i2], w.dstSide, w.dstIdx);
    lista.push(traca({ w, i1, i2, p1, p2, g: null, via: null, margem: 0, faixa: 0 }));
  });
  // Faixas. Em cada lado de um componente, o pino mais perto do canto onde o cabo vira começa na faixa de dentro, para
  // os cabos não se cruzarem ao sair; depois, cada cabo passa para a faixa seguinte enquanto ficar por cima de outro
  const lados = new Map();
  const contornam = lista.filter((f) => f.via);
  contornam.forEach((f) => {
    f.pts = pontosDoContorno(f, f.via, blocos, f.margem, f.margem);
    [
      [f.i1, f.w.srcSide, f.p1, f.pts[2]],
      [f.i2, f.w.dstSide, f.p2, f.pts[f.pts.length - 3]],
    ].forEach(([i, lado, p, vira]) => {
      const chave = `${i}|${lado}|${vira.y < p.y}`;
      if (!lados.has(chave)) lados.set(chave, []);
      lados.get(chave).push({ f, d: Math.abs(vira.y - p.y) });
    });
  });
  lados.forEach((l) => l.sort((a, b) => a.d - b.d).forEach((x, k) => (x.f.faixa = Math.max(x.f.faixa, k))));
  // troços verticais e horizontais de um contorno, sem os que entram nos pinos: [vertical?, posição, início, fim]
  const trocos = (c) => {
    const t = [];
    for (let i = 2; i < c.length - 1; i++) {
      const [a, b] = [c[i - 1], c[i]];
      if (Math.abs(a.x - b.x) < 1) t.push([true, a.x, Math.min(a.y, b.y), Math.max(a.y, b.y)]);
      else if (Math.abs(a.y - b.y) < 1) t.push([false, a.y, Math.min(a.x, b.x), Math.max(a.x, b.x)]);
    }
    return t;
  };
  // os troços já usados, arrumados por direção e por posição (de 4 em 4 px), para só comparar com os vizinhos
  const ocupados = new Map();
  const gaveta = (t, d) => `${t[0]}|${Math.floor(t[1] / 4) + d}`;
  const livre = (ts) =>
    ts.every((t) =>
      [-1, 0, 1].every((d) =>
        (ocupados.get(gaveta(t, d)) || []).every(
          (o) => Math.abs(o[1] - t[1]) >= 4 || Math.min(o[3], t[3]) - Math.max(o[2], t[2]) <= 3,
        ),
      ),
    );
  contornam
    .sort((a, b) => a.faixa - b.faixa)
    .forEach((f) => {
      // por ordem: as faixas seguintes; a meio de duas; outro caminho, mais afastado. Se nada estiver livre, fica o inicial
      const procura = (juntos, perto) => {
        const experimenta = (via, m, mOutros) => {
          const pts = pontosDoContorno(f, via, blocos, m, mOutros);
          if (!livre(trocos(pts)) || primeiroAtravessado(f, pts, juntos) >= 0) return false;
          f.pts = pts;
          return true;
        };
        for (let k = 0; k < 2 * FAIXAS + 5; k++) {
          if (k === 2 * FAIXAS && f.margem - 4 > FOLGA_PINOS && experimenta(f.via, f.margem - 4, perto))
            return true;
          if (k < 2 * FAIXAS) {
            const m = f.margem + (k < FAIXAS ? f.faixa + k : k - FAIXAS + 0.5) * FAIXA;
            // onde a faixa não cabe, os componentes que estão pelo caminho podem ficar mais perto
            if (experimenta(f.via, m, m) || experimenta(f.via, m, perto)) return true;
          } else {
            const m = f.margem + (k - 2 * FAIXAS + 1) * FAIXA;
            const c = contorna(f, blocos, juntos, m);
            if (c && experimenta(c.via, m, m)) return true;
          }
        }
        return false;
      };
      // primeiro com os pinos dos outros componentes livres; só numa passagem apertada se chega mais perto deles
      procura(largos, MARGENS[1]) || procura(estreitos, MARGENS[2]);
      trocos(f.pts).forEach((t) => {
        const g = gaveta(t, 0);
        if (!ocupados.has(g)) ocupados.set(g, []);
        ocupados.get(g).push(t);
      });
      f.g = linhaArredondada(f.pts, 14);
    });
  // Nomes. Cada um fica sobre o seu cabo sem tapar componentes nem outros nomes. Primeiro procura-se, nos pontos habituais,
  // um sítio onde caiba ao centro; se não houver, experimentam-se mais pontos, com o nome encostado para um lado, para cima
  // ou para baixo, sem deixar de ter o cabo por dentro. Se algo tiver mesmo de ficar tapado, que não sejam os pinos
  const ocupado = blocos.map((r) => [r[0] - 6, r[1] - 2, r[2] + 6, r[3] + 2]);
  const colunas = [];
  nodes.forEach((n, i) => {
    const topo = n.y + HEADER_H + PIN_PAD;
    [
      [blocos[i][0], (n.pinsL || []).length],
      [blocos[i][2], (n.pinsR || []).length],
    ].forEach(([x, quantos]) => quantos && colunas.push([x - 5, topo, x + 5, topo + quantos * PIN_H]));
  });
  return lista.map(({ w, g }) => {
    let nome = null;
    if (w.label) {
      const larg = [...w.label].length * 6.3 + 12;
      // só interessa o que está à volta deste cabo e, em cada ponto dele, o que o nome ali possa tapar (assim, a procura
      // custa pouco mesmo num esquema com centenas de cabos)
      const regiao = alarga(g.caixa, larg);
      const perto = ocupado.filter((o) => sobreposicao(o, regiao) > 0),
        pinosPerto = colunas.filter((o) => sobreposicao(o, regiao) > 0);
      const noPonto = (t) => {
        const p = g.ponto(t),
          zona = [p.x - larg, p.y - NOME_H, p.x + larg, p.y + NOME_H];
        return { p, zona, tapa: perto.filter((o) => sobreposicao(o, zona) > 0), pinos: null };
      };
      // guarda o melhor sítio visto até agora e diz se este está livre
      const experimenta = (v, dx, dy) => {
        const x = v.p.x + dx,
          y = v.p.y + dy;
        const caixa = [x - larg / 2, y - NOME_H / 2, x + larg / 2, y + NOME_H / 2];
        let tapado = 0;
        for (const o of v.tapa) tapado += sobreposicao(caixa, o);
        if (tapado) {
          v.pinos = v.pinos || pinosPerto.filter((o) => sobreposicao(o, v.zona) > 0);
          for (const o of v.pinos) tapado += NOME_PESO_PINO * sobreposicao(caixa, o);
        }
        if (!nome || tapado < nome.tapado - 1) nome = { caixa, tapado };
        return !tapado;
      };
      const habituais = [];
      const livre = (g.meios ? [...g.meios, ...NOME_TENTATIVAS] : NOME_TENTATIVAS).some((t) => {
        habituais.push(noPonto(t));
        return experimenta(habituais[habituais.length - 1], 0, 0);
      });
      if (!livre && nome.tapado > 1) {
        const ax = larg / 2 - 8,
          ay = NOME_H / 2 - 3;
        const todos = [...habituais, ...NOME_PONTOS.map(noPonto)];
        [0, -ax, ax].some((dx) => [0, -ay, ay].some((dy) => todos.some((v) => experimenta(v, dx, dy))));
      }
      ocupado.push(nome.caixa);
    }
    return { w, d: g.d, caixa: g.caixa, nome };
  });
}
// Vista «Etiquetas»: em vez dos cabos, cada pino mostra para onde vão as suas ligações, agrupadas pelo nome do cabo
// («GND → DHT22 · BME280»). Uma etiqueta só ocupa o espaço livre até ao bloco ou à etiqueta do lado: o que não cabe
// conta-se no fim («GND → DHT22 +2») e, sem espaço para um destino, fica o nome do cabo, igual nas duas pontas («SDA»).
// Entre dois componentes muito juntos, até o nome encurta («…D22»), para nenhuma etiqueta tapar outra.
// As medidas contam com a letra monoespaçada de 10 px (6 px por caráter)
const ETQ_H = 15;
const ETQ_MAX = 46; // carateres
// Nome com n carateres, no máximo. Em «DIG_D22» o que interessa é o pino: «…D22»
function encurta(nome, n) {
  const letras = [...nome];
  if (letras.length <= n) return nome;
  const pino = [...nome.slice(nome.lastIndexOf("_") + 1)];
  if (pino.length && pino.length < letras.length && pino.length <= n)
    return (pino.length < n ? "…" : "") + pino.join("");
  return n < 2 ? "…" : letras.slice(0, n - 1).join("") + "…";
}
function dispoeEtiquetas(nodes, wires) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const porPino = new Map();
  const junta = (no, lado, idx, w, outro) => {
    if (!byId.has(no) || !outro) return;
    const chave = `${no}|${lado}|${idx}`;
    if (!porPino.has(chave)) porPino.set(chave, { chave, no, lado, idx, total: 0, grupos: [] });
    const p = porPino.get(chave);
    let g = p.grupos.find((x) => x.nome === (w.label || "") && x.cor === w.color);
    if (!g) p.grupos.push((g = { nome: w.label || "", cor: w.color, destinos: [] }));
    const letras = [...outro.name];
    g.destinos.push({
      fio: w.id,
      nome: letras.length > 26 ? letras.slice(0, 25).join("") + "…" : outro.name,
    });
    p.total++;
  };
  wires.forEach((w) => {
    junta(w.srcNode, w.srcSide, w.srcIdx, w, byId.get(w.dstNode));
    junta(w.dstNode, w.dstSide, w.dstIdx, w, byId.get(w.srcNode));
  });
  // A etiqueta de um pino com os primeiros n destinos (0: só o nome do primeiro cabo); os outros cabos contam-se em «+2».
  // max: largura a que tem de se limitar, encurtando o nome e, se ainda não chegar, só com «+» em vez de «+2»
  const compoe = (p, n, max) => {
    const pos = getPinPos(byId.get(p.no), p.lado, p.idx);
    const grupos = [];
    let x = 0,
      faltam = p.total,
      escritos = 0,
      fecho = { texto: null, antes: 6, depois: 5 };
    for (const g of p.grupos) {
      const porMostrar = n - (p.total - faltam);
      if (grupos.length && porMostrar <= 0) break;
      if (grupos.length) x += 5;
      const novo = { nome: g.nome, cor: g.cor, x, larguraNome: 0, fio: g.destinos[0].fio, destinos: [] };
      if (max && g.nome) {
        const letras = [...g.nome].length;
        const sobra = (fecho) =>
          Math.floor((max - 10 - fecho.antes - fecho.texto.length * 6 - fecho.depois) / 6);
        if (p.total > 1) {
          fecho.texto = "+" + (p.total - 1);
          if (sobra(fecho) < Math.min(3, letras)) fecho = { texto: "+", antes: 4, depois: 3 };
          if (sobra(fecho) < 1) fecho = { texto: "", antes: 0, depois: 0 };
        } else fecho = { texto: "", antes: 0, depois: 0 };
        novo.nome = encurta(g.nome, Math.max(1, sobra(fecho)));
      }
      if (g.nome) novo.larguraNome = [...novo.nome].length * 6 + 10;
      x += novo.larguraNome;
      const textos = n
        ? g.destinos.slice(0, porMostrar).map((t, i) => [t.fio, (i ? "· " : "→ ") + t.nome])
        : g.nome
          ? []
          : [[novo.fio, "→"]];
      textos.forEach(([fio, texto], i) => {
        x += i ? 6 : 5;
        novo.destinos.push({ fio, texto, x });
        const letras = [...texto].length;
        x += letras * 6;
        escritos += letras + 1;
      });
      faltam -= n ? textos.length : 1;
      grupos.push(novo);
    }
    const conta = fecho.texto === null ? "+" + faltam : fecho.texto;
    const resto = faltam && conta ? { x: x + fecho.antes, texto: conta } : null;
    if (resto) x = resto.x + resto.texto.length * 6;
    if (n || resto || !grupos[0].nome) x += fecho.depois;
    const x0 = p.lado === "L" ? pos.x - 10 - x : pos.x + 10,
      y0 = pos.y - ETQ_H / 2;
    return { x: x0, y: y0, w: x, grupos, resto, escritos, caixa: [x0, y0, x0 + x, y0 + ETQ_H] };
  };
  const pinos = [...porPino.values()];
  const blocos = nodes.map((n) => [
    n.id,
    [n.x - 6, n.y, n.x + getBlockWidth(n) + 6, n.y + getBlockHeight(n)],
  ]);
  const cabe = (p, e) =>
    !blocos.some(([id, r]) => id !== p.no && sobreposicao(e.caixa, r) > 0) &&
    !pinos.some((o) => o !== p && sobreposicao(e.caixa, o.e.caixa) > 0);
  // Começam todas só com o nome do cabo; depois cada uma ganha um destino, se couber, e só no fim os restantes:
  // assim, um pino com muitas ligações não tira o lugar às etiquetas dos vizinhos
  pinos.forEach((p) => (p.e = compoe(p, 0)));
  // Onde nem os nomes cabem, divide-se o espaço entre as duas etiquetas: a mais curta fica inteira, se couber em metade
  const limite = new Map();
  const limita = (p, larg) => limite.set(p, Math.min(larg, limite.has(p) ? limite.get(p) : Infinity));
  const inicio = (p) => (p.lado === "R" ? p.e.caixa[0] : p.e.caixa[2]); // a ponta do lado do pino
  pinos.forEach((p, i) => {
    blocos.forEach(([id, r]) => {
      if (id !== p.no && sobreposicao(p.e.caixa, r) > 0)
        limita(p, p.lado === "R" ? r[0] - inicio(p) : inicio(p) - r[2]);
    });
    pinos.slice(i + 1).forEach((o) => {
      if (o.lado === p.lado || !(sobreposicao(p.e.caixa, o.e.caixa) > 0)) return;
      const espaco = Math.abs(inicio(o) - inicio(p)) - 3,
        metade = espaco / 2;
      limita(p, p.e.w <= metade ? p.e.w : o.e.w <= metade ? espaco - o.e.w : metade);
      limita(o, o.e.w <= metade ? o.e.w : p.e.w <= metade ? espaco - p.e.w : metade);
    });
  });
  limite.forEach((larg, p) => larg >= 16 && larg < p.e.w && (p.e = compoe(p, 0, larg)));
  pinos.forEach((p) => {
    const e = compoe(p, 1);
    if (cabe(p, e)) p.e = e;
  });
  pinos.forEach((p) => {
    for (let n = p.total; n > 1; n--) {
      const e = compoe(p, n);
      if (e.escritos > ETQ_MAX || !cabe(p, e)) continue;
      p.e = e;
      return;
    }
  });
  return pinos.map(({ chave, grupos, e }) => ({
    ...e,
    chave,
    fios: grupos.flatMap((g) => g.destinos.map((t) => t.fio)),
    tudo: grupos
      .map((g) => (g.nome ? g.nome + " " : "") + "→ " + g.destinos.map((t) => t.nome).join(", "))
      .join("\n"),
  }));
}
// Limites do desenho inteiro, com os nomes dos cabos e as etiquetas
function limitesDoDesenho(nodes, fios, etiquetas) {
  const c = [Infinity, Infinity, -Infinity, -Infinity];
  const inclui = (x0, y0, x1, y1) => {
    c[0] = Math.min(c[0], x0);
    c[1] = Math.min(c[1], y0);
    c[2] = Math.max(c[2], x1);
    c[3] = Math.max(c[3], y1);
  };
  nodes.forEach((n) => inclui(n.x - 5, n.y, n.x + getBlockWidth(n) + 5, n.y + getBlockHeight(n)));
  fios.forEach((f) => {
    inclui(...f.caixa);
    if (f.nome) inclui(...f.nome.caixa);
  });
  etiquetas.forEach((e) => inclui(e.x, e.y, e.x + e.w, e.y + ETQ_H));
  return nodes.length ? c : [0, 0, 360, 260];
}

// ═══════════════════════════════════════════════════════════════════
// DESENHO (SVG) — as mesmas peças no ecrã, nas exportações e na folha impressa
// ═══════════════════════════════════════════════════════════════════
const TIPO_DE_PINO = new Map(PIN_TYPES.map((t) => [t.id, t]));
// ligados: conjunto de «componente|lado|índice» dos pinos com cabo; realce: cor do contorno (selecionado ou a apagar)
const Bloco = React.memo(function Bloco({ n, tema, ligados, realce }) {
  const w = getBlockWidth(n),
    h = getBlockHeight(n);
  const pb = tema.id === "pb";
  // o cabeçalho tem a cor do componente, escurecida o preciso para o nome se ler em branco
  const cab = pb ? tema.cabecalho : ajustaCor(n.color, "#FFFFFF", 4.5);
  const linha = pb ? tema.tinta : ajustaCor(cab, tema.fundo, 3);
  const pinos = (lado) =>
    ((lado === "L" ? n.pinsL : n.pinsR) || []).map((p, i) => {
      const x = lado === "L" ? n.x : n.x + w;
      const y = n.y + HEADER_H + PIN_PAD + i * PIN_H + PIN_H / 2;
      const tipo =
        TIPO_DE_PINO.get(((lado === "L" ? n.pinsLTypes : n.pinsRTypes) || [])[i]) ||
        TIPO_DE_PINO.get("other");
      const cor = pb ? tema.tinta : ajustaCor(tipo.color, tema.fundo, 3);
      const vazio = p === PINO_VAZIO;
      return (
        <g key={lado + i}>
          {!vazio && (
            <circle
              cx={x}
              cy={y}
              r={PIN_DOT_R}
              fill={ligados.has(`${n.id}|${lado}|${i}`) ? cor : tema.corpo}
              stroke={cor}
              strokeWidth={1.8}
            />
          )}
          <text
            x={lado === "L" ? x + 11 : x - 11}
            y={y + 3.8}
            fontSize={11}
            fontWeight={500}
            fontFamily={LETRA_MONO}
            fill={vazio ? tema.tinta2 : tema.tinta}
            textAnchor={lado === "L" ? "start" : "end"}
          >
            {p}
          </text>
        </g>
      );
    });
  return (
    <g data-no={n.id}>
      {realce && (
        <rect
          x={n.x - 5}
          y={n.y - 5}
          width={w + 10}
          height={h + 10}
          rx={12}
          fill="none"
          stroke={realce}
          strokeWidth={2.5}
        />
      )}
      <rect x={n.x} y={n.y} width={w} height={h} rx={8} fill={tema.corpo} stroke={linha} strokeWidth={1.5} />
      <path
        d={`M${n.x},${n.y + HEADER_H} V${n.y + 8} a8,8 0 0 1 8,-8 H${n.x + w - 8} a8,8 0 0 1 8,8 V${n.y + HEADER_H} Z`}
        fill={cab}
        stroke={linha}
        strokeWidth={1.5}
      />
      <text
        x={n.x + w / 2}
        y={n.y + 18.5}
        textAnchor="middle"
        fontSize={TITULO_PX}
        fontWeight={700}
        fontFamily={LETRA}
        fill={pb ? tema.tinta : "#FFFFFF"}
      >
        {n.name}
      </text>
      {pinos("L")}
      {pinos("R")}
    </g>
  );
});
// Um cabo: contorno com a cor escurecida (para se ler sobre qualquer fundo) e a cor escolhida por cima.
// estado: "" | "sel" (selecionado) | "sobre" (debaixo do ponteiro) | "apagar"; alvo: faixa larga e invisível, para
// ser fácil acertar no cabo com o rato ou com o dedo (não vai nas exportações); traco: na folha a preto e branco, um
// dos TRACOS
const Fio = React.memo(function Fio({ id, d, cor, tema, estado, alvo, traco }) {
  if (traco)
    return (
      <g data-fio={id}>
        <path d={d} fill="none" stroke={tema.fundo} strokeWidth={8} />
        <path
          d={d}
          fill="none"
          stroke={tema.tinta}
          strokeWidth={traco.larg}
          strokeDasharray={traco.traco}
          strokeLinecap={traco.ponta}
        />
        {traco.oco && <path d={d} fill="none" stroke={tema.fundo} strokeWidth={traco.larg - 2} />}
      </g>
    );
  const base = ajustaCor(corNoTema(cor, tema), tema.fundo, tema.id === "escura" ? 3 : 1.6);
  const contorno = tema.id === "escura" ? base : ajustaCor(mistura(cor, "#000000", 0.3), tema.fundo, 3);
  return (
    <g data-fio={id}>
      {alvo && (
        <path d={d} fill="none" stroke="transparent" strokeWidth={18} vectorEffect="non-scaling-stroke" />
      )}
      {estado && (
        <path
          d={d}
          fill="none"
          stroke={estado === "apagar" ? tema.apagar : tema.realce}
          strokeWidth={estado === "sobre" ? 9 : 11}
          strokeLinecap="round"
          opacity={estado === "sobre" ? 0.25 : 0.45}
        />
      )}
      <path d={d} fill="none" stroke={tema.fundo} strokeWidth={7} />
      <path d={d} fill="none" stroke={contorno} strokeWidth={4} strokeLinecap="round" />
      <path d={d} fill="none" stroke={base} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
});
// numero: na folha a preto e branco, o número do cabo na tabela de ligações
const NomeDoFio = React.memo(function NomeDoFio({ id, nome, numero, x, y, larg, cor, tema, estado }) {
  const caixa = numero ? [...numero].length * 6.3 + (nome ? 7 : 12) : 0; // largura da caixa do número
  return (
    <g data-fio={id}>
      <rect
        x={x}
        y={y}
        width={larg}
        height={NOME_H}
        rx={5}
        fill={tema.corpo}
        stroke={
          estado === "apagar"
            ? tema.apagar
            : numero
              ? tema.tinta
              : ajustaCor(corNoTema(cor, tema), tema.corpo, 3)
        }
        strokeWidth={estado ? 2.4 : 1.4}
      />
      {numero && <rect x={x} y={y} width={caixa} height={NOME_H} rx={5} fill={tema.tinta} />}
      {numero && (
        <text
          x={x + caixa / 2}
          y={y + 11.8}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          fontFamily={LETRA_MONO}
          fill={tema.corpo}
        >
          {numero}
        </text>
      )}
      <text
        x={x + caixa + (larg - caixa) / 2}
        y={y + 11.8}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={700}
        fontFamily={LETRA_MONO}
        fill={tema.tinta}
      >
        {nome}
      </text>
    </g>
  );
});
// fioAtivo: cabo selecionado ou debaixo do ponteiro
const Etiqueta = React.memo(function Etiqueta({ e, tema, fioAtivo, apagar }) {
  return (
    <g>
      <title>{e.tudo}</title>
      <rect
        x={e.x}
        y={e.y}
        width={e.w}
        height={ETQ_H}
        rx={4}
        fill={tema.corpo}
        stroke={tema.tinta2}
        strokeWidth={0.8}
      />
      {e.grupos.map((g, k) => (
        <g key={k}>
          {g.nome && (
            <g data-fio={g.fio}>
              <rect
                x={e.x + g.x}
                y={e.y}
                width={g.larguraNome}
                height={ETQ_H}
                rx={4}
                fill={
                  tema.id === "pb"
                    ? tema.tinta2
                    : corNoTema(g.cor, tema) !== g.cor
                      ? corNoTema(g.cor, tema)
                      : ajustaCor(g.cor, "#FFFFFF", 4.5)
                }
              />
              <text
                x={e.x + g.x + 5}
                y={e.y + 11}
                fontSize={10}
                fontWeight={700}
                fontFamily={LETRA_MONO}
                fill={corNoTema(g.cor, tema) !== g.cor ? tema.fundo : "#FFFFFF"}
              >
                {g.nome}
              </text>
            </g>
          )}
          {g.destinos.map((t, i) => {
            const ativo = fioAtivo === t.fio;
            return (
              <text
                key={i}
                data-fio={t.fio}
                x={e.x + t.x}
                y={e.y + 11}
                fontSize={10}
                fontWeight={ativo ? 700 : 500}
                fontFamily={LETRA_MONO}
                fill={ativo ? (apagar ? tema.apagar : tema.realce) : tema.tinta}
                textDecoration={ativo ? "underline" : undefined}
              >
                {t.texto}
              </text>
            );
          })}
        </g>
      ))}
      {e.resto && (
        <text
          x={e.x + e.resto.x}
          y={e.y + 11}
          fontSize={10}
          fontWeight={700}
          fontFamily={LETRA_MONO}
          fill={tema.tinta2}
        >
          {e.resto.texto}
        </text>
      )}
      {fioAtivo && (
        <rect
          x={e.x - 1}
          y={e.y - 1}
          width={e.w + 2}
          height={ETQ_H + 2}
          rx={5}
          fill="none"
          stroke={apagar ? tema.apagar : tema.realce}
          strokeWidth={1.6}
          pointerEvents="none"
        />
      )}
    </g>
  );
});
// Pinos com pelo menos um cabo
const pinosLigados = (wires) => {
  const s = new Set();
  wires.forEach((w) => {
    s.add(`${w.srcNode}|${w.srcSide}|${w.srcIdx}`);
    s.add(`${w.dstNode}|${w.dstSide}|${w.dstIdx}`);
  });
  return s;
};
// O desenho inteiro como texto SVG, para as exportações e para a folha impressa. É desenhado pelas mesmas peças do
// ecrã, sem seleção nem realces; o React trata de escapar os textos.
//   modo: "lines" ou "tags"; fundo: "grelha" (com pontos, como no ecrã), "liso" ou nada; letras: com as letras
//   embebidas; margem: espaço à volta do desenho
// Com o tema a preto e branco, cada cabo leva o traço da sua família e o número que tem na tabela de ligações
function desenhoEmTexto({ nodes, wires, modo, tema, fundo, letras, margem = 20 }) {
  const numerados = tema.id === "pb" && modo !== "tags";
  const porId = new Map(nodes.map((n) => [n.id, n]));
  const cabos = numerados
    ? wires
        .map((w, i) => ({ ...w, nome: w.label, numero: String(i + 1) }))
        .filter((w) => porId.has(w.srcNode) && porId.has(w.dstNode))
        .map((w) => ({ ...w, label: `${w.numero} ${w.nome || ""}`.trim(), traco: tracoDoCabo(w, porId) }))
    : wires;
  const fios = modo === "tags" ? [] : dispoeFios(nodes, cabos);
  const etiquetas = modo === "tags" ? dispoeEtiquetas(nodes, wires) : [];
  const ligados = pinosLigados(wires);
  const [x0, y0, x1, y1] = limitesDoDesenho(nodes, fios, etiquetas);
  const M = margem;
  let vx = Math.floor(x0) - M,
    vy = Math.floor(y0) - M;
  let w = Math.ceil(x1) + M - vx,
    h = Math.ceil(y1) + M - vy;
  // tamanho mínimo, com o desenho ao centro
  if (w < 400) {
    vx -= Math.round((400 - w) / 2);
    w = 400;
  }
  if (h < 300) {
    vy -= Math.round((300 - h) / 2);
    h = 300;
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `${vx} ${vy} ${w} ${h}`);
  svg.setAttribute("width", w);
  svg.setAttribute("height", h);
  const raiz = ReactDOM.createRoot(svg);
  ReactDOM.flushSync(() =>
    raiz.render(
      <React.Fragment>
        {letras && <style>{letras + "text{font-variant-ligatures:none}"}</style>}
        {fundo === "grelha" && (
          <defs>
            <pattern id="grelha" width={18} height={18} patternUnits="userSpaceOnUse">
              <circle cx={9} cy={9} r={1.1} fill={tema.ponto} />
            </pattern>
          </defs>
        )}
        {fundo && <rect x={vx} y={vy} width={w} height={h} fill={tema.fundo} />}
        {fundo === "grelha" && <rect x={vx} y={vy} width={w} height={h} fill="url(#grelha)" />}
        {fios.map((f) => (
          <Fio key={f.w.id} id={f.w.id} d={f.d} cor={f.w.color} tema={tema} estado="" traco={f.w.traco} />
        ))}
        {nodes.map((n) => (
          <Bloco key={n.id} n={n} tema={tema} ligados={ligados} />
        ))}
        {fios.map(
          (f) =>
            f.nome && (
              <NomeDoFio
                key={f.w.id}
                id={f.w.id}
                nome={numerados ? f.w.nome : f.w.label}
                numero={f.w.numero}
                x={f.nome.caixa[0]}
                y={f.nome.caixa[1]}
                larg={f.nome.caixa[2] - f.nome.caixa[0]}
                cor={f.w.color}
                tema={tema}
                estado=""
              />
            ),
        )}
        {etiquetas.map((e) => (
          <Etiqueta key={e.chave} e={e} tema={tema} />
        ))}
      </React.Fragment>,
    ),
  );
  const texto = new XMLSerializer().serializeToString(svg);
  raiz.unmount();
  return { w, h, texto };
}

// ═══════════════════════════════════════════════════════════════════
// FOLHA IMPRESSA
// ═══════════════════════════════════════════════════════════════════
// As letras, o logótipo e os banners da escola estão no HTML da ferramenta: o bloco do embute_identidade.py
// («nexus-letras» e «nexus-identidade») e os sinais que faltam nessas letras, como a seta e o ohm («nx-sinais»)
function recursosDaPagina() {
  const ler = (id) => {
    const el = document.getElementById(id);
    return el ? el.textContent : "";
  };
  let d = {};
  try {
    d = JSON.parse(ler("nexus-identidade")) || {};
  } catch (e) {}
  const imagem = (v) =>
    typeof v === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : "";
  return {
    letras: ler("nexus-letras") + ler("nx-sinais"),
    imagens: { logotipo: imagem(d.logotipo), cabecalho: imagem(d.cabecalho), rodape: imagem(d.rodape) },
  };
}
// Componentes com o mesmo nome: «DHT22 (1)» e «DHT22 (2)», pela ordem em que foram colocados
function comNumeros(nodes) {
  const total = new Map(),
    vez = new Map();
  nodes.forEach((n) => total.set(n.name, (total.get(n.name) || 0) + 1));
  return nodes.map((n) => {
    if (total.get(n.name) === 1) return n;
    let k = vez.get(n.name) || 0;
    do k++;
    while (total.has(`${n.name} (${k})`)); // salta um número que alguém já tenha escrito no nome
    vez.set(n.name, k);
    return { ...n, name: `${n.name} (${k})` };
  });
}
// A secção e o comprimento só se imprimem quando alguém os alterou num cabo: os valores de partida não são do projeto
const medidasAlteradas = (wires) => ({
  seccao: wires.some((w) => w.awg && w.awg !== CABO_INICIAL.awg),
  comprimento: wires.some((w) => w.lengthCm > 0 && w.lengthCm !== CABO_INICIAL.lengthCm),
});
// Material com quantidades: os componentes iguais contam juntos; os cabos agrupam-se pela cor real e, se contar, pela secção
function listaDeMaterial(nodes, wires, comSeccao) {
  const conta = new Map();
  nodes.forEach((n) => {
    const k = JSON.stringify([n.cat || "Outro", n.name]);
    conta.set(k, (conta.get(k) || 0) + 1);
  });
  const componentes = [...conta]
    .map(([k, qt]) => {
      const [cat, nome] = JSON.parse(k);
      return { cat, nome, qt };
    })
    .sort((a, b) => a.cat.localeCompare(b.cat, "pt") || a.nome.localeCompare(b.nome, "pt"));
  const grupos = new Map();
  wires.forEach((w) => {
    const k = `${(comSeccao && w.awg) || ""}|${w.realColor || ""}`;
    if (!grupos.has(k)) grupos.set(k, { awg: w.awg, cor: w.realColor, qt: 0, cm: 0, semMedida: 0 });
    const g = grupos.get(k);
    g.qt++;
    if (w.lengthCm > 0) g.cm += w.lengthCm;
    else g.semMedida++;
  });
  const cabos = [...grupos.values()].sort(
    (a, b) => (comSeccao ? (b.awg || 0) - (a.awg || 0) : 0) || b.qt - a.qt,
  );
  return { componentes, cabos };
}
// O que um cabo leva, pelos pinos que liga (o nome e a cor podem ter sido mudados): «GND», «Alimentação», um sinal de
// barramento («SDA») ou nada, se for um sinal simples. familia: o barramento desse sinal
function conteudoDoCabo(w, porId) {
  const nome = generateTag(
    porId.get(w.srcNode),
    w.srcSide,
    w.srcIdx,
    porId.get(w.dstNode),
    w.dstSide,
    w.dstIdx,
  );
  const info = pinInfo(nome);
  if (info.supply === "GND") return { nome: "GND", familia: "gnd" };
  if (info.supply || /^PWR_/.test(nome)) return { nome: "Alimentação", familia: "alim" };
  const sinal = BUS_SIGNALS.find((b) => b[1] === info.signals[0]);
  return sinal
    ? { nome: sinal[1], familia: sinal[2] }
    : { nome: "", familia: { I2C: "i2c", SPI: "spi", UART: "uart" }[nome.split("_")[0]] || "sinal" };
}
// Legenda das cores dos cabos, pelo que cada uma quer dizer: [nome, [cores]]. As quatro cores que rodam pelos sinais
// simples não têm significado próprio e ficam juntas; uma cor escolhida à mão leva o nome do cabo
const ORDEM_LEGENDA = ["Alimentação", "GND", "SDA", "SCL", "TX", "RX", "MOSI", "MISO", "SCK", "CS"];
const COR_DO_SINAL = { Alimentação: "vcc", GND: "gnd" };
function legendaDosCabos(wires, porId) {
  const grupos = new Map();
  wires.forEach((w) => {
    const { nome } = conteudoDoCabo(w, porId);
    const daPaleta = WIRE_COLORS.find((c) => c.color === w.color);
    const rotulo = [...(w.label || "Sem nome")];
    const entrada =
      nome && daPaleta && daPaleta.id === (COR_DO_SINAL[nome] || nome.toLowerCase())
        ? nome
        : daPaleta && CORES_SINAL.includes(daPaleta.id)
          ? "Outros sinais"
          : rotulo.length > 28
            ? rotulo.slice(0, 27).join("") + "…"
            : rotulo.join("");
    if (!grupos.has(entrada)) grupos.set(entrada, new Set());
    grupos.get(entrada).add(w.color);
  });
  const lugar = ([nome]) => {
    const i = ORDEM_LEGENDA.indexOf(nome);
    return i >= 0 ? i : nome === "Outros sinais" ? 99 : 50;
  };
  return [...grupos].map(([nome, cores]) => [nome, [...cores]]).sort((a, b) => lugar(a) - lugar(b));
}
// A preto e branco, os cabos distinguem-se pelo traço, conforme o que levam, e pelo número da tabela de ligações
const TRACOS = [
  { id: "alim", nome: "Alimentação", larg: 4 },
  { id: "gnd", nome: "GND", larg: 1.6 },
  { id: "i2c", nome: "I2C", larg: 2.6, traco: "10 4.5" },
  { id: "spi", nome: "SPI", larg: 2.6, traco: "11 4 2.5 4" },
  { id: "uart", nome: "Série (TX, RX)", larg: 3, traco: "0.1 5.5", ponta: "round" },
  { id: "sinal", nome: "Outros sinais", larg: 4.4, oco: true },
];
const tracoDoCabo = (w, porId) => TRACOS.find((t) => t.id === conteudoDoCabo(w, porId).familia);
const textoAWG = (awg) => {
  const e = AWG_TABLE.find((a) => a.awg === awg);
  return e ? `AWG ${e.awg} (${num(e.mm2)} mm²)` : "—";
};
// Tamanho do desenho na primeira folha A4, em mm, com ela ao alto e ao baixo: serve para escolher a orientação em que o
// desenho fica maior
const QUADRO_MM = { alto: [182, 178], baixo: [203, 135] };
function melhorOrientacao(desenho) {
  const escala = ([w, h]) => Math.min(w / desenho.w, h / desenho.h);
  return escala(QUADRO_MM.baixo) > escala(QUADRO_MM.alto) * 1.02 ? "baixo" : "alto";
}
// Identificação: [campo, rótulo, nome para quem usa leitor de ecrã, carateres]. O «Visto» fica vazio, para assinar
const CAMPOS_DA_FOLHA = [
  ["aluno", "Aluno", "Nome do aluno", 80],
  ["numero", "N.º", "Número do aluno", 8],
  ["turma", "Turma", "Turma", 20],
  ["data", "Data", "Data", 20],
  ["disciplina", "Disciplina / UFCD", "Disciplina ou UFCD", 60],
  ["professor", "Professor", "Nome do professor", 60],
  ["visto", "Visto"],
];
const hojeTexto = () =>
  new Date().toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric" });

// As peças da folha, em HTML, para montaFolha() as repartir por páginas. Todo o texto do esquema passa por esc().
// desenhos: as variantes que vão na folha, cada uma [vista, cor] — "cabos" ou "etiquetas", "cores" ou "pb"
function pecasDaFolha({ nome, nodes, wires, desenhos }) {
  const { imagens } = recursosDaPagina();
  const geradoEm = new Date().toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const nos = comNumeros(nodes);
  const porId = new Map(nos.map((n) => [n.id, n]));
  const ponto = (cor) => `<i class="pt" style="background:${corSegura(cor, "#888888")}"></i>`;
  const amostra = (t) =>
    `<svg class="amostra" viewBox="0 0 34 8" aria-hidden="true"><path d="M1.5,4H32.5" fill="none" stroke="#000" stroke-width="${t.larg}"${t.traco ? ` stroke-dasharray="${t.traco}"` : ""}${t.ponta ? ` stroke-linecap="${t.ponta}"` : ""}/>${t.oco ? `<path d="M0,4H34" fill="none" stroke="#fff" stroke-width="${t.larg - 2}"/>` : ""}</svg>`;
  const corReal = (id) => {
    const c = REAL_WIRE_COLORS.find((x) => x.id === id);
    return c ? `${ponto(c.hex)} ${esc(c.label)}` : "—";
  };
  const banner = (tipo, alt, altura) =>
    imagens[tipo]
      ? `<img src="${esc(imagens[tipo])}" alt="${esc(alt)}" width="1568" height="${altura}">`
      : "";

  // ── Desenhos ──
  const orientacoes = {};
  const svgs = desenhos.map(([vista, cor]) => {
    const d = desenhoEmTexto({
      nodes: nos,
      wires,
      modo: vista === "etiquetas" ? "tags" : "lines",
      tema: cor === "pb" ? TEMAS.pb : TEMAS.papel,
      margem: 8,
    });
    orientacoes[vista] = orientacoes[vista] || melhorOrientacao(d);
    // a medida é a do quadro; o título diz o que é a quem usa leitor de ecrã
    const svg = d.texto
      .replace(/ width="[\d.]+" height="[\d.]+"/, ` role="img" aria-label="Desenho do esquema"`)
      .replace(/<svg /, `<svg data-vista="${vista}" `);
    return `<template data-peca="${vista}-${cor}">${svg}</template>`;
  });

  // ── Legendas: as cores (ou os traços) dos cabos do desenho e os tipos de pino presentes ──
  const cabosACores = legendaDosCabos(wires, porId)
    .map(([n, cores]) => `<span>${cores.slice(0, 4).map(ponto).join("")} ${esc(n)}</span>`)
    .join("");
  const tracoDe = new Map(wires.map((w) => [w.id, tracoDoCabo(w, porId)]));
  const usados = new Set(tracoDe.values());
  const cabosAPreto = TRACOS.filter((t) => usados.has(t))
    .map((t) => `<span>${amostra(t)} ${esc(t.nome)}</span>`)
    .join("");
  const tipos = new Set(nodes.flatMap((n) => [...(n.pinsLTypes || []), ...(n.pinsRTypes || [])]));
  const pinosACores = PIN_TYPES.filter((t) => tipos.has(t.id))
    .map((t) => `<span>${ponto(t.color)} ${esc(t.label)}</span>`)
    .join("");
  const legenda = (rotulo, itens, classe) =>
    itens ? `<p class="legenda ${classe || ""}"><b>${rotulo}:</b>${itens}</p>` : "";

  // ── Tabela de ligações ──
  const alt = medidasAlteradas(wires);
  // um nome de pino comprido pode mudar de linha a seguir a «_», «/» ou «-»; os outros ficam inteiros
  const pino = (id, lado, i) => {
    const n = porId.get(id);
    const p = (n && ((lado === "L" ? n.pinsL : n.pinsR) || [])[i]) || "?";
    return p.length > 14 ? [esc(p).replace(/([_/-])/g, "$1<wbr>"), "solto"] : [esc(p), "nq"];
  };
  const colunas = [
    ["#", "n", (w, i) => [i + 1, "n"]],
    [
      "Cabo",
      "",
      (w) => [
        `<span class="so-cores">${ponto(w.color)}</span><span class="so-pb">${amostra(tracoDe.get(w.id))}</span> ${esc(w.label) || "—"}`,
        (w.label || "").length > 16 ? "" : "nq",
      ],
    ],
    ["Origem", "", (w) => [`<b>${esc((porId.get(w.srcNode) || {}).name || "?")}</b>`, ""]],
    ["Pino", "", (w) => pino(w.srcNode, w.srcSide, w.srcIdx)],
    ["Destino", "", (w) => [`<b>${esc((porId.get(w.dstNode) || {}).name || "?")}</b>`, ""]],
    ["Pino", "", (w) => pino(w.dstNode, w.dstSide, w.dstIdx)],
    alt.seccao && ["Secção", "", (w) => [w.awg ? `AWG ${w.awg}` : "—", "nq"]],
    ["Cor real", "", (w) => [corReal(w.realColor), "nq"]],
    alt.comprimento && ["Comp.", "", (w) => [w.lengthCm > 0 ? `${num(w.lengthCm)} cm` : "—", "nq"]],
  ].filter(Boolean);
  const tabela = (id, cols, linhas, classe) =>
    `<table class="lista ${classe || ""}" id="${id}"><thead><tr>${cols.map(([t, c]) => `<th class="nq ${c}">${t}</th>`).join("")}</tr></thead><tbody>${linhas.map((l, i) => `<tr${i % 2 ? ' class="par"' : ""}>${l}</tr>`).join("")}</tbody></table>`;
  const celula = ([html, classe]) => `<td${classe ? ` class="${classe}"` : ""}>${html}</td>`;
  const ligacoes = wires.length
    ? `<h2>Tabela de ligações</h2>${tabela(
        "ligacoes",
        colunas,
        wires.map((w, i) => colunas.map(([, , f]) => celula(f(w, i))).join("")),
      )}`
    : "";

  // ── Material e avisos ──
  const { componentes, cabos } = listaDeMaterial(nodes, wires, alt.seccao);
  const comTabelaDeCabos = alt.seccao || alt.comprimento;
  const linhasDeMaterial = componentes.map((c) =>
    [
      [c.qt, "n"],
      [`<b>${esc(c.nome)}</b>`, ""],
      [esc(c.cat), ""],
    ]
      .map(celula)
      .join(""),
  );
  if (!componentes.length) linhasDeMaterial.push('<td colspan="3">Sem componentes.</td>');
  if (cabos.length && !comTabelaDeCabos)
    linhasDeMaterial.push(
      [
        [wires.length, "n"],
        [
          `<b>Cabos de ligação</b><span class="porcor">${cabos.map((c) => `<span>${c.qt} × ${corReal(c.cor)}</span>`).join("")}</span>`,
          "",
        ],
        ["Cabos", ""],
      ]
        .map(celula)
        .join(""),
    );
  const colunasDeCabos = [
    ["Qt.", "n", (c) => [c.qt, "n"]],
    alt.seccao && ["Cabo", "", (c) => [textoAWG(c.awg), "nq"]],
    ["Cor real", "", (c) => [corReal(c.cor), "nq"]],
    alt.comprimento && [
      "Comp. total",
      "",
      (c) => [
        (c.cm ? `${num(c.cm)} cm` : "—") + (c.cm && c.semMedida ? ` (${c.semMedida} sem medida)` : ""),
        "",
      ],
    ],
  ].filter(Boolean);
  // o mesmo conselho para vários componentes fica numa linha só
  const avisos = agrupaAvisos(calculaAvisos(nos, wires))
    .map((a) => `<li class="${a.severity}"><b>${esc(a.titulos.join(", "))}:</b> ${esc(a.msg)}</li>`)
    .join("");
  const resto =
    `<h2>Lista de material</h2>${tabela(
      "material",
      [
        ["Qt.", "n"],
        ["Componente", ""],
        ["Categoria", ""],
      ],
      linhasDeMaterial,
    )}` +
    (cabos.length && comTabelaDeCabos
      ? tabela(
          "material-cabos",
          colunasDeCabos,
          cabos.map((c) => colunasDeCabos.map(([, , f]) => celula(f(c))).join("")),
          "junta",
        )
      : "") +
    `<h2>Avisos e recomendações</h2>${avisos ? `<ul class="avisos">${avisos}</ul>` : '<p class="vazio">Sem avisos.</p>'}`;

  const sub = `${plural(nodes.length, "componente", "componentes")} · ${plural(wires.length, "ligação", "ligações")}`;
  const campo = ([id, rotulo, paraLeitor, max]) =>
    max
      ? `<label class="campo c-${id}"><span>${rotulo}</span><input data-campo="${id}" aria-label="${paraLeitor}" maxlength="${max}" autocomplete="off"></label>`
      : `<div class="campo c-${id}"><span>${rotulo}</span></div>`;
  const html =
    `<div class="pecas">` +
    `<header data-peca="cabecalho">${banner("cabecalho", "República Portuguesa — Educação, Ciência e Inovação · Escola Secundária/3 Prof. Dr. Flávio F. Pinto Resende, Cinfães", 196)}</header>` +
    `<div class="titulo" data-peca="titulo"><h1>Esquema de Ligações</h1><p class="sub">${esc(nome)}</p><p class="conta">${sub}</p></div>` +
    `<div class="id" data-peca="identificacao">${CAMPOS_DA_FOLHA.map(campo).join("")}</div>` +
    svgs.join("") +
    `<div class="legendas" data-peca="legenda-cores">${legenda("Cabos", cabosACores, "dos-cabos")}${legenda("Pinos", pinosACores)}</div>` +
    `<template data-peca="legenda-pb"><div class="legendas">${legenda("Cabos", cabosAPreto, "dos-cabos")}${wires.length ? '<p class="legenda numeros"><b>Números:</b><span>os da tabela de ligações</span></p>' : ""}${legenda("Pinos", '<span><i class="pt cheio"></i> com cabo</span><span><i class="pt livre"></i> livre</span>')}</div></template>` +
    `<template data-peca="cabeca"><div class="cabeca"><div><h1>Ligações e Material</h1><p class="sub">${esc(nome)}</p></div><p class="corrida"><b>Aluno</b><span class="l" data-campo="aluno"></span><b>N.º</b><span data-campo="numero"></span><b>Turma</b><span data-campo="turma"></span></p></div></template>` +
    `<div data-peca="ligacoes">${ligacoes}</div>` +
    `<div data-peca="resto">${resto}</div>` +
    `<footer data-peca="rodape">${banner("rodape", "Contactos da escola · Pessoas 2030 · Portugal 2030 · Cofinanciado pela União Europeia · Selo de conformidade EQAVET", 112)}<p>Nexus ESECCinfãesCTE · Esquemas de Ligação v${VERSAO} · ES/3 Prof. Dr. Flávio F. Pinto Resende · gerado em ${esc(geradoEm)}</p><p>Desenvolvido por Avelino A. Colaço<span class="pagina"> · <b></b></span></p></footer>` +
    `</div>`;
  return { html, orientacoes, colunas: !wires.length ? "" : comTabelaDeCabos ? "duas largas" : "duas" };
}

// Monta as folhas dentro de raiz (.nx-folhas), a partir das peças que lá estão. Mede o que cabe em cada página e reparte
// as tabelas entre linhas: assim, todas as páginas têm os banners, a identificação e o número da folha.
// Corre na janela da folha, no ficheiro «Esquema em HTML» e, na impressão pelo menu do navegador, na própria ferramenta.
// Vai como texto para as duas primeiras: por isso não pode usar nada que esteja fora dela.
//   op: { vista, orientacao, papel, cor, colunas, valores } — colunas: como se dividem as tabelas ao baixo ("duas", "duas
//   largas" ou ""); valores: o que está escrito na identificação
//   devolve { folhas, letra } — quantas são e o corpo da letra dos pinos no desenho, em pontos
function montaFolha(raiz, op) {
  const doc = raiz.ownerDocument;
  const mm = (96 / 25.4) * (op.papel === "a3" ? 1.2 : 1); // no A3, as medidas e a letra crescem 20 %
  // as peças guardam-se fora do documento: cada opção nova monta tudo outra vez a partir delas
  const pecas = raiz.nxPecas || (raiz.nxPecas = raiz.removeChild(raiz.querySelector(".pecas")));
  const copia = (nome) => {
    const p = pecas.querySelector(`[data-peca="${nome}"]`);
    const c = p.content ? doc.importNode(p.content.firstElementChild, true) : p.cloneNode(true);
    c.removeAttribute("data-peca");
    return c;
  };
  const caixa = (pai, classe) => {
    const e = doc.createElement("div");
    e.className = classe;
    return pai.appendChild(e);
  };
  raiz.className = `nx-folhas ${op.orientacao} ${op.papel} ${op.cor}`;
  raiz.textContent = "";
  const folhas = [];
  const novaFolha = (classe, antes) => {
    const f = doc.createElement("section");
    f.className = `folha ${classe}`;
    raiz.appendChild(f);
    ["cabecalho", ...antes].forEach((p) => f.appendChild(copia(p)));
    const corpo = caixa(f, "corpo");
    f.appendChild(copia("rodape"));
    folhas.push(f);
    return corpo;
  };

  // ── Primeira folha: o desenho ──
  const c1 = novaFolha("desenho", []);
  c1.appendChild(copia("titulo"));
  c1.appendChild(copia("identificacao"));
  const quadro = caixa(c1, "quadro");
  const svg = quadro.appendChild(copia(`${op.vista}-${op.cor}`));
  // a legenda leva até 14 cores de cabos e, ao baixo, só as que couberem por baixo da identificação; as outras contam-se
  const legendas = c1.appendChild(copia(`legenda-${op.cor}`));
  const entradas = [...legendas.querySelectorAll(".dos-cabos > span")];
  const cabe = () => legendas.scrollHeight <= legendas.clientHeight + 1;
  if (entradas.length > 1 && (entradas.length > 14 || !cabe())) {
    const mais = entradas[0].parentNode.appendChild(doc.createElement("span"));
    for (let n = Math.min(14, entradas.length - 1); n > 0; n--) {
      entradas.forEach((e, i) => (e.hidden = i >= n));
      mais.textContent = `e mais ${entradas.length - n}`;
      if (cabe()) break;
    }
  }

  // ── Folhas seguintes: as tabelas. Ao baixo, com a tabela de ligações à esquerda e o resto à direita ──
  const duas = op.orientacao === "baixo" && op.colunas;
  const corpos = [];
  const colunas = (qual) => {
    let k = 0;
    return () => {
      if (k === corpos.length) {
        const corpo = novaFolha(duas ? `tabelas ${op.colunas}` : "tabelas", ["cabeca"]);
        corpos.push(duas ? [caixa(corpo, "col"), caixa(corpo, "col")] : [corpo]);
      }
      return corpos[k++][qual];
    };
  };
  const seccoes = (nome) => {
    const r = [];
    let titulo = null;
    [...copia(nome).children].forEach((e) => {
      if (e.tagName === "H2") titulo = e;
      else {
        r.push({ titulo, corpo: e });
        titulo = null;
      }
    });
    return r;
  };
  // Enche colunas com as secções; quando uma fica cheia, passa à seguinte. As tabelas e as listas partem-se entre linhas,
  // com o cabeçalho da tabela repetido, e um título leva sempre duas linhas com ele
  const enche = (lista, proxima) => {
    let cx = proxima();
    const cheia = () => cx.scrollHeight > cx.clientHeight + 1;
    lista.forEach(({ titulo, corpo }) => {
      const emTabela = corpo.tagName === "TABLE";
      if (!emTabela && corpo.tagName !== "UL") {
        const vazia = !cx.firstChild;
        const novos = [titulo, corpo].filter(Boolean);
        novos.forEach((e) => cx.appendChild(e));
        if (cheia() && !vazia) {
          cx = proxima();
          novos.forEach((e) => cx.appendChild(e));
        }
        return;
      }
      const itens = [...(emTabela ? corpo.tBodies[0] : corpo).children];
      let feitos = 0,
        medida = false;
      while (feitos < itens.length) {
        const vazia = !cx.firstChild;
        const t = !feitos && titulo ? cx.appendChild(titulo) : null;
        const parte = corpo.cloneNode(false);
        let dentro = parte;
        if (emTabela) {
          parte.appendChild(corpo.tHead.cloneNode(true));
          dentro = parte.appendChild(doc.createElement("tbody"));
        }
        if (feitos) parte.removeAttribute("id");
        cx.appendChild(parte);
        const falta = itens.slice(feitos);
        falta.forEach((x) => dentro.appendChild(x));
        if (emTabela && !medida) {
          // as colunas ficam com a largura que pedem todas as linhas, igual em todas as partes da tabela
          const larguras = [...parte.tHead.rows[0].cells].map((x) => x.getBoundingClientRect().width);
          [parte, corpo].forEach((tab) => {
            tab.style.tableLayout = "fixed";
            [...tab.tHead.rows[0].cells].forEach((x, i) => (x.style.width = `${larguras[i]}px`));
          });
          medida = true;
        }
        let cabem = falta.length;
        if (cheia()) {
          let sim = 0,
            nao = falta.length;
          while (nao - sim > 1) {
            const meio = (sim + nao) >> 1;
            falta.forEach((x, i) => (x.hidden = i >= meio));
            if (cheia()) nao = meio;
            else sim = meio;
          }
          falta.forEach((x) => (x.hidden = false));
          cabem = falta.length - sim === 1 && sim > 2 ? sim - 1 : sim; // a última linha não vai sozinha
        }
        if (cabem < Math.min(2, falta.length) && !vazia) {
          parte.remove();
          if (t) t.remove();
          cx = proxima();
          continue;
        }
        cabem = Math.max(1, cabem); // uma linha maior do que a página fica nela, cortada
        falta.slice(cabem).forEach((x) => x.remove());
        feitos += cabem;
        if (feitos < itens.length) cx = proxima();
      }
    });
    return cx;
  };
  const fins = duas
    ? [enche(seccoes("ligacoes"), colunas(0)), enche(seccoes("resto"), colunas(1))]
    : [enche([...seccoes("ligacoes"), ...seccoes("resto")], colunas(0))];

  // ── Linhas para notas: no maior espaço que sobrar, sem gastar outra folha ──
  const sitios = fins.flatMap((fim, qual) => {
    const l = corpos.map((c) => c[qual]);
    return l.slice(l.indexOf(fim)).map((cx) => {
      const r = cx.getBoundingClientRect();
      const usado = cx.lastElementChild ? cx.lastElementChild.getBoundingClientRect().bottom : r.top;
      return { cx, linhas: Math.min(10, Math.floor(((r.bottom - usado) / mm - 11) / 8)) };
    });
  });
  const sitio = sitios.sort((a, b) => b.linhas - a.linhas)[0];
  if (sitio.linhas >= 3) {
    const h = doc.createElement("h2");
    h.textContent = "Notas";
    sitio.cx.appendChild(h);
    const notas = caixa(sitio.cx, "notas");
    for (let k = 0; k < sitio.linhas; k++) caixa(notas, "");
  }

  // ── Número de cada folha e identificação ──
  folhas.forEach((f, i) => {
    f.querySelector(".pagina b").textContent = `Folha ${i + 1} de ${folhas.length}`;
  });
  raiz.querySelectorAll("[data-campo]").forEach((e) => {
    const v = (op.valores || {})[e.getAttribute("data-campo")] || "";
    if (e.tagName === "INPUT") e.value = v;
    else e.textContent = v;
  });
  const vb = svg.viewBox.baseVal,
    r = svg.getBoundingClientRect();
  return { folhas: folhas.length, letra: 11 * 0.75 * Math.min(r.width / vb.width, r.height / vb.height) };
}

// Guião da janela da folha: as opções da barra, a identificação e o ajuste ao tamanho do ecrã. Também vai como texto
function guiaoDaFolha(montaFolha) {
  const corpo = document.body,
    raiz = document.querySelector(".nx-folhas"),
    pagina = document.getElementById("pagina"),
    resumo = document.getElementById("resumo"),
    dados = document.getElementById("dados");
  const inicial = JSON.parse(corpo.getAttribute("data-inicial")),
    projeto = corpo.getAttribute("data-projeto");
  const op = { ...inicial, papel: "a4", orientacao: inicial.orientacoes[inicial.vista] };
  let orientacaoEscolhida = false; // enquanto não for, cada vista abre na orientação em que o desenho fica maior
  const BOTOES = {
    cabos: "vista",
    etiquetas: "vista",
    alto: "orientacao",
    baixo: "orientacao",
    a4: "papel",
    a3: "papel",
    cores: "cor",
    pb: "cor",
  };
  // num telemóvel, ou com o A3, a folha reduz-se para caber na largura do ecrã. Reduz-se a imagem e não as medidas, para
  // o que se vê ser exatamente o que se imprime. Com os campos demasiado pequenos para lhes tocar, a identificação
  // escreve-se no formulário da barra
  const ajusta = () => {
    const ecra = document.documentElement.clientWidth;
    const largura =
      { a4: [210, 297], a3: [297, 420] }[op.papel][op.orientacao === "baixo" ? 1 : 0] * (96 / 25.4) + 16;
    const cabe = Math.min(1, ecra / largura);
    Object.assign(
      raiz.style,
      cabe < 1
        ? {
            width: `${largura}px`,
            transform: `scale(${cabe})`,
            marginBottom: `${(cabe - 1) * raiz.offsetHeight}px`, // o espaço que a redução deixa vazio por baixo
          }
        : { width: "", transform: "", marginBottom: "" },
    );
    const pequenos = 27 * (op.papel === "a3" ? 1.2 : 1) * cabe < 24; // um campo tem 27 px de altura no A4
    dados.hidden = !pequenos && !window.matchMedia("(pointer:coarse)").matches;
    raiz.querySelectorAll(".id").forEach((e) => (e.inert = pequenos));
  };
  // um nome comprido encolhe até caber no seu campo
  const encolhe = (campo) => {
    campo.style.fontSize = "";
    for (let t = 0.96; campo.scrollWidth > campo.clientWidth && t > 0.6; t -= 0.04)
      campo.style.fontSize = `${t}em`;
  };
  // o título é o nome que o navegador propõe para o PDF: «2.º B - 05 - Nome do aluno - Projeto - Esquema de Ligações»
  const nomeia = () => {
    const limpo = (x) => (op.valores[x] || "").trim();
    const numero = limpo("numero");
    const quem = [limpo("turma"), /^\d$/.test(numero) ? "0" + numero : numero, limpo("aluno")].filter(
      Boolean,
    );
    document.title = quem.length
      ? [...quem, projeto, "Esquema de Ligações"].join(" - ")
      : `Esquema de Ligações — ${projeto}`;
  };
  const monta = () => {
    raiz.style.transform = ""; // mede-se no tamanho verdadeiro
    const r = montaFolha(raiz, op);
    pagina.textContent = `@page{size:${op.papel.toUpperCase()} ${op.orientacao === "baixo" ? "landscape" : "portrait"};margin:0}`;
    Object.keys(BOTOES).forEach((id) =>
      document.getElementById(id).setAttribute("aria-pressed", String(op[BOTOES[id]] === id)),
    );
    raiz.querySelectorAll("input").forEach(encolhe);
    ajusta();
    const letra = r.letra.toFixed(1).replace(".", ",");
    resumo.textContent =
      `${r.folhas} ${r.folhas === 1 ? "folha" : "folhas"} ${op.papel.toUpperCase()} · letra do desenho: ${letra} pt` +
      (r.letra < 6 ? (op.papel === "a4" ? " (pequena; em A3 fica maior)" : " (pequena)") : "");
  };
  Object.keys(BOTOES).forEach((id) =>
    document.getElementById(id).addEventListener("click", () => {
      op[BOTOES[id]] = id;
      if (BOTOES[id] === "orientacao") orientacaoEscolhida = true;
      if (BOTOES[id] === "vista" && !orientacaoEscolhida) op.orientacao = inicial.orientacoes[id];
      if (BOTOES[id] === "cor") {
        try {
          localStorage.setItem("schema_folha", id); // fica para a próxima folha: depende da impressora, não do projeto
        } catch (e) {}
      }
      monta();
    }),
  );
  // o que se escreve num campo passa aos outros sítios onde ele aparece: a folha do desenho, as das tabelas e a barra
  document.addEventListener("input", (e) => {
    const qual = e.target.getAttribute("data-campo");
    if (!qual) return;
    op.valores[qual] = e.target.value;
    document.querySelectorAll(`[data-campo="${qual}"]`).forEach((x) => {
      if (x.tagName !== "INPUT") x.textContent = e.target.value;
      else if (x !== e.target) x.value = e.target.value;
    });
    raiz.querySelectorAll(`input[data-campo="${qual}"]`).forEach(encolhe);
    nomeia();
  });
  dados.querySelectorAll("input").forEach((e) => (e.value = op.valores[e.getAttribute("data-campo")] || ""));
  document.getElementById("imprimir").addEventListener("click", () => window.print());
  document.getElementById("fechar").addEventListener("click", () => window.close());
  window.addEventListener("resize", ajusta);
  monta();
  // a primeira montagem pode ter medido com a letra do sistema: repete-se quando as letras embebidas estiverem prontas
  if (document.fonts && document.fonts.load)
    Promise.all(
      [
        '500 12px "DM Sans"',
        '700 12px "DM Sans"',
        '500 12px "JetBrains Mono"',
        '700 12px "JetBrains Mono"',
      ].map((l) => document.fonts.load(l)),
    ).then(monta, () => {});
}

// Aspeto da folha, o do «Documento para assinar» do Professor. As regras estão todas dentro de .nx-folhas, para servirem
// também na página da ferramenta. --k: 1 no A4 e 1,2 no A3
const ESTILO_FOLHA = `.nx-folhas{--v1:#153C22;--v2:#1E5631;--tinta:#1F2A22;--tinta2:#454F48;--linha:#B9CDBF;--claro:#EAF2EC;--risca:#F4F9F5;--cab:#1E5631;--cabt:#fff;--k:1;--larg:210mm;--alto:297mm;font-family:${LETRA};color:var(--tinta);line-height:1.35;transform-origin:0 0}
.nx-folhas.pb{--v1:#000;--v2:#000;--tinta:#000;--tinta2:#333;--linha:#8C8C8C;--claro:#EDEDED;--risca:#F6F6F6;--cab:#DEDEDE;--cabt:#000}
.nx-folhas.baixo{--larg:297mm;--alto:210mm}
.nx-folhas.a3{--k:1.2;--larg:297mm;--alto:420mm}
.nx-folhas.a3.baixo{--larg:420mm;--alto:297mm}
.nx-folhas *{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.nx-folhas svg text{font-variant-ligatures:none}
.nx-folhas .folha{width:var(--larg);height:calc(var(--alto) - 1mm);margin:6mm auto;padding:12mm;font-size:calc(var(--k)*9pt);background:#fff;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.12)}
.nx-folhas header img,.nx-folhas footer img{display:block;width:calc(var(--k)*172mm);max-width:100%;height:auto;margin:0 auto}
.nx-folhas header{flex:none;padding-bottom:2.5mm}
.nx-folhas .corpo{flex:1 1 0;min-height:0;min-width:0;overflow:hidden}
.nx-folhas .titulo{text-align:center;flex:none}
.nx-folhas h1{font-size:1.55em;font-weight:800;color:var(--v1);line-height:1.2}
.nx-folhas .sub{font-size:1.25em;font-weight:700;color:var(--v2);line-height:1.25;overflow-wrap:anywhere}
.nx-folhas .conta{font-size:.92em;color:var(--tinta2)}
.nx-folhas h2{font-size:1.2em;font-weight:700;color:var(--v2);margin:1em 0 .45em}
.nx-folhas .corpo>h2:first-child,.nx-folhas .col>h2:first-child{margin-top:0}
.nx-folhas .desenho .corpo{display:flex;flex-direction:column}
.nx-folhas .id{display:flex;flex-wrap:wrap;flex:none;margin:2.5mm 0 2.5mm .3mm}
.nx-folhas .campo{display:flex;height:calc(var(--k)*7.2mm);margin:0 0 -.3mm -.3mm;border:.3mm solid var(--linha);flex:1 1 auto;min-width:0}
.nx-folhas .campo>span{flex:none;display:flex;align-items:center;padding:0 1.6mm;background:var(--claro);color:var(--v2);font-weight:700;white-space:nowrap;border-right:.3mm solid var(--linha)}
.nx-folhas .campo>input{flex:1 1 0;width:0;min-width:0;border:0;padding:0 1.6mm;background:transparent;font-family:inherit;font-weight:500;font-size:1em;color:var(--tinta)}
.nx-folhas .campo>input:focus{outline:2px solid #3F7D53;outline-offset:-2px}
.nx-folhas .c-aluno{width:48%}.nx-folhas .c-numero{width:12%}.nx-folhas .c-turma{width:18%}.nx-folhas .c-data{width:21%}
.nx-folhas .c-disciplina{width:42%}.nx-folhas .c-professor{width:36.5%}.nx-folhas .c-visto{width:21%}
.nx-folhas .quadro{position:relative;flex:1 1 0;min-height:0;border:.3mm solid #CFE3D4;border-radius:2mm}
.nx-folhas.pb .quadro{border-color:var(--linha)}
.nx-folhas .quadro svg{position:absolute;left:1.5mm;top:1.5mm;width:calc(100% - 3mm);height:calc(100% - 3mm)}
.nx-folhas .legendas{flex:none;padding-top:1.5mm}
.nx-folhas .legenda{font-size:.94em;display:flex;flex-wrap:wrap;gap:.3mm 3.6mm;margin-top:.6mm}
.nx-folhas .legenda b{color:var(--v2)}
.nx-folhas .legenda span,.nx-folhas .porcor span{white-space:nowrap}
.nx-folhas .pt{display:inline-block;width:.82em;height:.82em;border-radius:50%;border:.2mm solid rgba(0,0,0,.45);vertical-align:-.08em;margin-right:.1em}
.nx-folhas .pt.cheio{background:#000;border-color:#000}.nx-folhas .pt.livre{background:#fff;border:.35mm solid #000}
.nx-folhas .amostra{display:inline-block;width:3.4em;height:.8em;vertical-align:-.06em}
.nx-folhas.cores .so-pb,.nx-folhas.pb .so-cores,.nx-folhas.pb table .pt,.nx-folhas .pecas .so-pb{display:none}
.nx-folhas.baixo .desenho .corpo{display:grid;grid-template-columns:calc(var(--k)*62mm) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);column-gap:4mm}
.nx-folhas.baixo .quadro{grid-column:2;grid-row:1/-1}
.nx-folhas.baixo .desenho .campo{width:100%}
.nx-folhas.baixo .legendas{padding-top:0;overflow:hidden}
.nx-folhas.baixo .legenda{gap:.3mm 2.6mm;margin-bottom:1.6mm}
.nx-folhas.baixo .legenda b{flex:0 0 100%}
.nx-folhas .cabeca{flex:none;margin-bottom:2.5mm}
.nx-folhas .cabeca>div{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 1.6mm;text-align:center}
.nx-folhas .cabeca h1::after{content:":"}
.nx-folhas .corrida{display:flex;align-items:flex-end;gap:1.5mm;margin-top:1mm;height:calc(var(--k)*6mm);white-space:nowrap}
.nx-folhas .corrida b{color:var(--v2)}
.nx-folhas .corrida span{flex:0 0 calc(var(--k)*20mm);border-bottom:.25mm solid var(--linha);padding:0 1mm;min-height:1.4em;overflow:hidden;font-weight:500}
.nx-folhas .corrida .l{flex:1 1 0}
.nx-folhas.baixo .cabeca{display:flex;align-items:flex-end;gap:8mm}
.nx-folhas.baixo .cabeca>div{justify-content:flex-start;text-align:left;max-width:55%}
.nx-folhas.baixo .corrida{flex:1 1 0;margin-top:0}
.nx-folhas .tabelas.duas .corpo{display:grid;grid-template-columns:minmax(0,62fr) minmax(0,38fr);grid-template-rows:minmax(0,1fr);column-gap:6mm}
.nx-folhas .tabelas.largas .corpo{grid-template-columns:minmax(0,67fr) minmax(0,33fr);column-gap:5mm}
.nx-folhas .col{min-height:0;min-width:0;height:100%;overflow:hidden}
.nx-folhas table{border-collapse:collapse;width:100%;font-size:.95em}
.nx-folhas .junta{margin-top:2mm}
.nx-folhas th{background:var(--cab);color:var(--cabt);font-weight:700;text-align:left;padding:.8mm 1.5mm;border:.3mm solid var(--cab)}
.nx-folhas.pb th{border-color:var(--linha)}
.nx-folhas td{border:.3mm solid var(--linha);padding:.62mm 1.5mm;vertical-align:middle;overflow-wrap:break-word}
.nx-folhas .par td{background:var(--risca)}
.nx-folhas .nq{white-space:nowrap}
.nx-folhas .solto{overflow-wrap:anywhere}
.nx-folhas .n{width:8mm;text-align:center;font-variant-numeric:tabular-nums}
.nx-folhas .porcor{display:flex;flex-wrap:wrap;gap:0 2.6mm;font-weight:400}
.nx-folhas .avisos{list-style:none;font-size:.95em}
.nx-folhas .avisos li{border-left:1mm solid #1F4E79;background:#F1F5F9;padding:.8mm 2mm;margin-bottom:.9mm}
.nx-folhas .avisos .yellow{border-color:#B8860B;background:#FBF7EC}
.nx-folhas .avisos .red{border-color:#B42318;background:#FBF1F0}
.nx-folhas.pb .avisos li{border-color:#777;background:#F4F4F4}.nx-folhas.pb .avisos .yellow{border-color:#444}.nx-folhas.pb .avisos .red{border-color:#000}
.nx-folhas .notas div{border-bottom:.3mm solid #9DB5A3;height:calc(var(--k)*8mm)}
.nx-folhas.pb .notas div{border-color:#8C8C8C}
.nx-folhas footer{flex:none;padding-top:2.5mm;text-align:center;font-size:.82em;color:#595959;line-height:1.3}
.nx-folhas .pagina b{color:var(--v1)}
.nx-folhas .pecas{max-width:210mm;margin:6mm auto;padding:12mm;background:#fff;font-size:9pt}
@media print{.nx-folhas{transform:none!important;width:auto!important;margin:0!important}.nx-folhas .folha{margin:0;box-shadow:none;break-after:page;break-inside:avoid}.nx-folhas .folha:last-child{break-after:auto}.nx-folhas .campo>input:focus{outline:none;caret-color:transparent}.nx-folhas .pecas{margin:0;max-width:none}}`;

// Opções com que a folha abre: a vista do ecrã e, na cor, a última escolhida neste navegador
function opcoesDaFolha(modo) {
  let cor = "cores";
  try {
    if (localStorage.getItem("schema_folha") === "pb") cor = "pb";
  } catch (e) {}
  return { vista: modo === "tags" ? "etiquetas" : "cabos", cor, valores: { data: hojeTexto() } };
}
// As peças e as opções para imprimir pelo menu do navegador, só com o desenho que vai sair
function folhaNaPagina({ nodes, wires, projectName, wireMode }) {
  const op = opcoesDaFolha(wireMode);
  return { ...pecasDaFolha({ nome: projectName, nodes, wires, desenhos: [[op.vista, op.cor]] }), op };
}
// Folha completa (HTML autónomo), com os banners da escola. Abre numa janela com a origem do site: todo o texto do
// esquema passa por esc(), e a política de segurança da própria folha só deixa correr o guião dela
function geraFolha({ nome, nodes, wires, modo }) {
  const { letras } = recursosDaPagina();
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const nonce = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const { html, orientacoes, colunas } = pecasDaFolha({
    nome,
    nodes,
    wires,
    desenhos: [
      ["cabos", "cores"],
      ["cabos", "pb"],
      ["etiquetas", "cores"],
      ["etiquetas", "pb"],
    ],
  });
  const inicial = { ...opcoesDaFolha(modo), orientacoes, colunas };
  const campoDaBarra = ([id, , rotulo, max]) =>
    max
      ? `<label>${rotulo}<input data-campo="${id}" maxlength="${max}" autocomplete="off"${id === "numero" ? ' inputmode="numeric"' : ""}></label>`
      : "";
  const grupo = (rotulo, botoes) =>
    `<span class="grupo" role="group" aria-label="${rotulo}">${botoes.map(([id, t]) => `<button type="button" id="${id}">${t}</button>`).join("")}</span>`;
  return `<!DOCTYPE html><html lang="pt-PT"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'">
<title>Esquema de Ligações — ${esc(nome)}</title>
<style>${letras}</style>
<style id="pagina">@page{size:A4;margin:0}</style>
<style>body{margin:0;display:flow-root;background:#E9EDF2;font-family:${LETRA}}
.barra{position:sticky;top:0;z-index:5;background:#153C22;color:#fff;padding:10px 16px;display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap;font-size:13px}
.barra button{font:700 13px ${LETRA};border:1.5px solid #fff;border-radius:8px;padding:8px 14px;background:#fff;color:#153C22;cursor:pointer}
.barra .grupo{display:flex}
.barra .grupo button,.barra #fechar{background:transparent;color:#fff}
.barra .grupo button{padding:8px 12px;border-radius:0;margin-left:-1.5px}
.barra .grupo button:first-child{border-radius:8px 0 0 8px;margin-left:0}.barra .grupo button:last-child{border-radius:0 8px 8px 0}
.barra .grupo button[aria-pressed=true]{background:#EAF2EC;color:#153C22}
.barra button:focus-visible{outline:3px solid #FFD27A;outline-offset:2px;position:relative}
.barra #fechar{margin-left:auto}
.barra details{flex:1 1 100%}.barra [hidden]{display:none}
.barra summary{display:flex;align-items:center;min-height:44px;font-weight:700;cursor:pointer}
.barra summary::before{content:"";width:8px;height:8px;margin:0 12px 0 4px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(-45deg)}
.barra [open]>summary::before{transform:rotate(45deg)}
.barra summary:focus-visible{outline:3px solid #FFD27A;outline-offset:-2px;border-radius:8px}
.barra details>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 12px;padding:2px 0 8px}
.barra label{display:block;font-weight:600}
.barra label input{display:block;box-sizing:border-box;width:100%;height:44px;margin-top:3px;padding:0 10px;border:1.5px solid #fff;border-radius:8px;background:#fff;color:#1F2A22;font:500 16px ${LETRA}}
.barra label input:focus-visible{outline:3px solid #FFD27A;outline-offset:1px}
.barra p{margin:0;flex:1 1 100%;display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px}
.barra #resumo{font-weight:700}
@media (pointer:coarse){.barra button{min-height:44px}}
@media (max-width:760px){.barra{position:static;padding:10px 12px;gap:8px}.barra>*{order:2}.barra button{padding:0 10px}.barra #imprimir{flex:1 1 auto;order:0}.barra #fechar{order:1}.barra details{order:3}.barra p{order:4}.barra .grupo{flex:1 1 calc(50% - 8px)}.barra .grupo button{flex:1 1 0;padding:0 4px}}
@media print{body{background:#fff}.barra{display:none}}
${ESTILO_FOLHA}</style></head>
<body data-projeto="${esc(nome)}" data-inicial="${esc(JSON.stringify(inicial))}">
<section class="barra" aria-label="Opções da folha"><button type="button" id="imprimir">Imprimir ou guardar em PDF</button>
${grupo("Vista do desenho", [
  ["cabos", "Cabos"],
  ["etiquetas", "Etiquetas"],
])}
${grupo("Orientação da folha", [
  ["alto", "Ao alto"],
  ["baixo", "Ao baixo"],
])}
${grupo("Tamanho do papel", [
  ["a4", "A4"],
  ["a3", "A3"],
])}
${grupo("Cor", [
  ["cores", "A cores"],
  ["pb", "Preto e branco"],
])}
<button type="button" id="fechar">Fechar</button>
<details id="dados" hidden><summary>Preencher a identificação</summary><div>${CAMPOS_DA_FOLHA.map(campoDaBarra).join("")}</div></details>
<p><span>Preencha a identificação ou deixe-a em branco, para escrever à mão.</span><span id="resumo" role="status"></span></p></section>
<main class="nx-folhas">${html}</main>
<script nonce="${nonce}">(${guiaoDaFolha})(${montaFolha});<\/script></body></html>`;
}

// ═══════════════════════════════════════════════════════════════════
// PEÇAS DA INTERFACE (fora do componente principal, para não serem recriadas a cada alteração)
// ═══════════════════════════════════════════════════════════════════
// Aspeto: identidade CODEX 2026/2027, com a especificação comum ao Perfboard Designer (barra, faixa, painel, botões,
// janelas, avisos e folha). As cores são as variáveis --inst-* do tema do Nexus («inst-identidade», no HTML). Uma só
// cor de ação, o verde; o vermelho fica para apagar e para os erros. Texto com 12 px ou mais e contraste AA
const ESTILOS = `
.nx-app{--nx-letra:${LETRA};--nx-mono:${LETRA_MONO};--nx-sombra:0 4px 6px rgba(21,60,34,.06),0 10px 40px rgba(21,60,34,.2);height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden;background:var(--inst-painel);color:var(--inst-texto);font:400 14px/1.4 var(--nx-letra)}
.nx-app *{box-sizing:border-box}
.nx-app h2,.nx-app h3,.nx-app p,.nx-app ul,.nx-app dl,.nx-app dd{margin:0;padding:0}
:where(.nx-app) :where(button,input,select){font:inherit;color:inherit}
:where(.nx-app) :where(button){cursor:pointer}
:where(.nx-app) :where(button:disabled){cursor:default}
.nx-app :focus-visible{outline:3px solid var(--inst-verde-acento);outline-offset:2px}
.nx-app svg{flex:none}
.nx-app svg text{font-variant-ligatures:none}
.nx-app ::selection{background:#BFE0CA;color:var(--inst-verde-escuro)}
/* barra superior */
.nx-topo{flex:none;min-height:56px;display:flex;align-items:center;gap:10px;padding:0 16px;color:#fff;background:linear-gradient(135deg,var(--inst-verde) 0%,var(--inst-verde-escuro) 100%);position:relative}
.nx-topo :focus-visible{outline-color:#fff}
.nx-marca{flex:none;display:flex;align-items:center;gap:10px;margin-right:8px}
.nx-marca img{display:block;width:36px;height:36px;border-radius:10px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2)}
.nx-marca h1{margin:0;font-size:15px;font-weight:700;letter-spacing:-.01em;line-height:1.2}
.nx-marca p{font-size:12px;line-height:1.25;color:var(--inst-linha)}
.nx-titulo{flex:0 1 236px;min-width:64px;height:36px;padding:0 12px;border:1px solid rgba(255,255,255,.55);border-radius:9px;background:rgba(255,255,255,.1);color:#fff;font-size:14px;font-weight:600;text-overflow:ellipsis}
.nx-titulo::selection{background:#fff;color:var(--inst-verde-escuro)}
.nx-bt{flex:none;height:36px;display:inline-flex;align-items:center;gap:7px;padding:0 12px;border:1px solid rgba(255,255,255,.34);border-radius:9px;background:transparent;font-size:13px;font-weight:600;white-space:nowrap}
.nx-bt:hover,.nx-bt[aria-expanded=true]{background:rgba(255,255,255,.16)}
.nx-bt.principal{background:#fff;border-color:#fff;color:var(--inst-verde);font-weight:700}
.nx-bt.principal:hover{background:var(--inst-painel-2)}
.nx-espaco{flex:1 1 0}
.nx-ligacoes{flex:none;display:flex;gap:4px;margin-right:6px}
.nx-ligacoes a{padding:8px 10px;border-radius:9px;color:#fff;font-size:13px;font-weight:600;text-decoration:none}
.nx-ligacoes a:hover{background:rgba(255,255,255,.16)}
.nx-filete{flex:none;height:4px;background:linear-gradient(90deg,var(--inst-verde) 0 62%,var(--inst-verde-logotipo) 62% 88%,var(--inst-ambar) 88% 100%)}
/* menu «Ficheiro» (por cima dos avisos curtos) */
.nx-menu{position:relative;flex:none}
.nx-menu>div{position:absolute;z-index:1250;left:0;top:calc(100% + 8px);min-width:264px;padding:6px;background:#fff;color:var(--inst-texto);border:1px solid var(--inst-linha);border-radius:12px;box-shadow:var(--nx-sombra)}
.nx-menu>div>button,.nx-menu>div>a{display:flex;align-items:center;gap:10px;width:100%;min-height:38px;padding:6px 10px;border:0;border-radius:8px;background:none;color:var(--inst-texto);font-size:14px;font-weight:500;text-align:left;text-decoration:none}
.nx-menu>div>:hover{background:var(--inst-painel-2)}
.nx-menu>div :focus-visible{outline-color:var(--inst-verde-acento);outline-offset:-3px}
.nx-menu>div>hr{height:1px;margin:6px 0;border:0;background:var(--inst-linha)}
.nx-menu>div svg{color:var(--inst-verde)}
/* botões: claros, com contorno; o cheio é a ação principal; o de apagar é vermelho */
.nx-btn{flex:none;min-height:34px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;border:1.5px solid var(--inst-linha);border-radius:9px;background:#fff;color:var(--inst-verde);font-size:13px;font-weight:600;line-height:1.25;text-align:center;text-decoration:none;white-space:nowrap}
.nx-btn:hover:not(:disabled){border-color:var(--inst-verde);background:var(--inst-painel)}
.nx-btn.icone{padding:0;min-width:36px}
.nx-btn[aria-pressed=true],.nx-btn[aria-pressed=true]:hover{background:var(--inst-verde);border-color:var(--inst-verde);color:#fff}
.nx-btn.perigo{color:var(--inst-erro);border-color:var(--inst-erro-linha)}
.nx-btn.perigo:hover:not(:disabled){background:var(--inst-erro-claro);border-color:var(--inst-erro)}
.nx-btn.cheio,.nx-btn.cheio:hover{background:var(--inst-verde);border-color:var(--inst-verde);color:#fff;font-weight:700}
.nx-btn.cheio:hover{background:var(--inst-verde-escuro);border-color:var(--inst-verde-escuro)}
.nx-btn.perigo.cheio{background:var(--inst-erro);border-color:var(--inst-erro)}
.nx-btn.perigo.cheio:hover:not(:disabled){background:var(--inst-erro-escuro);border-color:var(--inst-erro-escuro)}
.nx-btn.largo{width:100%;min-height:36px}
.nx-btn:disabled{color:var(--inst-texto-sec);background:var(--inst-painel);border-color:var(--inst-linha)}
/* botões de ícone sem contorno: nas listas, nas janelas e nas ações rápidas */
.nx-ib{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:36px;min-height:34px;padding:0 6px;border:0;border-radius:9px;background:none;color:var(--inst-verde);font-size:13px;font-weight:600;white-space:nowrap}
.nx-ib:hover:not(:disabled){background:var(--inst-painel-2)}
.nx-ib.perigo{color:var(--inst-erro)}
.nx-ib.perigo:hover:not(:disabled){background:var(--inst-erro-claro)}
.nx-ib:disabled{color:var(--inst-texto-sec)}
/* faixa: vista e zoom */
.nx-faixa{flex:none;min-height:48px;display:flex;align-items:center;gap:14px;padding:6px 16px;background:#fff;border-bottom:1px solid var(--inst-linha)}
.nx-grupo{flex:none;display:flex;align-items:center;gap:8px}
.nx-grupo.fim{margin-left:auto;gap:6px}
.nx-rotulo{font-size:13px;font-weight:600;color:var(--inst-cinzento)}
.nx-seg{display:inline-flex;border:1.5px solid var(--inst-linha);border-radius:9px;background:#fff}
.nx-seg button{display:inline-flex;align-items:center;justify-content:center;min-height:31px;padding:0 12px;border:0;border-right:1.5px solid var(--inst-linha);border-radius:7px 0 0 7px;background:none;color:var(--inst-cinzento);font-size:13px;font-weight:600;white-space:nowrap}
.nx-seg button:last-child{border-right:0;border-radius:0 7px 7px 0}
.nx-seg button:hover{background:var(--inst-painel)}
.nx-seg button[aria-pressed=true]{background:var(--inst-verde);color:#fff}
.nx-seg svg{display:none}
.nx-zoom{min-width:58px;padding:0 4px;border-color:transparent;font-weight:700;font-variant-numeric:tabular-nums}
/* painel das ferramentas */
.nx-corpo{flex:1 1 0;min-height:0;display:flex;position:relative}
.nx-painel{flex:none;width:280px;overflow:hidden auto;overscroll-behavior:contain;padding:14px 10px 12px;display:flex;flex-direction:column;gap:14px;background:#fff;border-right:1px solid var(--inst-linha);scrollbar-width:thin;scrollbar-color:var(--inst-linha-forte) transparent}
.nx-painel>*{flex:none}
.nx-painel h2{display:flex;align-items:center;gap:6px;margin-bottom:7px;font-size:13px;font-weight:700;line-height:1.3;color:var(--inst-verde)}
.nx-painel h2 .n{font-weight:500;color:var(--inst-cinzento)}
.nx-ferr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
.nx-ferr button{position:relative;height:54px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 0 0;border:1.5px solid transparent;border-radius:10px;background:var(--inst-painel);font-size:12px;font-weight:600;letter-spacing:-.01em;white-space:nowrap}
.nx-ferr kbd{position:absolute;top:2px;right:6px;font:600 12px/1.3 var(--nx-letra);color:var(--inst-cinzento)}
.nx-ferr button:hover{border-color:var(--inst-linha-forte)}
.nx-ferr button[aria-pressed=true]{background:var(--inst-painel-2);border-color:var(--inst-verde);color:var(--inst-verde-escuro)}
.nx-opcoes{padding:10px 10px 11px;border:1px solid var(--inst-linha);border-radius:10px;background:var(--inst-painel)}
.nx-pilha{display:flex;flex-direction:column;gap:8px}
.nx-par{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.nx-par.tres{grid-template-columns:repeat(3,minmax(0,1fr))}
.nx-par.medidas{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
.nx-par .nx-btn{padding:0 6px}
.nx-par+.nx-par{margin-top:6px}
.nx-nota{font-size:12px;line-height:1.45;color:var(--inst-cinzento)}
.nx-nome{font-size:14px;font-weight:700;line-height:1.3;color:var(--inst-verde-escuro);overflow-wrap:anywhere}
/* campos */
.nx-campo{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:13px;font-weight:600}
.nx-app input[type=text]:not(.nx-titulo),.nx-app input[type=number],.nx-app input[type=search],.nx-app input[type=color],.nx-app select{width:100%;height:36px;padding:0 10px;border:1px solid var(--inst-texto-sec);border-radius:8px;background:#fff;color:var(--inst-texto);font-size:14px;font-weight:500}
/* menos margem nas listas, que já têm a da seta: a opção mais comprida cabe inteira */
.nx-app select{padding:0 2px 0 8px}
.nx-app input[type=color]{padding:3px;cursor:pointer}
.nx-app input:focus-visible,.nx-app select:focus-visible{outline-offset:0}
.nx-medida{display:flex;align-items:center;gap:6px}
.nx-medida i{min-width:22px;font-style:normal;font-size:12px;font-weight:400;color:var(--inst-cinzento)}
.nx-cores{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px 4px}
.nx-cores button,.nx-cores label{position:relative;display:flex;align-items:center;justify-content:center;height:26px;padding:0;border:1px solid rgba(0,0,0,.35);border-radius:8px;overflow:hidden;cursor:pointer}
.nx-cores button[aria-pressed=true],.nx-cores label.ativa{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--inst-verde)}
.nx-rotcor{display:flex;align-items:center;justify-content:space-between;gap:8px}
.nx-rotcor .auto{min-height:26px;padding:0 10px;border:1.5px solid var(--inst-linha);border-radius:999px;background:#fff;color:var(--inst-verde);font-size:12px;font-weight:600}
.nx-rotcor .auto:hover{border-color:var(--inst-verde)}
.nx-rotcor .auto[aria-pressed=true]{background:var(--inst-verde);border-color:var(--inst-verde);color:#fff}
.nx-cores .outra{border-color:var(--inst-texto-sec);background:#fff;color:var(--inst-verde)}
.nx-app .nx-cores .outra input{position:absolute;inset:-1px;width:calc(100% + 2px);height:calc(100% + 2px);opacity:0}
.nx-cores .outra:focus-within{outline:3px solid var(--inst-verde-acento);outline-offset:2px}
/* listas do painel */
.nx-lista{display:flex;flex-direction:column;gap:4px;list-style:none}
.nx-lista button{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:4px 8px;border:1px solid var(--inst-linha);border-radius:8px;background:#fff;font-size:13px;text-align:left}
.nx-lista button:hover{border-color:var(--inst-verde-acento);background:var(--inst-painel-2)}
.nx-lista b{font:700 12px var(--nx-mono);font-variant-ligatures:none}
.nx-lista span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.nx-bola{flex:none;width:12px;height:12px;border-radius:50%;border:1px solid rgba(0,0,0,.45)}
.nx-recado{padding:6px 9px;border-left:4px solid var(--inst-azul);border-radius:6px;background:var(--inst-azul-claro);color:var(--inst-azul-escuro);font-size:12px;line-height:1.45;overflow-wrap:anywhere}
button.nx-recado{display:block;width:100%;border-width:0 0 0 4px;font-family:inherit;font-weight:400;text-align:left;cursor:pointer}
button.nx-recado:hover{filter:brightness(.97)}
.nx-recado.yellow{border-color:var(--inst-ambar);background:var(--inst-ambar-claro);color:var(--inst-ambar-escuro)}
.nx-recado.red{border-color:var(--inst-erro);background:var(--inst-erro-claro);color:var(--inst-erro-escuro)}
.nx-detalhe{border-top:1px solid var(--inst-linha);padding-top:10px}
.nx-app summary{padding:3px 0;border-radius:4px;font-size:13px;font-weight:700;color:var(--inst-verde);cursor:pointer}
.nx-app summary::marker{font-size:12px}
.nx-legenda{display:grid;grid-template-columns:1fr 1fr;gap:5px 8px;margin-top:8px;font-size:13px}
.nx-legenda span{display:flex;align-items:center;gap:7px}
.nx-painel .nx-credito{margin-top:auto;padding-top:10px;border-top:1px solid var(--inst-linha);font-size:12px;line-height:1.45;color:var(--inst-cinzento)}
/* tela e barra de estado */
.nx-tela{flex:1 1 0;min-width:0;position:relative;overflow:hidden}
.nx-tela>svg{display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none}
.nx-app input.nx-renomear[type=text]{position:absolute;z-index:6;width:auto;height:auto;padding:0 6px;border:2px solid var(--inst-verde);background:#fff;font-weight:600;text-align:center;box-shadow:0 4px 14px rgba(21,60,34,.3)}
.nx-rapida{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:5;gap:2px;max-width:calc(100% - 20px);padding:4px;border:1px solid var(--inst-linha);border-radius:12px;background:#fff;box-shadow:var(--nx-sombra)}
.nx-rapida .nx-ib{overflow:hidden;text-overflow:ellipsis}
.nx-vazio{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(400px,calc(100% - 32px));padding:20px 22px;border:1px solid var(--inst-linha);border-radius:16px;background:#fff;text-align:center;box-shadow:var(--nx-sombra)}
.nx-vazio h2{margin-bottom:6px;font-size:17px;font-weight:700;letter-spacing:-.01em;color:var(--inst-verde)}
.nx-vazio p{margin-bottom:14px;color:var(--inst-cinzento)}
.nx-estado{flex:none;min-height:32px;display:flex;align-items:center;gap:20px;padding:0 16px;background:#fff;border-top:1px solid var(--inst-linha);font-size:13px;color:var(--inst-cinzento);white-space:nowrap}
.nx-estado>span{flex:none}
.nx-estado b{font-weight:700;color:var(--inst-verde-escuro)}
.nx-estado .dica{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.nx-estado i{font-style:normal}
.nx-estado .gravacao{margin-left:auto;font-weight:600;color:var(--inst-verde)}
.nx-estado .gravacao.falta{color:var(--inst-ambar-escuro)}
.nx-estado .gravacao.falta::before{content:"";display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;background:var(--inst-ambar)}
.nx-estado .credito{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
/* avisos curtos: em baixo, à direita; um erro é vermelho e fica mais tempo */
.nx-avisos{position:fixed;right:20px;bottom:50px;z-index:1200;max-width:min(420px,calc(100vw - 40px))}
.nx-aviso{display:flex;align-items:flex-start;gap:10px;padding:11px 16px;border-radius:12px;background:var(--inst-verde-acento);color:#fff;font-size:14px;font-weight:600;box-shadow:0 4px 20px rgba(0,0,0,.25);animation:nx-entra .18s ease-out}
.nx-aviso.nota{background:var(--inst-ambar-escuro)}
.nx-aviso.erro{background:var(--inst-erro)}
@keyframes nx-entra{from{transform:translateY(12px);opacity:0}}
/* janelas */
.nx-veu{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(21,60,34,.55);backdrop-filter:blur(4px)}
.nx-veu.topo{z-index:1100}
.nx-janela{width:min(460px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 4px 6px rgba(21,60,34,.06),0 10px 40px rgba(21,60,34,.3)}
.nx-janela:focus{outline:none}
.nx-janela.larga{width:min(820px,100%)}
.nx-janela>.cab{flex:none;display:flex;align-items:center;gap:12px;padding:16px 14px 12px 22px}
.nx-janela>.cab h2{flex:1;font-size:17px;font-weight:700;line-height:1.3;letter-spacing:-.01em;color:var(--inst-verde);overflow-wrap:anywhere}
.nx-janela>.cab .nx-ib{color:var(--inst-cinzento)}
.nx-janela>.miolo{flex:1 1 auto;min-height:0;overflow:auto;padding:2px 22px 18px;scrollbar-width:thin}
.nx-janela>.pe{flex:none;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;padding:12px 22px 16px;border-top:1px solid var(--inst-linha)}
.nx-janela>.pe .nx-btn{min-height:38px;padding:0 18px;font-size:14px}
.nx-janela>.pe .esquerda{margin-right:auto}
.nx-janela h3{font-size:13px;font-weight:700;color:var(--inst-verde)}
.nx-janela .texto{white-space:pre-line}
/* biblioteca */
.nx-procura{position:relative}
.nx-procura input::-webkit-search-cancel-button{filter:grayscale(1) brightness(.7)}
.nx-procura svg{position:absolute;left:10px;top:9px;color:var(--inst-cinzento);pointer-events:none}
.nx-app .nx-procura input[type=search]{padding-left:36px}
.nx-fichas{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.nx-fichas button{min-height:30px;padding:0 12px;border:1.5px solid var(--inst-linha);border-radius:999px;background:#fff;color:var(--inst-cinzento);font-weight:600;font-size:13px}
.nx-fichas button:hover{border-color:var(--inst-verde);background:var(--inst-painel)}
.nx-fichas button[aria-pressed=true]{background:var(--inst-verde);border-color:var(--inst-verde);color:#fff}
.nx-app .nx-cat{margin:14px 0 7px}
.nx-bib{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.nx-item{display:flex;align-items:stretch;border:1.5px solid var(--inst-linha);border-radius:10px;background:#fff;overflow:hidden}
.nx-item:hover{border-color:var(--inst-verde-acento)}
.nx-item>button:first-child{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:10px;min-height:50px;padding:6px 10px 6px 0;border:0;background:none;text-align:left}
.nx-item>button:first-child:hover{background:var(--inst-painel)}
.nx-item>button:focus-visible{outline-offset:-3px}
.nx-item .cor{align-self:stretch;width:8px;margin:-6px 0;flex:none}
.nx-item b{display:block;font-size:14px;font-weight:600;line-height:1.3}
.nx-item small{display:block;font-size:12px;color:var(--inst-cinzento)}
.nx-item .nx-ib{border-radius:0;border-left:1px solid var(--inst-linha)}
/* criador de componentes e editor de pinos */
.nx-criador{display:grid;grid-template-columns:minmax(0,1fr) minmax(200px,38%);gap:18px}
.nx-amostra{align-self:start;position:sticky;top:0;padding:10px;border:1px solid var(--inst-linha);border-radius:10px;background:var(--inst-painel);text-align:center}
.nx-amostra svg{display:block;width:100%;height:auto;max-height:46vh;margin:6px auto 0}
.nx-pinos{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.nx-pinos.um{grid-template-columns:1fr}
.nx-pinos h3{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.nx-linha{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,132px) auto;gap:5px;margin-bottom:5px}
.nx-linha>.nx-acoes{display:flex;gap:2px}
.nx-acoes .nx-ib{min-width:32px;padding:0}
.nx-app .nx-linha input[type=text]{font-family:var(--nx-mono);font-variant-ligatures:none}
.nx-app .nx-erro{color:var(--inst-erro);font-size:13px;font-weight:600}
/* projetos guardados e ajuda */
.nx-proj{display:flex;align-items:center;gap:6px;padding:4px 6px 4px 4px;border:1px solid var(--inst-linha);border-radius:10px}
.nx-proj:hover{border-color:var(--inst-verde-acento);background:var(--inst-painel)}
.nx-proj>button:first-child{flex:1 1 0;min-width:0;padding:6px 8px;border:0;border-radius:7px;background:none;text-align:left}
.nx-proj b{font-size:14px;font-weight:600;overflow-wrap:anywhere}
.nx-proj small{display:block;font-size:13px;color:var(--inst-cinzento)}
.nx-selo{display:inline-block;margin-left:8px;padding:0 8px;border:1px solid var(--inst-ambar-linha);border-radius:999px;background:var(--inst-ambar-claro);color:var(--inst-ambar-escuro);font-size:12px;font-style:normal;font-weight:600;white-space:nowrap}
.nx-ajuda{display:grid;grid-template-columns:1fr 1fr;gap:4px 26px}
.nx-ajuda h3{margin-bottom:5px}
.nx-ajuda dl{margin-bottom:14px;display:grid;grid-template-columns:auto 1fr;gap:5px 14px;align-items:baseline}
.nx-ajuda dt{font-weight:700;color:var(--inst-verde-escuro);white-space:nowrap}
/* barra de baixo e painel por cima da tela, em ecrãs estreitos */
.nx-fundo,.nx-cortina{display:none}
.nx-so-estreito,.nx-menu>div>.nx-so-medio{display:none!important}
@media (min-width:900px){.nx-painel.escondido{display:none}}
@media (max-width:1180px){.nx-ligacoes,.nx-estado .credito{display:none}.nx-menu>div>.nx-so-medio{display:flex!important}}
@media (max-width:1080px){.nx-faixa{gap:10px}.nx-faixa .nx-rotulo,.nx-estado .conta{display:none}}
@media (max-width:899px){
.nx-so-largo{display:none!important}.nx-so-estreito{display:inline-flex!important}
.nx-menu>div>.nx-so-estreito{display:flex!important}
/* o título fica só para os leitores de ecrã */
.nx-marca{margin-right:0;gap:0}.nx-marca>div{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.nx-topo,.nx-faixa{padding-left:12px;padding-right:12px}.nx-topo{gap:8px}
.nx-painel{position:absolute;z-index:20;left:0;top:0;bottom:0;width:min(296px,calc(100vw - 48px));box-shadow:6px 0 24px rgba(21,60,34,.25);transform:translateX(-110%);visibility:hidden;transition:transform .2s ease,visibility .2s}
.nx-painel.aberto{transform:none;visibility:visible}
.nx-cortina.aberta{display:block;position:absolute;inset:0;z-index:19;background:rgba(21,60,34,.45)}
.nx-fundo{flex:none;display:grid;grid-template-columns:repeat(5,1fr);background:#fff;border-top:1px solid var(--inst-linha);padding-bottom:env(safe-area-inset-bottom)}
.nx-fundo button{min-height:54px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:0;border:0;background:none;font-size:12px;font-weight:600;letter-spacing:-.01em;white-space:nowrap}
.nx-fundo button[aria-pressed=true]{background:var(--inst-painel-2);color:var(--inst-verde-escuro);box-shadow:inset 0 3px 0 var(--inst-verde)}
.nx-fundo button:focus-visible{outline-offset:-3px}
.nx-criador,.nx-pinos,.nx-ajuda{grid-template-columns:1fr}
.nx-amostra{position:static}
/* os avisos curtos sobem, para não taparem as ações sobre a seleção */
.nx-avisos{right:12px;left:12px;top:118px;bottom:auto;max-width:none}
}
@media (max-width:640px){
.nx-topo .nx-bt>span{display:none}
.nx-topo .nx-bt{padding:0;width:40px;justify-content:center}
.nx-topo .nx-menu .nx-bt svg+svg,.nx-topo .nx-menu .nx-bt span+svg{display:none}
.nx-titulo{flex:1 1 0;padding:0 10px}
.nx-espaco{display:none}
.nx-menu>div{left:auto;right:-48px}
.nx-faixa{gap:6px}
.nx-estado{gap:12px;padding:0 12px}
.nx-janela>.cab,.nx-janela>.miolo,.nx-janela>.pe{padding-left:16px;padding-right:16px}
.nx-janela>.pe .esquerda{display:none}
/* as categorias deslizam numa só linha */
.nx-fichas{flex-wrap:nowrap;overflow-x:auto;margin-left:-16px;margin-right:-16px;padding:3px 16px;scrollbar-width:none}
.nx-fichas button{flex:none}
}
@media (max-width:480px){.nx-seg svg{display:block}.nx-seg span{display:none}.nx-topo{gap:6px}.nx-estado .gravacao:not(.falta){display:none}}
@media (max-width:350px){.nx-marca img{display:none}}
@media (max-height:480px){.nx-topo{min-height:46px}.nx-faixa{min-height:42px;padding-top:3px;padding-bottom:3px}.nx-estado{display:none}.nx-vazio p{display:none}}
/* com o dedo, alvos de 44 px; 16 px nos campos, para o telemóvel não ampliar a página ao escrever */
@media (pointer:coarse){
.nx-btn,.nx-btn.largo,.nx-ib,.nx-bt,.nx-titulo,.nx-fichas button,.nx-lista button,.nx-ligacoes a,.nx-menu>div>button,.nx-menu>div>a{min-height:44px}
.nx-btn.icone,.nx-ib,.nx-topo .nx-bt{min-width:44px}
.nx-ligacoes a{display:inline-flex;align-items:center}
.nx-seg button{min-height:44px;min-width:44px}
.nx-ferr button{height:62px}
.nx-ferr kbd{display:none}
.nx-janela>.pe .nx-btn,.nx-rotcor .auto{min-height:44px}
.nx-cores{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.nx-cores button,.nx-cores label{height:44px}
.nx-app input[type=text]:not(.nx-titulo),.nx-app input[type=number],.nx-app input[type=search],.nx-app input[type=color],.nx-app select{height:44px;font-size:16px}
.nx-titulo{font-size:16px}
.nx-procura svg{top:13px}
.nx-linha{grid-template-columns:minmax(0,1fr) minmax(0,140px) auto}
.nx-linha>.nx-acoes .nx-ib{min-width:44px}
.nx-app summary{padding:13px 0}
.nx-painel{width:296px}
}
/* nos ecrãs estreitos, os botões de cada pino passam para a linha de baixo */
@media (max-width:640px){
.nx-linha{grid-template-columns:minmax(0,1fr) minmax(0,132px);margin-bottom:12px}
.nx-linha>.nx-acoes{grid-column:1/-1;justify-content:flex-end}
}
@media (prefers-reduced-motion:reduce){.nx-app *{animation:none!important;transition:none!important}}
/* impressão pelo menu do navegador: a folha monta-se ao lado da ferramenta, fora do ecrã, e é ela que se imprime */
.nx-impressao{position:absolute;left:-99999px;top:0}
@media print{#root{display:none}.nx-impressao{position:static}}
`;

// Ícones de traço, na mesma grelha de 24 px. Os das ações comuns são os do Perfboard Designer
const ICONES = {
  selecionar: "M6 3.5l11 9-5 .9 3 5.6-2 1-3-5.6-4 3.3z",
  ligar:
    "M7.3 17.5C15 17.5 9 6.5 16.7 6.5M5 15.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM19 4.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z",
  borracha: "M9 20h11M5.2 15.2l8.6-8.6a2 2 0 0 1 2.8 0l2.3 2.3a2 2 0 0 1 0 2.8L11.6 19H8zM10.5 9.9l5.1 5.1",
  mais: "M12 5v14M5 12h14",
  cima: "M12 19V5M6 11l6-6 6 6",
  baixo: "M12 5v14M6 13l6 6 6-6",
  virar: "M12 4v16M8 8.5L4 12l4 3.5M16 8.5l4 3.5-4 3.5M4.5 12H9M15 12h4.5",
  menos: "M5 12h14",
  anular: "M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3",
  refazer: "M16 5l4 4-4 4m4-4H10a5 5 0 0 0 0 10h3",
  lixo: "M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5",
  guardar: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  guardarComo: "M12 20H5V4h11l3 3v3M8 4v5h7V4M8 20v-6h4M17.5 13.5v7M14 17h7",
  abrir: "M3.5 19V6h6l2 2.5h9V19z",
  ficheiro: "M6 3.5h8l4 4v13H6zM14 3.5v4h4",
  novo: "M6 3.5h8l4 4v13H6zM14 3.5v4h4M12 11v6M9 14h6",
  imprimir: "M7 9V4h10v5M7 17H4.5v-7h15v7H17M7 14h10v6H7z",
  descarregar: "M12 4v11m-4-4l4 4 4-4M5 19h14",
  carregar: "M12 15V4m-4 4l4-4 4 4M5 19h14",
  codigo: "M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14",
  imagem:
    "M5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-11A1.5 1.5 0 0 1 5.5 5zM4 16l4.5-4.5 4 4 3-3L20 17M14.2 9a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0",
  procurar: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3L20 20",
  ajustar: "M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4M8.5 12h7M12 9v6",
  cabos: "M4 7.5h3.5c6 0 3 9 9 9H20M4 16.5h3.5c1.6 0 2.6-.6 3.3-1.6M13.2 9.1c.7-1 1.7-1.6 3.3-1.6H20",
  etiqueta: "M4 12.5V5a1 1 0 0 1 1-1h7.5l7.5 7.5-8.5 8.5zM8.3 8.3h.01",
  lua: "M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z",
  ajuda: "M9 9.2a3 3 0 1 1 5 2.2c-1.2 1-2 1.5-2 3M12 18v.01",
  painel:
    "M5 5h14a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 5 5zM9.5 5v14",
  lapis: "M5 19l1-4L16.5 4.5l3 3L9 18zM14 7l3 3",
  copiar: "M9 9h10v10H9zM15 9V5H5v10h4",
  fechar: "M6 6l12 12M18 6L6 18",
  seta: "M7 10l5 5 5-5",
  certo: "M5 12.5l4.5 4.5L19 7.5",
  alerta: "M12 4l9 15.5H3zM12 10v4M12 16.8h.01",
  manual: "M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.500 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13",
  nexus: "M4 11.5L12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5",
  placa: "M7 7h10v10H7zM10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5",
};
function Icone({ nome, t }) {
  const cheio = nome === "selecionar";
  return (
    <svg
      width={t || 18}
      height={t || 18}
      viewBox="0 0 24 24"
      fill={cheio ? "currentColor" : "none"}
      stroke={cheio ? "none" : "currentColor"}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONES[nome]} />
    </svg>
  );
}

// ─── Janela: o foco entra ao abrir, não sai dela com o Tab e volta ao sítio de onde veio ao fechar ───
const FOCAVEIS =
  "button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary,[tabindex='0']";
// rola: janela só de texto; o conteúdo recebe o foco, para se poder deslizar com o teclado
function Janela({ id, titulo, onClose, children, rodape, larga, pergunta, rola }) {
  const caixa = useRef(null);
  useEffect(() => {
    const antes = document.activeElement;
    let alvo = caixa.current.querySelector("[data-foco]") || caixa.current.querySelector(".miolo input");
    // num ecrã tátil, o teclado só abre sozinho nas janelas que servem para escrever um nome
    if (alvo && alvo.matches("input:not([data-foco=nome])") && matchMedia("(pointer:coarse)").matches)
      alvo = null;
    (alvo || caixa.current).focus();
    return () => {
      if (antes && antes !== document.body && document.contains(antes)) antes.focus();
    };
  }, []);
  const teclas = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation(); // fecha só a janela de cima
      onClose();
    } else if (e.key === "Tab") {
      const f = [...caixa.current.querySelectorAll(FOCAVEIS)].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  };
  return (
    <div
      className={"nx-veu" + (pergunta ? " topo" : "")}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={teclas}
    >
      <div
        ref={caixa}
        className={"nx-janela" + (larga ? " larga" : "")}
        role={pergunta ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={id + "-t"}
        aria-describedby={pergunta ? id + "-d" : undefined}
        data-janela={id}
        tabIndex={-1}
      >
        <div className="cab">
          <h2 id={id + "-t"}>{titulo}</h2>
          {!pergunta && (
            <button
              type="button"
              className="nx-ib"
              aria-label="Fechar a janela"
              title="Fechar (Escape)"
              onClick={onClose}
            >
              <Icone nome="fechar" />
            </button>
          )}
        </div>
        <div className="miolo" id={id + "-d"} tabIndex={rola ? 0 : undefined}>
          {children}
        </div>
        {rodape && <div className="pe">{rodape}</div>}
      </div>
    </div>
  );
}

// ─── Campos ───
function Campo({ rotulo, children }) {
  return (
    <label className="nx-campo">
      <span>{rotulo}</span>
      {children}
    </label>
  );
}
// Número com unidade. Enquanto se escreve mostra o que foi escrito; só passa para o esquema um valor válido, e ao
// sair do campo volta a aparecer o último valor aceite
function CampoNumero({ rotulo, unidade, valor, min, max, passo, onMuda, onFim }) {
  const [escrito, setEscrito] = useState(null);
  return (
    <Campo rotulo={rotulo}>
      <span className="nx-medida">
        <input
          type="number"
          min={min}
          max={max}
          step={passo || 1}
          inputMode="decimal"
          value={escrito === null ? (valor === undefined ? "" : String(valor)) : escrito}
          onChange={(e) => {
            setEscrito(e.target.value);
            const n = numero(e.target.value);
            if (n !== undefined && n >= min && n <= max) onMuda(n);
          }}
          onBlur={() => {
            setEscrito(null);
            if (onFim) onFim();
          }}
        />
        <i>{unidade}</i>
      </span>
    </Campo>
  );
}
// Visto branco ou escuro, conforme o que se vê melhor sobre a cor
const corDoVisto = (fundo) => (contraste(rgb("#FFFFFF"), rgb(fundo)) >= 3 ? "#FFFFFF" : "#153C22");
// Paleta dos cabos: as cores da legenda, uma cor à escolha e, se fizer sentido, a cor automática (cor = null)
function PaletaDeCores({ rotulo, cor, onCor, automatica }) {
  const daPaleta = WIRE_COLORS.some((c) => c.color === cor);
  return (
    <div className="nx-campo" role="group" aria-label={rotulo}>
      <div className="nx-rotcor">
        <span>{rotulo}</span>
        {automatica && (
          <button
            type="button"
            className="auto"
            aria-pressed={cor === null}
            title="A cor segue o tipo de ligação (GND, 5V, SDA…)"
            onClick={() => onCor(null)}
          >
            Automática
          </button>
        )}
      </div>
      <div className="nx-cores">
        {WIRE_COLORS.map((c) => (
          <button
            type="button"
            key={c.id}
            style={{ background: c.color, color: corDoVisto(c.color) }}
            aria-pressed={cor === c.color}
            aria-label={`Cor de ${c.label}`}
            title={c.label}
            data-cor={c.id}
            onClick={() => onCor(c.color, c)}
          >
            {cor === c.color && <Icone nome="certo" t={15} />}
          </button>
        ))}
        <label
          className={"outra" + (cor && !daPaleta ? " ativa" : "")}
          title="Outra cor"
          style={cor && !daPaleta ? { background: cor, color: corDoVisto(cor) } : undefined}
        >
          <Icone nome={cor && !daPaleta ? "certo" : "mais"} t={15} />
          <input
            type="color"
            aria-label="Outra cor"
            value={cor && /^#[0-9a-f]{6}$/i.test(cor) ? cor : "#1e5631"}
            onChange={(e) => onCor(e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
// Propriedades do cabo: as mesmas para o próximo cabo e para o cabo selecionado
function PropriedadesDoCabo({ cabo, onMuda, onFim, automatica }) {
  return (
    <div className="nx-pilha">
      <Campo rotulo="Secção">
        <select value={cabo.awg || ""} onChange={(e) => onMuda("awg", +e.target.value)}>
          {!cabo.awg && <option value="">—</option>}
          {AWG_TABLE.map((a) => (
            <option key={a.awg} value={a.awg}>
              {`AWG ${a.awg} (${num(a.mm2)} mm² · ${num(a.amps)} A)`}
            </option>
          ))}
        </select>
      </Campo>
      <div className="nx-par medidas">
        <Campo rotulo="Cor real">
          <select value={cabo.realColor || ""} onChange={(e) => onMuda("realColor", e.target.value)}>
            {(automatica || !cabo.realColor) && <option value="">{automatica ? "Automática" : "—"}</option>}
            {REAL_WIRE_COLORS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Campo>
        <CampoNumero
          rotulo="Comprimento"
          unidade="cm"
          min={0}
          max={100000}
          valor={cabo.lengthCm}
          onMuda={(v) => onMuda("lengthCm", v)}
          onFim={onFim}
        />
        <CampoNumero
          rotulo="Tensão"
          unidade="V"
          min={0}
          max={1000}
          passo={0.1}
          valor={cabo.voltageV}
          onMuda={(v) => onMuda("voltageV", v)}
          onFim={onFim}
        />
        <CampoNumero
          rotulo="Corrente"
          unidade="mA"
          min={0}
          max={100000}
          valor={cabo.currentMA}
          onMuda={(v) => onMuda("currentMA", v)}
          onFim={onFim}
        />
      </div>
    </div>
  );
}
// Lista de pinos de um lado, no criador de componentes e no editor de pinos.
// pinos: [{ nome, tipo }]; onNome, onTipo e onTira recebem a posição do pino
function ListaDePinos({ lado, pinos, onNome, onTipo, onTira, onMove, onJunta, onFim }) {
  const nomeLado = lado === "L" ? "esquerda" : "direita";
  // depois de mudar um pino de lugar, o foco acompanha-o, para se poder carregar várias vezes seguidas
  const caixa = useRef(null),
    segue = useRef(null);
  useEffect(() => {
    if (!segue.current || !caixa.current) return;
    const { i, acao } = segue.current;
    segue.current = null;
    const linha = caixa.current.querySelectorAll(".nx-linha")[i];
    const botao =
      linha &&
      (linha.querySelector(`[data-acao="${acao}"]:not(:disabled)`) ||
        linha.querySelector(".nx-acoes button:not(:disabled)"));
    if (botao) botao.focus();
  });
  const move = (i, passo, acao) => {
    segue.current = { i: i + passo, acao };
    onMove(i, passo);
  };
  return (
    <div data-lado={lado} ref={caixa}>
      <h3>
        {lado === "L" ? "Pinos à esquerda" : "Pinos à direita"}
        <button type="button" className="nx-btn" data-acao="juntar-pino" onClick={onJunta}>
          <Icone nome="mais" t={15} /> Pino
        </button>
      </h3>
      {pinos.length === 0 && <p className="nx-nota">Sem pinos deste lado.</p>}
      {pinos.map((p, i) => (
        <div className="nx-linha" key={i}>
          <input
            type="text"
            value={p.nome}
            maxLength={LIMITES.pino}
            aria-label={`Nome do pino ${i + 1} à ${nomeLado}`}
            onChange={(e) => onNome(i, e.target.value)}
            onBlur={onFim}
          />
          <select
            value={p.tipo}
            aria-label={`Tipo do pino ${i + 1} à ${nomeLado}`}
            onChange={(e) => onTipo(i, e.target.value)}
          >
            {PIN_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <span className="nx-acoes">
            <button
              type="button"
              className="nx-ib"
              aria-label={`Subir o pino ${p.nome || i + 1}, à ${nomeLado}`}
              title="Subir o pino"
              data-acao="subir-pino"
              disabled={i === 0}
              onClick={() => move(i, -1, "subir-pino")}
            >
              <Icone nome="cima" t={16} />
            </button>
            <button
              type="button"
              className="nx-ib"
              aria-label={`Descer o pino ${p.nome || i + 1}, à ${nomeLado}`}
              title="Descer o pino"
              data-acao="descer-pino"
              disabled={i === pinos.length - 1}
              onClick={() => move(i, 1, "descer-pino")}
            >
              <Icone nome="baixo" t={16} />
            </button>
            <button
              type="button"
              className="nx-ib perigo"
              aria-label={`Remover o pino ${p.nome || i + 1}`}
              title="Remover o pino"
              data-acao="remover-pino"
              onClick={() => onTira(i)}
            >
              <Icone nome="fechar" t={16} />
            </button>
          </span>
        </div>
      ))}
    </div>
  );
}
// ─── Menu da barra superior. itens: { nome, icone, tecla, faz } | { nome, icone, href } | null (separador) ───
function Menu({ rotulo, icone, itens, acao, titulo }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  useEffect(() => {
    if (!aberto) return;
    const primeiro = caixa.current.querySelector("[role=menuitem]");
    if (primeiro) primeiro.focus();
    const fora = (e) => {
      if (!caixa.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora, true);
    return () => document.removeEventListener("pointerdown", fora, true);
  }, [aberto]);
  const teclas = (e) => {
    if (!aberto) return;
    const f = [...caixa.current.querySelectorAll("[role=menuitem]")].filter((el) => el.offsetParent !== null);
    const i = f.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.stopPropagation();
      setAberto(false);
      caixa.current.querySelector("button").focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      f[(i + (e.key === "ArrowDown" ? 1 : f.length - 1)) % f.length].focus();
    } else if (e.key === "Tab") setAberto(false);
  };
  return (
    <div className="nx-menu" ref={caixa} onKeyDown={teclas}>
      <button
        type="button"
        className="nx-bt"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={titulo || rotulo}
        title={titulo}
        data-acao={acao}
        onClick={() => setAberto(!aberto)}
      >
        <Icone nome={icone} />
        <span>{rotulo}</span>
        <Icone nome="seta" t={14} />
      </button>
      {aberto && (
        <div role="menu" aria-label={titulo || rotulo}>
          {itens.map((it, i) =>
            !it ? (
              <hr key={i} />
            ) : it.href ? (
              <a
                key={i}
                role="menuitem"
                className={it.so}
                href={it.href}
                target={it.fora ? "_blank" : undefined}
                rel={it.fora ? "noopener" : undefined}
                onClick={() => setAberto(false)}
              >
                <Icone nome={it.icone} /> {it.nome}
              </a>
            ) : (
              <button
                type="button"
                key={i}
                role="menuitem"
                className={it.so}
                data-acao={it.acao}
                onClick={() => {
                  setAberto(false);
                  // o botão do menu recebe o foco, para a janela que se abrir o poder devolver ao fechar
                  caixa.current.querySelector("button").focus();
                  it.faz();
                }}
              >
                <Icone nome={it.icone} /> {it.nome}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// LIMITE DE ERRO — se o desenho do esquema falhar, aparece uma mensagem em vez do ecrã em branco
// ═══════════════════════════════════════════════════════════════════
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { erro: null };
  }
  static getDerivedStateFromError(erro) {
    return { erro };
  }
  componentDidMount() {
    // a aplicação arrancou: o HTML deixa de mostrar a mensagem de falha no arranque
    const raiz = document.getElementById("root");
    if (raiz) raiz.setAttribute("data-ok", "1");
  }
  componentDidCatch(erro, info) {
    console.error("Esquemas de Ligação — erro ao desenhar o esquema:", erro, info);
    setTimeout(() => this.forceUpdate(), 80); // a cópia automática é gravada ao sair: volta a ver se existe
  }
  render() {
    if (!this.state.erro) return this.props.children;
    let auto = null;
    try {
      auto = localStorage.getItem(CHAVE_AUTO);
    } catch (e) {}
    return (
      <div className="nx-app">
        <style>{ESTILOS}</style>
        <div className="nx-veu">
          <div className="nx-janela" role="alert">
            <div className="cab">
              <h2>O programa encontrou um erro</h2>
            </div>
            <div className="miolo">
              <p>
                O esquema que estava aberto não pôde ser desenhado. Os projetos guardados no navegador não
                foram alterados
                {auto ? " e existe uma cópia automática do trabalho." : "."}
              </p>
              {auto && (
                <p className="nx-nota" style={{ marginTop: 8 }}>
                  Depois de recomeçar, está também em «Abrir», com a indicação «Cópia automática».
                </p>
              )}
            </div>
            <div className="pe">
              {auto && (
                <button
                  type="button"
                  className="nx-btn"
                  onClick={() =>
                    descarrega(new Blob([auto], { type: "application/json" }), "copia_automatica.schema.json")
                  }
                >
                  <Icone nome="descarregar" /> Descarregar a cópia automática
                </button>
              )}
              <button type="button" className="nx-btn cheio" onClick={() => this.setState({ erro: null })}>
                Recomeçar com a tela vazia
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
// Descarregar um ficheiro; o endereço temporário é libertado depois
function descarrega(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ═══════════════════════════════════════════════════════════════════
// JANELAS DA APLICAÇÃO
// ═══════════════════════════════════════════════════════════════════
// ─── Biblioteca: procura por nome, categoria, pino ou palavra relacionada («temperatura», «SDA») ───
function Biblioteca({ itens, pessoais, inicial, onEscolhe, onApaga, onCria, onClose }) {
  const [procura, setProcura] = useState(inicial || "");
  const [cat, setCat] = useState(null);
  const categorias = useMemo(() => [...new Set(itens.map((l) => l.cat))], [itens]);
  const indice = useMemo(
    () =>
      itens.map((l) => ({
        l,
        nome: semAcentos(l.name),
        tudo: semAcentos([l.name, l.cat, l.procura, ...(l.pinsL || []), ...(l.pinsR || [])].join(" ")),
      })),
    [itens],
  );
  const palavras = semAcentos(procura).split(/\s+/).filter(Boolean);
  const noNome = (x) => palavras.every((p) => x.nome.includes(p));
  let vistos = indice.filter((x) => (!cat || x.l.cat === cat) && palavras.every((p) => x.tudo.includes(p)));
  // ao procurar, primeiro os que têm as palavras no nome
  if (palavras.length) vistos = [...vistos.filter(noNome), ...vistos.filter((x) => !noNome(x))];
  // sem procura: as placas todas juntas e, depois, os componentes por categoria
  const ePlaca = (x) => MCU_CATS.includes(x.l.cat);
  const grupos = palavras.length
    ? [[null, vistos]]
    : [
        ["Placas", vistos.filter(ePlaca)],
        ...categorias.map((c) => [c, vistos.filter((x) => x.l.cat === c && !ePlaca(x))]),
      ];
  const nPinos = (l) => (l.pinsL || []).length + (l.pinsR || []).length;
  return (
    <Janela
      id="biblioteca"
      titulo="Adicionar componente"
      larga
      onClose={onClose}
      rodape={
        <>
          <span className="nx-nota esquerda">Não está na lista?</span>
          <button type="button" className="nx-btn" data-acao="criar-placa" onClick={() => onCria("mcu")}>
            Criar placa
          </button>
          <button
            type="button"
            className="nx-btn"
            data-acao="criar-componente"
            onClick={() => onCria("comp")}
          >
            Criar componente
          </button>
        </>
      }
    >
      <div className="nx-procura">
        <Icone nome="procurar" />
        <input
          type="search"
          data-foco="1"
          value={procura}
          placeholder="Procurar por nome, categoria ou pino"
          aria-label="Procurar na biblioteca"
          onChange={(e) => setProcura(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !vistos.length) return;
            e.preventDefault(); // ao fechar, o foco volta ao botão «Adicionar»: o Enter não o pode voltar a carregar
            onEscolhe(vistos[0].l);
          }}
        />
      </div>
      <div className="nx-fichas" role="group" aria-label="Categorias">
        {[null, ...categorias].map((c) => (
          <button type="button" key={c || "todas"} aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c || "Todas"}
          </button>
        ))}
      </div>
      {grupos.map(
        ([nomeGrupo, lista]) =>
          lista.length > 0 && (
            <section key={nomeGrupo || "resultado"} aria-label={nomeGrupo || "Resultados"}>
              <h3 className="nx-cat">
                {nomeGrupo || `${lista.length} ${lista.length === 1 ? "resultado" : "resultados"}`}
              </h3>
              <div className="nx-bib">
                {lista.map(({ l }) => (
                  <div className="nx-item" key={l.id} data-item={l.id}>
                    <button
                      type="button"
                      title={"Pinos: " + [...(l.pinsL || []), ...(l.pinsR || [])].join(", ")}
                      onClick={() => onEscolhe(l)}
                    >
                      <span className="cor" style={{ background: l.color }} />
                      <span>
                        <b>{l.name}</b>
                        <small>{`${nPinos(l)} ${nPinos(l) === 1 ? "pino" : "pinos"}${palavras.length || MCU_CATS.includes(l.cat) ? " · " + l.cat : ""}`}</small>
                      </span>
                    </button>
                    {pessoais.has(l.id) && (
                      <button
                        type="button"
                        className="nx-ib perigo"
                        aria-label={`Apagar ${l.name} da biblioteca`}
                        title="Apagar da biblioteca"
                        data-acao="apagar-da-biblioteca"
                        onClick={() => onApaga(l)}
                      >
                        <Icone nome="lixo" t={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ),
      )}
      {vistos.length === 0 && (
        <div className="nx-pilha" style={{ padding: "18px 0", textAlign: "center", alignItems: "center" }}>
          <p>Não há nenhum componente com essas palavras{cat ? ` em «${cat}»` : ""}.</p>
          <button type="button" className="nx-btn" onClick={() => onCria("comp", procura.trim())}>
            <Icone nome="mais" /> Criar um componente novo
          </button>
        </div>
      )}
    </Janela>
  );
}
// ─── Criador de placas e componentes, com o desenho ao lado ───
const PINOS_DE_PARTIDA = {
  mcu: {
    L: [
      ["D0", "digital"],
      ["D1", "digital"],
      ["D2", "digital"],
      ["D3", "digital"],
      ["GND", "gnd"],
    ],
    R: [
      ["5V", "power"],
      ["A0", "analog"],
      ["A1", "analog"],
      ["A2", "analog"],
      ["GND", "gnd"],
    ],
  },
  comp: {
    L: [
      ["VCC", "power"],
      ["GND", "gnd"],
      ["SDA", "i2c"],
      ["SCL", "i2c"],
    ],
    R: [],
  },
};
const SEM_LIGACOES = new Set();
// a mesma lista com dois lugares trocados
const trocaLugar = (lista, i, j) => {
  const copia = [...lista];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return copia;
};
function Criador({ tipo, nomeInicial, categorias, onGuarda, onClose }) {
  const [nome, setNome] = useState(nomeInicial || "");
  const [cat, setCat] = useState("Personalizado");
  const [cor, setCor] = useState(tipo === "mcu" ? "#1f4e79" : "#3f7d53");
  const [lados, setLados] = useState(() => {
    const p = (l) => PINOS_DE_PARTIDA[tipo][l].map(([n, t]) => ({ nome: n, tipo: t }));
    return { L: p("L"), R: p("R") };
  });
  const [erro, setErro] = useState("");
  const muda = (l, f) => setLados((s) => ({ ...s, [l]: f(s[l]) }));
  const troca = (l, i, novo) => muda(l, (ps) => ps.map((p, j) => (j === i ? { ...p, ...novo } : p)));
  const item = useMemo(
    () =>
      normalizaItem({
        name: nome.trim() || (tipo === "mcu" ? "Nova placa" : "Novo componente"),
        cat: cat.trim() || "Personalizado",
        color: cor,
        pinsL: lados.L.map((p) => p.nome),
        pinsR: lados.R.map((p) => p.nome),
        pinsLTypes: lados.L.map((p) => p.tipo),
        pinsRTypes: lados.R.map((p) => p.tipo),
      }),
    [nome, cat, cor, lados, tipo],
  );
  const guarda = () => {
    if (!nome.trim()) setErro("Escreva o nome.");
    else if (!lados.L.length && !lados.R.length) setErro("Junte pelo menos um pino.");
    else onGuarda(tipo, { id: `custom_${Date.now()}`, ...item });
  };
  const w = getBlockWidth(item),
    h = getBlockHeight(item);
  return (
    <Janela
      id="criador"
      titulo={tipo === "mcu" ? "Criar placa" : "Criar componente"}
      larga
      onClose={onClose}
      rodape={
        <>
          {erro && (
            <span className="nx-erro" role="alert" style={{ marginRight: "auto", alignSelf: "center" }}>
              {erro}
            </span>
          )}
          <button type="button" className="nx-btn" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="nx-btn cheio" data-acao="guardar-componente" onClick={guarda}>
            <Icone nome="guardar" /> Guardar na biblioteca
          </button>
        </>
      }
    >
      <div className="nx-criador">
        <div className="nx-pilha" style={{ gap: 14 }}>
          <Campo rotulo="Nome">
            <input
              type="text"
              data-foco="nome"
              value={nome}
              maxLength={LIMITES.nome}
              placeholder={tipo === "mcu" ? "Ex.: XIAO nRF52840" : "Ex.: Sensor de luz LDR"}
              onChange={(e) => {
                setNome(e.target.value);
                setErro("");
              }}
            />
          </Campo>
          <div className="nx-par">
            <Campo rotulo="Categoria">
              <input
                type="text"
                list="nx-categorias"
                value={cat}
                maxLength={LIMITES.categoria}
                onChange={(e) => setCat(e.target.value)}
              />
            </Campo>
            <Campo rotulo="Cor">
              <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} />
            </Campo>
          </div>
          <datalist id="nx-categorias">
            {categorias.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <div className="nx-pinos um">
            {["L", "R"].map((l) => (
              <ListaDePinos
                key={l}
                lado={l}
                pinos={lados[l]}
                onNome={(i, v) => troca(l, i, { nome: v })}
                onTipo={(i, v) => troca(l, i, { tipo: v })}
                onTira={(i) => muda(l, (ps) => ps.filter((_, j) => j !== i))}
                onMove={(i, passo) => muda(l, (ps) => trocaLugar(ps, i, i + passo))}
                onJunta={() => muda(l, (ps) => [...ps, { nome: "Pino", tipo: "digital" }])}
              />
            ))}
          </div>
        </div>
        <div className="nx-amostra">
          <span className="nx-rotulo">Como vai ficar</span>
          <svg viewBox={`-14 -10 ${w + 28} ${h + 20}`} style={{ maxWidth: w + 28 }} aria-hidden="true">
            <Bloco n={{ ...item, id: "amostra", x: 0, y: 0 }} tema={TEMAS.clara} ligados={SEM_LIGACOES} />
          </svg>
        </div>
      </div>
    </Janela>
  );
}
// ─── Editor de pinos de um componente colocado no esquema ───
function EditorDePinos({ no, onNome, onTipo, onTira, onMove, onJunta, onFim, onClose }) {
  const pinos = (l) =>
    ((l === "L" ? no.pinsL : no.pinsR) || []).map((p, i) => ({
      nome: p,
      tipo: ((l === "L" ? no.pinsLTypes : no.pinsRTypes) || [])[i] || "other",
    }));
  return (
    <Janela
      id="pinos"
      titulo={`Editar pinos — ${no.name}`}
      larga
      onClose={onClose}
      rodape={
        <button type="button" className="nx-btn cheio" data-acao="fechar-pinos" onClick={onClose}>
          <Icone nome="certo" /> Concluir
        </button>
      }
    >
      <p className="nx-nota" style={{ marginBottom: 12 }}>
        Só muda este componente no esquema; a biblioteca fica como está. Remover um pino apaga os cabos desse
        pino; ao mudar um pino de lugar, os cabos acompanham-no.
      </p>
      <div className="nx-pinos">
        {["L", "R"].map((l) => (
          <ListaDePinos
            key={l}
            lado={l}
            pinos={pinos(l)}
            onNome={(i, v) => onNome(l, i, v)}
            onTipo={(i, v) => onTipo(l, i, v)}
            onTira={(i) => onTira(l, i)}
            onMove={(i, passo) => onMove(l, i, passo)}
            onJunta={() => onJunta(l)}
            onFim={onFim}
          />
        ))}
      </div>
    </Janela>
  );
}
// ─── Guardar como ───
function GuardarComo({ nome, onGuarda, onClose }) {
  const [texto, setTexto] = useState(nome);
  return (
    <Janela
      id="guardar"
      titulo="Guardar como"
      onClose={onClose}
      rodape={
        <>
          <button type="button" className="nx-btn" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="nx-btn cheio"
            data-acao="confirmar-guardar"
            onClick={() => onGuarda(texto)}
          >
            <Icone nome="guardar" /> Guardar
          </button>
        </>
      }
    >
      <Campo rotulo="Nome do projeto">
        <input
          type="text"
          data-foco="nome"
          value={texto}
          maxLength={LIMITES.nome}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            onGuarda(texto);
          }}
        />
      </Campo>
      <p className="nx-nota" style={{ marginTop: 10 }}>
        O projeto fica neste navegador e neste computador. Para o levar para outro, use «Ficheiro»,
        «Descarregar projeto».
      </p>
    </Janela>
  );
}
// ─── Abrir: projetos guardados no navegador ou um ficheiro do computador ───
function AbrirProjeto({ projetos, onAbre, onApaga, onFicheiro, onClose }) {
  return (
    <Janela
      id="abrir"
      titulo="Abrir projeto"
      onClose={onClose}
      rodape={
        <button type="button" className="nx-btn" onClick={onFicheiro}>
          <Icone nome="carregar" /> Abrir ficheiro do computador
        </button>
      }
    >
      {projetos.length === 0 ? (
        <p style={{ padding: "14px 0", textAlign: "center" }}>
          Ainda não há projetos guardados neste navegador.
        </p>
      ) : (
        <div className="nx-pilha">
          {projetos.map((p) => (
            <div className="nx-proj" key={p.key} data-projeto={p.key}>
              <button
                type="button"
                data-foco={p === projetos[0] ? "1" : undefined}
                onClick={() => onAbre(p.key)}
              >
                <b>{p.name}</b> {p.copia && <i className="nx-selo">{p.copia}</i>}
                <small>
                  {`${p.count} ${p.count === 1 ? "componente" : "componentes"} · ${p.wcount} ${p.wcount === 1 ? "ligação" : "ligações"}`}
                  {p.savedAt && !isNaN(new Date(p.savedAt))
                    ? " · " + new Date(p.savedAt).toLocaleString("pt-PT")
                    : ""}
                </small>
              </button>
              <button
                type="button"
                className="nx-ib perigo"
                aria-label={`Apagar ${p.name}${p.copia ? `, ${p.copia.toLowerCase()}` : ""}`}
                title="Apagar"
                data-acao="apagar-projeto"
                onClick={() => onApaga(p)}
              >
                <Icone nome="lixo" t={17} />
              </button>
            </div>
          ))}
        </div>
      )}
    </Janela>
  );
}
// ─── Ajuda: teclas e gestos ───
const TECLAS = [
  [
    "Ferramentas",
    [
      ["V", "Selecionar"],
      ["L", "Ligar pinos"],
      ["E", "Borracha"],
      ["0", "Adicionar componente"],
      ["Esc", "Cancelar ou tirar a seleção"],
    ],
  ],
  [
    "Edição",
    [
      ["Ctrl+Z", "Anular"],
      ["Ctrl+Y", "Refazer"],
      ["Ctrl+D", "Duplicar o componente"],
      ["F2", "Mudar o nome"],
      ["R", "Virar o componente (trocar os pinos de lado)"],
      ["Delete", "Apagar o que está selecionado"],
      ["Setas", "Mover o componente 10 px (com Shift, 1 px)"],
    ],
  ],
  [
    "Vista",
    [
      ["A", "Ajustar o desenho à tela"],
      ["+ e −", "Aproximar e afastar"],
      ["T", "Trocar entre cabos e etiquetas"],
    ],
  ],
  [
    "Projeto",
    [
      ["Ctrl+S", "Guardar"],
      ["Ctrl+Shift+S", "Guardar como"],
      ["Ctrl+P", "Imprimir o esquema"],
      ["?", "Esta ajuda"],
    ],
  ],
];
function Ajuda({ onClose }) {
  return (
    <Janela
      id="ajuda"
      titulo="Teclas e gestos"
      larga
      rola
      onClose={onClose}
      rodape={
        <a className="nx-btn" href="Nexus_ESECCinfaesCTE_Manual_Esquemas.html" target="_blank" rel="noopener">
          <Icone nome="manual" /> Abrir o manual
        </a>
      }
    >
      <div className="nx-ajuda">
        {TECLAS.map(([titulo, linhas]) => (
          <section key={titulo}>
            <h3>{titulo}</h3>
            <dl>
              {linhas.map(([t, d]) => (
                <React.Fragment key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </React.Fragment>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <h3 className="nx-cat">Rato e ecrã tátil</h3>
      <ul style={{ paddingLeft: 18 }}>
        <li>Arrastar o fundo desloca a vista; a roda do rato aproxima no ponto onde está o cursor.</li>
        <li>Com dois dedos, afastar ou juntar aproxima ou afasta, e arrastar desloca a vista.</li>
        <li>Clicar num cabo seleciona-o, para mudar o nome, a cor, a secção ou o comprimento.</li>
        <li>Duplo clique (ou duplo toque) num componente muda-lhe o nome.</li>
        <li>Em «Ligar pinos», clique em dois pinos ou arraste de um para o outro.</li>
        <li>
          Na vista «Etiquetas», «+2» quer dizer que o pino tem mais duas ligações; afaste os componentes para
          as ver escritas.
        </li>
      </ul>
    </Janela>
  );
}

// ═══════════════════════════════════════════════════════════════════
// COMPONENTE PRINCIPAL
// ═══════════════════════════════════════════════════════════════════
const PROJETO_NOVO = "Sem título";
const CABO_INICIAL = {
  label: "", // vazio: o nome sai dos pinos ligados
  color: null, // null: a cor segue o tipo de ligação
  escolhida: false, // a cor acabou de ser escolhida: vale para o próximo cabo, seja ele qual for
  awg: 22,
  realColor: "", // vazio: segue a cor do desenho (preto na massa, vermelho na alimentação)
  lengthCm: 15,
  voltageV: 5,
  currentMA: 20,
};
// Mantém o valor anterior enquanto for equivalente, para não repetir contas que não dependem da posição
function useEstavel(valor, iguais) {
  const r = useRef(valor);
  if (!iguais(r.current, valor)) r.current = valor;
  return r.current;
}
const CAMPOS_SEM_POSICAO = ["id", "name", "cat", "color", "pinsL", "pinsR", "pinsLTypes", "pinsRTypes"];
const iguaisSemPosicao = (a, b) =>
  a === b ||
  (a.length === b.length &&
    a.every((n, i) => n === b[i] || CAMPOS_SEM_POSICAO.every((c) => n[c] === b[i][c])));
const mesmoPino = (a, b) => !!a && !!b && a.nodeId === b.nodeId && a.side === b.side && a.idx === b.idx;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function EsquemasApp() {
  // ─── Estado do esquema. Os componentes e os cabos nunca se alteram no lugar: muda-se sempre para objetos novos ───
  const [nodes, setNodes] = useState([]); // componentes colocados na tela
  const [wires, setWires] = useState([]); // ligações
  const [projectName, setProjectName] = useState(PROJETO_NOVO);
  const [history, setHistory] = useState([]); // estados anteriores, para o «Anular»
  const [redoStack, setRedoStack] = useState([]);
  const [customComps, setCustomComps] = useState([]); // biblioteca pessoal: componentes
  const [customMCUs, setCustomMCUs] = useState([]); // biblioteca pessoal: placas
  // o esquema tal como ficou no último «guardar» ou «abrir»
  const [guardado, setGuardado] = useState({ nodes: null, wires: null, texto: assinatura([], []) });
  const [gravacao, setGravacao] = useState(""); // «Guardado às 21:05», para a barra de estado
  const [copiaAs, setCopiaAs] = useState(""); // hora da última cópia automática

  // ─── Estado da interface ───
  const [tool, setTool] = useState("select"); // "select" | "wire" | "eraser"
  const [wireMode, setWireMode] = useState("lines"); // "lines" (cabos) | "tags" (etiquetas)
  const [tela, setTela] = useState("clara"); // "clara" | "escura"
  const [cabo, setCabo] = useState(CABO_INICIAL); // propriedades do próximo cabo
  const [wireStart, setWireStart] = useState(null); // 1.º pino de uma ligação: { nodeId, side, idx, pin }
  const [cursor, setCursor] = useState(null); // ponta livre do cabo que se está a ligar
  const [sel, setSel] = useState(null); // seleção: { no: id } ou { fio: id }
  const [sobre, setSobre] = useState(null); // debaixo do ponteiro: { pino, fio, no }
  const [editLabel, setEditLabel] = useState(null); // componente a mudar de nome: { id, texto }
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ w: 800, h: 600 });
  const [aMover, setAMover] = useState(""); // gesto em curso: "" | "no" | "vista"
  const [janela, setJanela] = useState(null); // { tipo: "biblioteca" | "criador" | "pinos" | "guardar" | "abrir" | "ajuda", … }
  const [pergunta, setPergunta] = useState(null);
  const [aviso, setAviso] = useState(null); // { tipo: "ok" | "nota" | "erro", texto }
  const [painelAberto, setPainelAberto] = useState(false); // gaveta do painel, em ecrãs estreitos
  const [tatil] = useState(() => window.matchMedia("(pointer:coarse)").matches);
  const toque = tatil ? "toque" : "clique"; // nas indicações: «toque no segundo pino» ou «clique no segundo pino»
  const [painelEscondido, setPainelEscondido] = useState(false); // num ecrã largo, para dar mais espaço ao desenho

  // ─── Referências ───
  const svgRef = useRef(null);
  const telaRef = useRef(null);
  const ajustadaRef = useRef(null); // { zoomMax } do último ajuste, enquanto a vista estiver como ele a deixou
  const ficheiroRef = useRef(null);
  const nomeCaboRef = useRef(null);
  const renomearRef = useRef(null);
  const nomeAcabadoRef = useRef(null);
  const avisoTimer = useRef(null);
  const chaveAtualRef = useRef(null); // onde está guardado o projeto aberto
  const copiaRef = useRef(""); // o que está na última cópia automática
  const edicaoRef = useRef(null); // campo que se está a editar (um só passo no «Anular»)
  const ponteiros = useRef(new Map()); // dedos ou rato em contacto com a tela
  const gesto = useRef(null);
  const ultimoToque = useRef(null);
  const teclasRef = useRef(null);
  const vistaRef = useRef(null);
  vistaRef.current = { zoom, pan };

  const porGuardar = useMemo(
    () =>
      nodes.length > 0 &&
      !(nodes === guardado.nodes && wires === guardado.wires) &&
      assinatura(nodes, wires) !== guardado.texto,
    [nodes, wires, guardado],
  );
  // Estado mais recente, para o que corre fora do desenho do ecrã (temporizador, saída da página, perguntas)
  const estadoRef = useRef(null);
  estadoRef.current = { nodes, wires, projectName, porGuardar, customComps, customMCUs, wireMode };

  // ─── Avisos curtos e perguntas ───
  const showNotice = (tipo, texto, ms) => {
    clearTimeout(avisoTimer.current);
    setAviso({ tipo, texto });
    avisoTimer.current = setTimeout(() => setAviso(null), ms || (tipo === "ok" ? 2400 : 8000));
  };
  // Pergunta numa janela do programa: devolve uma promessa com true ou false.
  // Quando a resposta apaga alguma coisa (perigo), o foco começa em «Cancelar»
  const perguntar = (p) =>
    new Promise((resolve) => setPergunta({ sim: "Sim", nao: "Cancelar", ...p, resolve }));
  const responde = (valor) => {
    setPergunta(null);
    pergunta.resolve(valor);
  };

  // ─── Histórico ───
  const memoriza = (antes) => {
    setHistory((h) => [...h.slice(-(HISTORY_MAX - 1)), antes || { nodes, wires }]);
    setRedoStack([]);
    edicaoRef.current = null;
  };
  // Enquanto se escreve no mesmo campo, o «Anular» guarda um só passo. prazo: tempo máximo entre alterações, em ms
  const memorizaEdicao = (chave, prazo) => {
    const e = edicaoRef.current;
    const agora = performance.now();
    if (!e || e.chave !== chave || (prazo && agora - e.t > prazo)) memoriza();
    edicaoRef.current = { chave, t: agora };
  };
  const fimEdicao = () => {
    edicaoRef.current = null;
  };
  // O que estava a meio (ligação começada, seleção, nome) deixa de valer quando o esquema muda por inteiro
  const resetInteraction = () => {
    setSel(null);
    setWireStart(null);
    setCursor(null);
    setSobre(null);
    setEditLabel(null);
    fimEdicao();
  };
  const undo = () => {
    if (!history.length) return;
    const antes = history[history.length - 1];
    setRedoStack((r) => [...r.slice(-(HISTORY_MAX - 1)), { nodes, wires }]);
    setHistory((h) => h.slice(0, -1));
    setNodes(antes.nodes);
    setWires(antes.wires);
    resetInteraction();
  };
  const redo = () => {
    if (!redoStack.length) return;
    const depois = redoStack[redoStack.length - 1];
    setHistory((h) => [...h.slice(-(HISTORY_MAX - 1)), { nodes, wires }]);
    setRedoStack((r) => r.slice(0, -1));
    setNodes(depois.nodes);
    setWires(depois.wires);
    resetInteraction();
  };

  // ─── Vista ───
  // tamanho da tela neste momento (o estado pode ainda não o ter, por exemplo ao recuperar o trabalho no arranque)
  const medeTela = () => {
    const el = telaRef.current;
    return { w: (el && el.clientWidth) || canvasSize.w, h: (el && el.clientHeight) || canvasSize.h };
  };
  const fitView = (lista, zoomMax, fiosDaLista) => {
    const ns = lista || nodes;
    const medida = medeTela();
    if (!ns.length) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    // o desenho inteiro, com os cabos, os nomes e as etiquetas
    const ws = fiosDaLista || wires;
    const c = limitesDoDesenho(
      ns,
      wireMode === "lines" ? dispoeFios(ns, ws) : [],
      wireMode === "tags" ? dispoeEtiquetas(ns, ws) : [],
    );
    const [minX, minY, maxX, maxY] = [c[0] - 24, c[1] - 24, c[2] + 24, c[3] + 24];
    const z = Math.max(
      ZOOM_MIN,
      Math.min(medida.w / (maxX - minX), medida.h / (maxY - minY), zoomMax || ZOOM_MAX),
    );
    setZoom(z);
    setPan({ x: medida.w / (2 * z) - (minX + maxX) / 2, y: medida.h / (2 * z) - (minY + maxY) / 2 });
    ajustadaRef.current = { zoomMax };
  };
  const aplicaVista = (z, p) => {
    ajustadaRef.current = null;
    vistaRef.current = { zoom: z, pan: p };
    setZoom(z);
    setPan(p);
  };
  // Ampliar ou reduzir mantendo fixo um ponto do ecrã: o cursor ou, na falta dele, o centro da tela
  const zoomTo = (novoZoom, clientX, clientY) => {
    if (!svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const { zoom: z0, pan: p0 } = vistaRef.current;
    const z1 = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, novoZoom));
    const sx = clientX == null ? r.width / 2 : clientX - r.left;
    const sy = clientY == null ? r.height / 2 : clientY - r.top;
    aplicaVista(z1, { x: p0.x + sx / z1 - sx / z0, y: p0.y + sy / z1 - sy / z0 });
  };
  const mudaTela = (qual) => {
    setTela(qual);
    store.set(CHAVE_TELA, qual);
  };

  // ─── Bibliotecas: as de origem mais as pessoais ───
  const saveCustomComps = async (c) => {
    setCustomComps(c);
    return store.set("schema_custom_comps", JSON.stringify(c));
  };
  const saveCustomMCUs = async (m) => {
    setCustomMCUs(m);
    return store.set("schema_custom_mcus", JSON.stringify(m));
  };
  const allLib = useMemo(
    () => [...MCU_LIBRARY, ...customMCUs, ...COMP_LIBRARY, ...customComps],
    [customMCUs, customComps],
  );
  const pessoais = useMemo(
    () => new Set([...customMCUs, ...customComps].map((c) => c.id)),
    [customMCUs, customComps],
  );
  const guardaNovoItem = async (tipo, item) => {
    const ok =
      tipo === "mcu"
        ? await saveCustomMCUs([...customMCUs, item])
        : await saveCustomComps([...customComps, item]);
    setJanela({ tipo: "biblioteca", procura: item.name }); // fica logo à mão para o pôr na tela
    if (ok) showNotice("ok", `«${item.name}» está na biblioteca.`);
    else
      showNotice(
        "erro",
        `«${item.name}» fica na biblioteca só até fechar a página: o navegador não deixou guardar. Descarregue o projeto em ficheiro.`,
      );
  };
  const apagaDaBiblioteca = async (l) => {
    const sim = await perguntar({
      titulo: `Apagar «${l.name}» da biblioteca?`,
      texto: "Os componentes já colocados no esquema mantêm-se.",
      sim: "Apagar",
      perigo: true,
    });
    if (!sim) return;
    const e = estadoRef.current;
    saveCustomMCUs(e.customMCUs.filter((c) => c.id !== l.id));
    saveCustomComps(e.customComps.filter((c) => c.id !== l.id));
  };

  // ─── Componentes: pôr na tela, apagar, duplicar, mudar o nome ───
  // Primeiro sítio livre a contar do centro da parte visível, para os componentes não ficarem empilhados
  const lugarLivre = (n) => {
    const w = getBlockWidth(n),
      h = getBlockHeight(n);
    const { zoom: z, pan: p } = vistaRef.current;
    const medida = medeTela();
    const [vx, vy, vw, vh] = [-p.x, -p.y, medida.w / z, medida.h / z];
    const x0 = Math.round(Math.max(vx + 14, vx + (vw - w) / 2)),
      y0 = Math.round(Math.max(vy + 14, vy + (vh - h) / 2));
    const naVista = (c) => c.x >= vx + 6 && c.y >= vy + 6 && c.x + w <= vx + vw - 6 && c.y + h <= vy + vh - 6;
    let fora = null;
    // primeiro com espaço para os nomes dos cabos; se não couber na vista, mais junto
    for (const [fx, fy] of [
      [140, 36],
      [70, 28],
    ]) {
      const livre = (x, y) =>
        !nodes.some(
          (m) =>
            x < m.x + getBlockWidth(m) + fx &&
            x + w + fx > m.x &&
            y < m.y + getBlockHeight(m) + fy &&
            y + h + fy > m.y,
        );
      for (let r = 0; r <= 50; r++) {
        const anel = [];
        for (let i = -r; i <= r; i++) anel.push([i, -r], [i, r], [-r, i], [r, i]);
        const livres = anel
          .map(([i, j]) => ({ x: x0 + i * 20, y: y0 + j * 20, d: Math.hypot(i, j * 1.4) }))
          .filter((c) => livre(c.x, c.y))
          .sort((a, b) => a.d - b.d);
        const dentro = livres.find(naVista);
        if (dentro) return { x: dentro.x, y: dentro.y, visivel: true };
        if (!fora && livres.length) fora = livres[0];
      }
    }
    return fora ? { x: fora.x, y: fora.y, visivel: false } : { x: x0, y: y0, visivel: true };
  };
  const addNodeFromLib = (libItem) => {
    const n = {
      id: uid(),
      name: libItem.name,
      cat: libItem.cat,
      color: libItem.color,
      pinsL: [...(libItem.pinsL || [])],
      pinsR: [...(libItem.pinsR || [])],
      pinsLTypes: [...(libItem.pinsLTypes || [])],
      pinsRTypes: [...(libItem.pinsRTypes || [])],
      x: 0,
      y: 0,
    };
    const lugar = lugarLivre(n);
    n.x = lugar.x;
    n.y = lugar.y;
    memoriza();
    setNodes((ns) => [...ns, n]);
    setSel({ no: n.id });
    setJanela(null);
    setPainelAberto(false);
    if (!lugar.visivel) fitView([...nodes, n], vistaRef.current.zoom); // não cabia na vista: mostra tudo
  };
  const deleteNode = (nid) => {
    memoriza();
    setWires((ws) => ws.filter((w) => w.srcNode !== nid && w.dstNode !== nid));
    setNodes((ns) => ns.filter((n) => n.id !== nid));
    resetInteraction();
  };
  const deleteWire = (id) => {
    memoriza();
    setWires((ws) => ws.filter((w) => w.id !== id));
    setSel((s) => (s && s.fio === id ? null : s));
    setSobre(null);
    fimEdicao();
  };
  const apagaSelecao = () => {
    if (!sel) return;
    if (sel.no) deleteNode(sel.no);
    else deleteWire(sel.fio);
  };
  const duplica = (nid) => {
    const orig = nodes.find((n) => n.id === nid);
    if (!orig) return;
    const copia = { ...orig, id: uid(), x: orig.x + 30, y: orig.y + 30 };
    memoriza();
    setNodes((ns) => [...ns, copia]);
    setSel({ no: copia.id });
  };
  // Troca os pinos de lado, com os cabos agarrados: um módulo à esquerda da placa fica com os pinos virados para ela
  const vira = (nid) => {
    const outro = (lado) => (lado === "L" ? "R" : "L");
    memoriza();
    setNodes((ns) =>
      ns.map((n) =>
        n.id === nid
          ? {
              ...n,
              pinsL: n.pinsR || [],
              pinsR: n.pinsL || [],
              pinsLTypes: n.pinsRTypes || [],
              pinsRTypes: n.pinsLTypes || [],
            }
          : n,
      ),
    );
    setWires((ws) =>
      ws.map((w) =>
        w.srcNode === nid || w.dstNode === nid
          ? {
              ...w,
              srcSide: w.srcNode === nid ? outro(w.srcSide) : w.srcSide,
              dstSide: w.dstNode === nid ? outro(w.dstSide) : w.dstSide,
            }
          : w,
      ),
    );
    setWireStart(null);
    setSobre(null);
  };
  const moveNo = (nid, dx, dy) => {
    memorizaEdicao(`mover:${nid}`, 900);
    setNodes((ns) => ns.map((n) => (n.id === nid ? { ...n, x: n.x + dx, y: n.y + dy } : n)));
  };
  const comecaNome = (nid) => {
    const n = nodes.find((x) => x.id === nid);
    if (!n) return;
    setSel({ no: nid });
    setPainelAberto(false);
    setEditLabel({ id: nid, texto: n.name });
    setTimeout(() => {
      if (!renomearRef.current) return;
      renomearRef.current.focus();
      renomearRef.current.select();
    }, 30);
  };
  // Enter e clicar fora confirmam; Escape cancela; um nome vazio mantém o anterior
  const acabaNome = (aceita) => {
    // ao confirmar com Enter o campo desaparece, e com isso perde o foco: só conta a primeira vez
    if (!editLabel || nomeAcabadoRef.current === editLabel) return;
    nomeAcabadoRef.current = editLabel;
    const novo = editLabel.texto.trim();
    const atual = nodes.find((n) => n.id === editLabel.id);
    setEditLabel(null);
    if (!aceita || !atual || !novo || novo === atual.name) return;
    memoriza();
    setNodes((ns) => ns.map((n) => (n.id === atual.id ? { ...n, name: novo } : n)));
  };
  const limpaTudo = async () => {
    if (!nodes.length) return;
    const sim = await perguntar({
      titulo: "Limpar o esquema?",
      texto: `Apaga ${plural(nodes.length, "componente", "componentes")} e ${plural(wires.length, "ligação", "ligações")}. Pode recuperá-los com «Anular».`,
      sim: "Limpar tudo",
      perigo: true,
    });
    if (!sim) return;
    memoriza();
    setNodes([]);
    setWires([]);
    resetInteraction();
  };

  // ─── Cabos ───
  const criaCabo = (a, b) => {
    const na = nodes.find((n) => n.id === a.nodeId),
      nb = nodes.find((n) => n.id === b.nodeId);
    if (!na || !nb || mesmoPino(a, b)) return;
    const liga = (w, p, q) =>
      w.srcNode === p.nodeId &&
      w.srcSide === p.side &&
      w.srcIdx === p.idx &&
      w.dstNode === q.nodeId &&
      w.dstSide === q.side &&
      w.dstIdx === q.idx;
    if (wires.some((w) => liga(w, a, b) || liga(w, b, a))) {
      showNotice("nota", "Esses dois pinos já estão ligados.", 3500);
      return;
    }
    const label = cabo.label.trim() || generateTag(na, a.side, a.idx, nb, b.side, b.idx);
    // uma cor escolhida vale sempre para o primeiro cabo; nos seguintes, só para os sinais simples
    const color =
      cabo.color && (cabo.escolhida || !temCorPropria(label)) ? cabo.color : corAutomatica(label, wires);
    const novo = {
      id: uid(),
      srcNode: a.nodeId,
      srcSide: a.side,
      srcIdx: a.idx,
      dstNode: b.nodeId,
      dstSide: b.side,
      dstIdx: b.idx,
      color,
      label,
      awg: cabo.awg,
      realColor: cabo.realColor || corRealAutomatica(color),
      lengthCm: cabo.lengthCm,
      voltageV: cabo.voltageV,
      currentMA: cabo.currentMA,
    };
    memoriza();
    setWires((ws) => [...ws, novo]);
    // um erro que danifica material diz-se logo; os outros ficam no painel
    const graves = (ws) => calculaAvisos(nodes, ws).filter((x) => x.severity === "red" && x.fio);
    const antes = new Set(graves(wires).map((x) => x.fio + x.msg));
    const grave = graves([...wires, novo]).find((x) => !antes.has(x.fio + x.msg));
    if (grave) showNotice("erro", `${grave.titulo}. ${grave.msg}`, 12000);
    setCabo((c) => ({ ...c, label: "", escolhida: false })); // o nome era só para este cabo
  };
  const mudaFio = (id, campo, valor, aEscrever) => {
    if (aEscrever) memorizaEdicao(`fio:${id}:${campo}`);
    else memoriza();
    setWires((ws) => ws.map((w) => (w.id === id ? { ...w, [campo]: valor } : w)));
  };

  // ─── Editor de pinos de um componente do esquema ───
  const mudaPinos = (nid, lado, f) =>
    setNodes((ns) =>
      ns.map((n) => {
        if (n.id !== nid) return n;
        const [kp, kt] = lado === "L" ? ["pinsL", "pinsLTypes"] : ["pinsR", "pinsRTypes"];
        const r = f(n[kp] || [], n[kt] || []);
        return { ...n, [kp]: r[0], [kt]: r[1] };
      }),
    );
  const tiraPino = async (nid, lado, i) => {
    // Os cabos guardam o pino pela posição: os do pino removido apagam-se e os dos pinos seguintes descem uma posição
    const noPino = (w) =>
      (w.srcNode === nid && w.srcSide === lado && w.srcIdx === i) ||
      (w.dstNode === nid && w.dstSide === lado && w.dstIdx === i);
    const ligados = wires.filter(noPino).length;
    if (ligados) {
      const sim = await perguntar({
        titulo: "Remover o pino?",
        texto:
          ligados === 1
            ? "Este pino tem 1 cabo ligado, que também é apagado."
            : `Este pino tem ${ligados} cabos ligados, que também são apagados.`,
        sim: "Remover",
        perigo: true,
      });
      if (!sim) return;
    }
    memoriza();
    setWires((ws) =>
      ws
        .filter((w) => !noPino(w))
        .map((w) => {
          const src = w.srcNode === nid && w.srcSide === lado && w.srcIdx > i;
          const dst = w.dstNode === nid && w.dstSide === lado && w.dstIdx > i;
          return src || dst
            ? { ...w, srcIdx: src ? w.srcIdx - 1 : w.srcIdx, dstIdx: dst ? w.dstIdx - 1 : w.dstIdx }
            : w;
        }),
    );
    mudaPinos(nid, lado, (ps, ts) => [ps.filter((_, j) => j !== i), ts.filter((_, j) => j !== i)]);
    setWireStart(null);
    setSobre(null);
  };

  const movePino = (nid, lado, i, passo) => {
    const no = nodes.find((n) => n.id === nid);
    const j = i + passo;
    if (!no || j < 0 || j >= ((lado === "L" ? no.pinsL : no.pinsR) || []).length) return;
    memoriza();
    // os cabos guardam o pino pela posição: acompanham o pino que muda de lugar
    const vai = (node, side, idx) =>
      node === nid && side === lado ? (idx === i ? j : idx === j ? i : idx) : idx;
    setWires((ws) =>
      ws.map((w) => {
        const a = vai(w.srcNode, w.srcSide, w.srcIdx),
          b = vai(w.dstNode, w.dstSide, w.dstIdx);
        return a === w.srcIdx && b === w.dstIdx ? w : { ...w, srcIdx: a, dstIdx: b };
      }),
    );
    mudaPinos(nid, lado, (ps, ts) => [
      trocaLugar(ps, i, j),
      trocaLugar(
        ps.map((_, k) => ts[k] || "other"),
        i,
        j,
      ),
    ]);
    setWireStart(null);
    setSobre(null);
  };

  // ─── Guardar ───
  const agora = () => new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
  // feito: o que aparece na barra de estado, com a hora («Guardado às 21:05»)
  const marcaGuardado = (ns, ws, feito) => {
    setGuardado({ nodes: ns, wires: ws, texto: assinatura(ns, ws) });
    setGravacao(feito ? `${feito} às ${agora()}` : "");
    setCopiaAs("");
  };
  // Onde um projeto com este nome já pode estar guardado: na chave atual e na que a v1.2 usava
  const existingSaves = async (nome) => {
    const le = async (key) => {
      const v = await store.get(key);
      if (v === null) return null;
      try {
        const d = JSON.parse(v);
        return { key, nome: typeof d.projectName === "string" ? d.projectName : "", dados: d };
      } catch (e) {
        return { key, nome: "", dados: null };
      }
    };
    const out = [];
    const k = chaveProjeto(nome);
    const atual = await le(k);
    if (atual) out.push({ ...atual, nome: atual.nome || nome });
    const kAntiga = chaveProjetoV12(nome);
    if (kAntiga !== k) {
      const antigo = await le(kAntiga);
      if (antigo && antigo.nome === nome) out.push(antigo);
    }
    return out;
  };
  const saveToStorage = async (n) => {
    const nome = texto(n == null ? projectName : n, LIMITES.nome) || PROJETO_NOVO;
    const k = chaveProjeto(nome);
    const existentes = await existingSaves(nome);
    if (!nodes.length && !existentes.length) return !nadaParaExportar();
    const doProprio = existentes.some((x) => x.key === chaveAtualRef.current);
    if (existentes.length && !doProprio) {
      const sim = await perguntar({
        titulo: "Substituir o projeto guardado?",
        texto: `Já existe um projeto com o nome «${existentes[0].nome}». Se continuar, é substituído pelo esquema atual.`,
        sim: "Substituir",
        perigo: true,
      });
      if (!sim) return false;
    } else if (
      !nodes.length &&
      existentes.some((x) => x.dados && Array.isArray(x.dados.nodes) && x.dados.nodes.length)
    ) {
      const sim = await perguntar({
        titulo: "Guardar um esquema vazio?",
        texto: `O projeto «${nome}» tem componentes guardados, que se perdem.`,
        sim: "Guardar vazio",
        perigo: true,
      });
      if (!sim) return false;
    }
    const ok = await store.set(
      k,
      JSON.stringify({
        projectName: nome,
        nodes,
        wires,
        customComps,
        customMCUs,
        savedAt: new Date().toISOString(),
      }),
    );
    if (!ok) {
      showNotice(
        "erro",
        "Não foi possível guardar neste navegador. Guarde o projeto num ficheiro: «Ficheiro», «Descarregar projeto».",
      );
      return false;
    }
    // um projeto que a v1.2 guardou com este nome passa a estar só na chave nova
    for (const x of existentes) if (x.key !== k) await store.del(x.key);
    chaveAtualRef.current = k;
    marcaGuardado(nodes, wires, "Guardado");
    await esqueceCopia(); // a cópia automática deixa de fazer falta
    if (nome !== projectName) setProjectName(nome);
    setJanela(null);
    showNotice("ok", `Projeto «${nome}» guardado.`);
    return true;
  };

  // ─── Cópia automática ───
  // oferecer: propor a recuperação desta cópia ao abrir o programa (não, se o projeto foi descarregado em ficheiro)
  const gravaCopia = (oferecer = true) => {
    const e = estadoRef.current;
    if (!e.porGuardar) return;
    const atual = assinatura(e.nodes, e.wires) + e.projectName + oferecer;
    if (atual === copiaRef.current) return;
    store
      .set(
        CHAVE_AUTO,
        JSON.stringify({
          projectName: e.projectName,
          auto: true,
          oferecer,
          chave: chaveAtualRef.current,
          nodes: e.nodes,
          wires: e.wires,
          savedAt: new Date().toISOString(),
        }),
      )
      .then((ok) => {
        if (!ok) return;
        copiaRef.current = atual;
        setCopiaAs(agora());
      });
  };
  const esqueceCopia = () => {
    copiaRef.current = "";
    return store.del(CHAVE_AUTO);
  };
  // Antes de trocar o esquema por outro: pergunta, e o que estava por guardar fica em «Abrir», como «Cópia do trabalho anterior»
  const podeTrocar = async (titulo) => {
    const e = estadoRef.current;
    if (!e.porGuardar) return true;
    const sim = await perguntar({
      titulo,
      texto:
        "O esquema atual tem alterações por guardar. Se continuar, fica uma cópia em «Abrir», com a indicação «Cópia do trabalho anterior».",
      sim: "Continuar",
    });
    if (!sim) return false;
    const ok = await store.set(
      CHAVE_ANTERIOR,
      JSON.stringify({
        projectName: e.projectName,
        nodes: e.nodes,
        wires: e.wires,
        savedAt: new Date().toISOString(),
      }),
    );
    if (ok) return true;
    return perguntar({
      titulo: "Continuar sem cópia?",
      texto: "O navegador não deixou guardar a cópia. Se continuar, as alterações por guardar perdem-se.",
      sim: "Continuar sem cópia",
      perigo: true,
    });
  };

  // ─── Abrir ───
  // As duas cópias têm o nome do projeto e, ao lado, a indicação do que são
  const COPIAS = { [CHAVE_AUTO]: "Cópia automática", [CHAVE_ANTERIOR]: "Cópia do trabalho anterior" };
  const loadProjectList = async () => {
    const lista = [];
    for (const k of await store.list("schema:")) {
      const v = await store.get(k);
      if (!v) continue;
      try {
        const d = JSON.parse(v);
        const nome = typeof d.projectName === "string" ? d.projectName : "";
        lista.push({
          key: k,
          copia: COPIAS[k] || "",
          name: COPIAS[k] ? semPrefixoAuto(nome) || PROJETO_NOVO : nome || k.replace("schema:", ""),
          savedAt: typeof d.savedAt === "string" ? d.savedAt : "",
          count: Array.isArray(d.nodes) ? d.nodes.length : 0,
          wcount: Array.isArray(d.wires) ? d.wires.length : 0,
        });
      } catch (e) {}
    }
    return lista.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  };
  const abreLista = async () => setJanela({ tipo: "abrir", projetos: await loadProjectList() });
  const apagaProjeto = async (p) => {
    const sim = await perguntar({
      titulo: p.copia ? "Apagar a cópia?" : "Apagar o projeto guardado?",
      texto: `«${p.name}»${p.copia ? ` (${p.copia.toLowerCase()})` : ""} é apagado deste navegador. Não é possível recuperá-lo.`,
      sim: "Apagar",
      perigo: true,
    });
    if (!sim) return;
    await store.del(p.key);
    if (p.key === CHAVE_AUTO) copiaRef.current = "";
    if (p.key === chaveAtualRef.current) {
      chaveAtualRef.current = null;
      setGuardado({ nodes: null, wires: null, texto: "" }); // o que está na tela passa a estar por guardar
    }
    abreLista();
  };
  // Põe no ecrã um projeto já validado (do navegador ou de um ficheiro)
  const applyProject = (d, chave, jaGuardado) => {
    const e = estadoRef.current;
    setNodes(d.nodes);
    setWires(d.wires);
    setProjectName(d.projectName);
    // as bibliotecas pessoais juntam-se sempre: abrir um projeto nunca apaga componentes criados depois
    const novosC = d.customComps.filter((c) => !e.customComps.some((x) => x.id === c.id));
    if (novosC.length) saveCustomComps([...e.customComps, ...novosC]);
    const novosM = d.customMCUs.filter((c) => !e.customMCUs.some((x) => x.id === c.id));
    if (novosM.length) saveCustomMCUs([...e.customMCUs, ...novosM]);
    setHistory([]);
    setRedoStack([]);
    resetInteraction();
    chaveAtualRef.current = chave;
    if (jaGuardado) {
      marcaGuardado(d.nodes, d.wires, "Aberto");
      esqueceCopia(); // o que estava por guardar já ficou na cópia do trabalho anterior
    } else setGuardado({ nodes: null, wires: null, texto: "" });
    fitView(d.nodes, 1, d.wires);
  };
  // Cabos para pinos que não existem ficam de fora ao abrir; diz-se quantos foram
  const notaDosIgnorados = (d) =>
    d.ignorados
      ? ` ${plural(d.ignorados, "ligação inválida ficou", "ligações inválidas ficaram")} de fora.`
      : "";
  const loadFromStorage = async (key) => {
    const v = await store.get(key);
    let d = null,
      bruto = null;
    try {
      bruto = JSON.parse(v);
      d = normalizaProjeto(bruto);
    } catch (e) {}
    if (!d) {
      showNotice(
        "erro",
        "Não foi possível abrir este projeto: os dados guardados não são um esquema válido.",
      );
      return;
    }
    if (!(await podeTrocar("Abrir outro projeto?"))) return;
    // as cópias não ficam como projeto atual; guardá-las pede confirmação se o nome já existir
    const copia = key === CHAVE_AUTO || key === CHAVE_ANTERIOR;
    applyProject(d, copia ? null : key, !copia);
    setJanela(null);
    showNotice(d.ignorados ? "nota" : "ok", `Projeto «${d.projectName}» aberto.` + notaDosIgnorados(d));
  };
  const importFile = (ficheiro) => {
    if (!ficheiro) return;
    const leitor = new FileReader();
    leitor.onerror = () => showNotice("erro", "Não foi possível ler o ficheiro.");
    leitor.onload = async () => {
      let bruto;
      try {
        bruto = JSON.parse(leitor.result);
      } catch (e) {
        showNotice("erro", "Ficheiro inválido: não é um ficheiro JSON.");
        return;
      }
      const d = normalizaProjeto(bruto);
      if (!d) {
        showNotice("erro", "Este ficheiro não é um esquema de ligações (.schema.json).");
        return;
      }
      if (!(await podeTrocar("Abrir o ficheiro?"))) return;
      applyProject(d, null, true);
      setJanela(null);
      showNotice(d.ignorados ? "nota" : "ok", `Ficheiro «${d.projectName}» aberto.` + notaDosIgnorados(d));
    };
    leitor.readAsText(ficheiro);
  };
  const novoProjeto = async () => {
    if (!(await podeTrocar("Começar um projeto novo?"))) return;
    setNodes([]);
    setWires([]);
    setProjectName(PROJETO_NOVO);
    setHistory([]);
    setRedoStack([]);
    resetInteraction();
    chaveAtualRef.current = null;
    marcaGuardado([], []);
    esqueceCopia();
    setTool("select");
    fitView([]);
  };

  // ─── Descarregar, exportar e imprimir ───
  const exportFile = () => {
    descarrega(
      new Blob(
        [
          JSON.stringify(
            {
              _format: "schema-designer",
              _version: 1,
              projectName,
              nodes,
              wires,
              customComps,
              customMCUs,
              savedAt: new Date().toISOString(),
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
      `${nomeFicheiro(projectName)}.schema.json`,
    );
    // descarregar conta como guardado; por segurança fica uma cópia em «Abrir», que não é proposta ao arrancar
    gravaCopia(false);
    marcaGuardado(nodes, wires, "Descarregado");
    showNotice("ok", "Projeto descarregado.");
  };
  const nadaParaExportar = () => {
    if (nodes.length) return false;
    showNotice("nota", "O esquema está vazio: adicione primeiro um componente.", 3500);
    return true;
  };
  // Com a tela clara, a imagem sai com fundo branco e sem grelha, pronta para um relatório; com a escura, como no ecrã
  const desenhoExportado = () =>
    desenhoEmTexto({
      nodes,
      wires,
      modo: wireMode,
      tema: tela === "escura" ? TEMAS.escura : TEMAS.papel,
      fundo: tela === "escura" ? "grelha" : "liso",
      letras: recursosDaPagina().letras,
    });
  const exportSVG = () => {
    if (nadaParaExportar()) return;
    descarrega(
      new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + desenhoExportado().texto], {
        type: "image/svg+xml",
      }),
      `${nomeFicheiro(projectName)}_esquema.svg`,
    );
  };
  const exportPNG = () => {
    if (nadaParaExportar()) return;
    const d = desenhoExportado();
    // 2× o tamanho do desenho, sem passar a área máxima de imagem dos navegadores (tablets incluídos)
    const escala = Math.min(2, Math.sqrt(16000000 / (d.w * d.h)));
    const falha = () => showNotice("erro", "Não foi possível gerar a imagem PNG.");
    const img = new Image();
    img.onerror = falha;
    img.onload = () =>
      // uma pequena espera, para as letras embebidas no SVG ficarem prontas
      setTimeout(() => {
        const c = document.createElement("canvas");
        c.width = Math.round(d.w * escala);
        c.height = Math.round(d.h * escala);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(
          (b) => (b ? descarrega(b, `${nomeFicheiro(projectName)}_esquema.png`) : falha()),
          "image/png",
        );
      }, 120);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(d.texto);
  };
  const exportHTML = () => {
    if (nadaParaExportar()) return;
    descarrega(
      new Blob([geraFolha({ nome: projectName, nodes, wires, modo: wireMode })], { type: "text/html" }),
      `${nomeFicheiro(projectName)}_esquema.html`,
    );
  };
  const handlePrint = () => {
    if (nadaParaExportar()) return;
    const folha = geraFolha({ nome: projectName, nodes, wires, modo: wireMode });
    const win = window.open("", "_blank");
    if (!win) {
      showNotice(
        "erro",
        "O navegador bloqueou a janela de impressão. Autorize as janelas pop-up deste site, ou use «Ficheiro», «Esquema em HTML», e imprima esse ficheiro.",
        10000,
      );
      return;
    }
    win.document.write(folha);
    win.document.close();
  };
  // Impressão pelo menu do navegador: a mesma folha, montada na própria página enquanto ela se imprime
  useEffect(() => {
    // os banners ficam já carregados: entre o pedido de impressão e a folha não há tempo para esperar por eles
    const { cabecalho, rodape } = recursosDaPagina().imagens;
    const banners = [cabecalho, rodape].filter(Boolean).map((src) => Object.assign(new Image(), { src }));
    let caixa = null;
    const limpa = () => {
      if (caixa) caixa.remove();
      caixa = null;
    };
    const prepara = () => {
      limpa();
      const e = estadoRef.current;
      const { orientacoes, colunas, html, op } = folhaNaPagina(e);
      caixa = document.createElement("div");
      caixa.className = "nx-impressao";
      caixa.innerHTML = `<style>${ESTILO_FOLHA}@page{size:A4 ${orientacoes[op.vista] === "baixo" ? "landscape" : "portrait"};margin:0}</style><div class="nx-folhas">${html}</div>`;
      document.body.appendChild(caixa);
      montaFolha(caixa.lastChild, { ...op, papel: "a4", orientacao: orientacoes[op.vista], colunas });
    };
    window.addEventListener("beforeprint", prepara);
    window.addEventListener("afterprint", limpa);
    return () => {
      window.removeEventListener("beforeprint", prepara);
      window.removeEventListener("afterprint", limpa);
      limpa();
      banners.length = 0;
    };
  }, []);

  // ─── O que corre fora do desenho: tamanho da tela, arranque, cópias, roda do rato e teclado ───
  useEffect(() => {
    const el = telaRef.current;
    const mede = () => setCanvasSize({ w: el.clientWidth || 800, h: el.clientHeight || 600 });
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Ao esconder o painel, mudar o tamanho da janela ou rodar o telemóvel, uma vista ajustada volta a ajustar-se
  useEffect(() => {
    if (ajustadaRef.current) fitView(undefined, ajustadaRef.current.zoomMax);
  }, [canvasSize.w, canvasSize.h]);
  useEffect(() => {
    (async () => {
      const le = async (k) => {
        try {
          return normalizaBiblioteca(JSON.parse(await store.get(k)));
        } catch (e) {
          return [];
        }
      };
      setCustomComps(await le("schema_custom_comps"));
      setCustomMCUs(await le("schema_custom_mcus"));
      if ((await store.get(CHAVE_TELA)) === "escura") setTela("escura");
      // Trabalho que ficou por guardar da última vez: propõe-se a recuperação, uma vez
      let bruto = null,
        d = null;
      try {
        bruto = JSON.parse(await store.get(CHAVE_AUTO));
        d = normalizaProjeto(bruto);
      } catch (e) {}
      if (!d || !d.nodes.length || bruto.oferecer === false) return;
      const guardados = await existingSaves(d.projectName);
      const igual = guardados.some((x) => {
        const g = normalizaProjeto(x.dados);
        return g && assinatura(g.nodes, g.wires) === assinatura(d.nodes, d.wires);
      });
      if (igual) return; // o projeto já está guardado tal e qual
      const data = new Date(bruto.savedAt);
      const sim = await perguntar({
        titulo: "Recuperar o trabalho anterior?",
        texto: `Ficou por guardar «${d.projectName}», com ${plural(d.nodes.length, "componente", "componentes")} e ${plural(d.wires.length, "ligação", "ligações")}${isNaN(data) ? "" : `, de ${data.toLocaleString("pt-PT")}`}.\nSe escolher «Agora não», a cópia fica em «Abrir».`,
        sim: "Recuperar",
        nao: "Agora não",
      });
      if (sim) {
        const chave =
          typeof bruto.chave === "string" && (await store.get(bruto.chave)) !== null ? bruto.chave : null;
        applyProject(d, chave, false);
      } else store.set(CHAVE_AUTO, JSON.stringify({ ...bruto, oferecer: false }));
    })();
    return () => clearTimeout(avisoTimer.current);
  }, []);
  // Cópia automática: de 30 em 30 segundos, e também quando o separador fica escondido ou a página fecha
  useEffect(() => {
    const t = setInterval(() => gravaCopia(), INTERVALO_COPIA);
    const escondido = () => document.visibilityState === "hidden" && gravaCopia();
    const aoSair = (e) => {
      if (!estadoRef.current.porGuardar) return;
      gravaCopia();
      e.preventDefault(); // o navegador pergunta se quer mesmo sair
      e.returnValue = "";
    };
    const fecha = () => gravaCopia();
    document.addEventListener("visibilitychange", escondido);
    window.addEventListener("beforeunload", aoSair);
    window.addEventListener("pagehide", fecha);
    return () => {
      gravaCopia(); // se o programa sair do ecrã por causa de um erro, a cópia fica com o último estado
      clearInterval(t);
      document.removeEventListener("visibilitychange", escondido);
      window.removeEventListener("beforeunload", aoSair);
      window.removeEventListener("pagehide", fecha);
    };
  }, []);
  useEffect(() => {
    document.title =
      (projectName.trim() && projectName !== PROJETO_NOVO ? projectName.trim() + " · " : "") +
      "Esquemas de Ligação · Nexus ESECCinfãesCTE";
  }, [projectName]);
  // A roda do rato precisa de uma escuta «não passiva» para poder impedir o deslocamento da página
  useEffect(() => {
    const svg = svgRef.current;
    const roda = (e) => {
      e.preventDefault();
      const delta = Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode === 1 ? 33 : 1)));
      zoomTo(vistaRef.current.zoom * Math.exp(-delta * (e.ctrlKey ? 0.006 : 0.0014)), e.clientX, e.clientY);
    };
    svg.addEventListener("wheel", roda, { passive: false });
    return () => svg.removeEventListener("wheel", roda);
  }, []);
  // A escuta do teclado é registada uma vez e chama sempre a versão mais recente da função
  useEffect(() => {
    const tecla = (e) => teclasRef.current(e);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);
  teclasRef.current = (e) => {
    const emCampo = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "");
    const ctrl = e.ctrlKey || e.metaKey;
    const k = String(e.key || "").toLowerCase(); // com o Caps Lock ligado a tecla vem em maiúscula
    const comJanela = !!janela || !!pergunta;
    // Guardar e imprimir valem também com o cursor num campo de texto
    if (ctrl && !e.altKey && (k === "s" || k === "p")) {
      e.preventDefault();
      if (comJanela) return;
      if (k === "p") handlePrint();
      else if (e.shiftKey) setJanela({ tipo: "guardar" });
      else saveToStorage();
      return;
    }
    // Com uma janela aberta, os atalhos de edição não mexem no esquema que está por trás
    if (comJanela) {
      if (e.key === "Escape") pergunta ? responde(false) : setJanela(null);
      return;
    }
    if (emCampo) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    if (ctrl && !e.altKey) {
      const faz = {
        z: () => (e.shiftKey ? redo() : undo()),
        y: redo,
        d: () => sel && sel.no && duplica(sel.no),
      }[k];
      if (faz) {
        e.preventDefault();
        faz();
      }
      return;
    }
    if (e.altKey) return;
    const faz = {
      escape: () => {
        if (painelAberto) setPainelAberto(false);
        else if (wireStart) cancelaLigacao();
        else if (sel) setSel(null);
        else setTool("select");
      },
      delete: apagaSelecao,
      backspace: apagaSelecao,
      f2: () => sel && sel.no && comecaNome(sel.no),
      r: () => sel && sel.no && vira(sel.no),
      v: () => mudaFerramenta("select"),
      l: () => mudaFerramenta("wire"),
      e: () => mudaFerramenta("eraser"),
      t: () => setWireMode((m) => (m === "lines" ? "tags" : "lines")),
      a: () => fitView(),
      0: () => setJanela({ tipo: "biblioteca" }),
      "+": () => zoomTo(zoom * 1.2),
      "-": () => zoomTo(zoom / 1.2),
      "?": () => setJanela({ tipo: "ajuda" }),
    }[k];
    const seta = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (faz) {
      e.preventDefault();
      faz();
    } else if (seta && sel && sel.no) {
      e.preventDefault();
      const passo = e.shiftKey ? 1 : 10;
      moveNo(sel.no, seta[0] * passo, seta[1] * passo);
    }
  };
  const mudaFerramenta = (t) => {
    setTool(t);
    cancelaLigacao();
    if (t !== "select") setSel(null);
    setSobre(null);
    setPainelAberto(false);
  };
  const cancelaLigacao = () => {
    setWireStart(null);
    setCursor(null);
  };

  // ─── Interação com a tela (rato, caneta e dedos pelos mesmos eventos) ───
  const coord = (clientX, clientY) => {
    const r = svgRef.current.getBoundingClientRect();
    const { zoom: z, pan: p } = vistaRef.current;
    return { x: (clientX - r.left) / z - p.x, y: (clientY - r.top) / z - p.y };
  };
  // Pino debaixo do ponteiro. Com largo, conta a linha inteira do pino, incluindo o nome (para ligar pinos); sem ele,
  // só a zona da bola. folga: margem a mais, em píxeis do desenho, para os dedos
  const findPinAt = (pos, largo, folga) => {
    const m = folga || 0;
    // de cima para baixo na ordem de desenho: ganha o componente que está por cima
    for (let k = nodes.length - 1; k >= 0; k--) {
      const n = nodes[k];
      const w = getBlockWidth(n);
      if (
        pos.x < n.x - 13 - m ||
        pos.x > n.x + w + 13 + m ||
        pos.y < n.y - m ||
        pos.y > n.y + getBlockHeight(n) + m
      )
        continue;
      for (const side of ["L", "R"]) {
        const [pins, outros] = side === "L" ? [n.pinsL || [], n.pinsR || []] : [n.pinsR || [], n.pinsL || []];
        const dentro = side === "L" ? pos.x - n.x : n.x + w - pos.x; // distância ao bordo, para dentro do bloco
        const linha = (pos.y - n.y - HEADER_H - PIN_PAD) / PIN_H;
        let i = Math.floor(linha);
        if (i < 0 && linha * PIN_H > -m) i = 0;
        if (i >= pins.length && (linha - pins.length) * PIN_H < m) i = pins.length - 1;
        if (i < 0 || i >= pins.length || pins[i] === PINO_VAZIO) continue;
        const max = largo ? (outros[i] && outros[i] !== PINO_VAZIO ? w / 2 : w) : 12;
        if (dentro >= -13 - m && dentro <= max) return { nodeId: n.id, side, idx: i, pin: pins[i] };
      }
      // dentro deste bloco mas fora dos pinos: o que está por trás não conta
      if (pos.x > n.x + 2 && pos.x < n.x + w - 2 && pos.y > n.y && pos.y < n.y + getBlockHeight(n))
        return null;
    }
    return null;
  };
  const fiosDoPino = (p) =>
    wires.filter(
      (w) =>
        (w.srcNode === p.nodeId && w.srcSide === p.side && w.srcIdx === p.idx) ||
        (w.dstNode === p.nodeId && w.dstSide === p.side && w.dstIdx === p.idx),
    );
  // O que está num ponto do ecrã: o cabo ou o componente desenhado por cima, e o pino mais perto
  const alvoEm = (e) => {
    const dedo = e.pointerType === "touch";
    const a = { pino: null, fio: null, no: null };
    const pos = coord(e.clientX, e.clientY);
    a.pino = findPinAt(pos, tool === "wire", dedo ? 10 / vistaRef.current.zoom : 0);
    // um dedo tapa o sítio onde toca: se não acertar em nada, tenta à volta
    for (const [dx, dy] of dedo
      ? [
          [0, 0],
          [0, -9],
          [0, 9],
          [-9, 0],
          [9, 0],
        ]
      : [[0, 0]]) {
      const el = document.elementFromPoint(e.clientX + dx, e.clientY + dy);
      if (!el || !el.closest || !svgRef.current.contains(el)) continue;
      const fio = el.closest("[data-fio]"),
        no = el.closest("[data-no]");
      if (fio) a.fio = fio.getAttribute("data-fio");
      else if (no) a.no = no.getAttribute("data-no");
      if (fio || no) break;
    }
    // com a borracha, um pino com um só cabo vale pelo cabo; sem cabos, vale pelo componente
    if (tool === "eraser" && a.pino) {
      const fs = fiosDoPino(a.pino);
      if (fs.length === 1) a.fio = fs[0].id;
      if (fs.length < 2) a.pino = null;
    }
    return a;
  };
  // Clique ou toque sem arrastar
  const toca = (alvo, e) => {
    const agora = performance.now();
    const u = ultimoToque.current;
    const duplo = !!u && agora - u.t < 450 && Math.hypot(e.clientX - u.x, e.clientY - u.y) < 14;
    ultimoToque.current = duplo ? null : { t: agora, x: e.clientX, y: e.clientY };
    if (tool === "wire") {
      if (!alvo.pino) return;
      if (!wireStart || !nodes.some((n) => n.id === wireStart.nodeId)) {
        setWireStart(alvo.pino);
        setSel(null);
      } else {
        criaCabo(wireStart, alvo.pino); // no mesmo pino não cria nada: serve para cancelar
        cancelaLigacao();
      }
    } else if (tool === "eraser") {
      if (alvo.fio) deleteWire(alvo.fio);
      else if (alvo.pino)
        showNotice(
          "nota",
          `O pino ${alvo.pino.pin} tem ${fiosDoPino(alvo.pino).length} cabos: ${toque} no cabo que quer apagar.`,
          4500,
        );
      else if (alvo.no) deleteNode(alvo.no);
    } else if (alvo.no) {
      setSel({ no: alvo.no });
      if (duplo) comecaNome(alvo.no);
    } else if (alvo.fio) {
      setSel({ fio: alvo.fio });
      if (duplo) {
        setPainelAberto(true);
        setTimeout(() => nomeCaboRef.current && nomeCaboRef.current.select(), 60);
      }
    } else setSel(null); // no vazio, tira a seleção
  };
  const medeDedos = () => {
    const [a, b] = [...ponteiros.current.values()];
    return { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  const acabaGesto = () => {
    const g = gesto.current;
    if (g && g.tipo === "no" && g.moveu) memoriza(g.antes); // vai para o histórico o estado de antes do arrasto
    gesto.current = null;
    setAMover("");
  };
  const aoPremir = (e) => {
    const svg = svgRef.current;
    // Um campo com o foco (nome do projeto, mudar o nome) fecha-se ao clicar ou tocar na tela
    const ae = document.activeElement;
    if (ae && ae !== document.body && ae.blur) ae.blur();
    if (editLabel) {
      gesto.current = { tipo: "nada" }; // este toque só confirmou o nome novo
      return;
    }
    try {
      svg.setPointerCapture(e.pointerId); // o arrasto continua a contar fora da tela
    } catch (err) {}
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ponteiros.current.size === 2) {
      acabaGesto();
      cancelaLigacao();
      const m = medeDedos();
      gesto.current = { tipo: "dedos", dist: m.dist, zoom: vistaRef.current.zoom, ancora: coord(m.x, m.y) };
      return;
    }
    if (ponteiros.current.size > 2) return;
    const pos = coord(e.clientX, e.clientY);
    const alvo = alvoEm(e);
    const base = { x0: e.clientX, y0: e.clientY, alvo, moveu: false };
    if (e.button === 0 && tool === "select" && alvo.no) {
      const n = nodes.find((x) => x.id === alvo.no);
      gesto.current = {
        ...base,
        tipo: "no",
        id: n.id,
        dx: pos.x - n.x,
        dy: pos.y - n.y,
        antes: { nodes, wires },
      };
      setSel({ no: n.id });
    } else if (e.button === 0 && tool === "wire" && alvo.pino) gesto.current = { ...base, tipo: "ligar" };
    else gesto.current = { ...base, tipo: "vista", pan: pan, soMover: e.button !== 0 };
  };
  const aoMover = (e) => {
    const p = ponteiros.current.get(e.pointerId);
    const g = gesto.current;
    if (!p || !g) {
      if (e.pointerType !== "touch" && !ponteiros.current.size) realca(e);
      return;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    if (g.tipo === "dedos") {
      if (ponteiros.current.size < 2) return;
      // o ponto do desenho que estava entre os dois dedos acompanha-os: amplia e desloca ao mesmo tempo
      const m = medeDedos();
      const r = svgRef.current.getBoundingClientRect();
      const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, (g.zoom * m.dist) / g.dist));
      aplicaVista(z, { x: (m.x - r.left) / z - g.ancora.x, y: (m.y - r.top) / z - g.ancora.y });
      return;
    }
    if (g.tipo === "nada") return;
    if (!g.moveu) {
      if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) <= (e.pointerType === "touch" ? 8 : 3)) return;
      g.moveu = true;
      if (g.tipo !== "ligar") setAMover(g.tipo);
      setSobre(null);
      if (g.tipo === "ligar") {
        setWireStart(g.alvo.pino);
        setSel(null);
      }
    }
    const pos = coord(e.clientX, e.clientY);
    if (g.tipo === "no") {
      const x = pos.x - g.dx,
        y = pos.y - g.dy;
      setNodes((ns) => ns.map((n) => (n.id === g.id ? { ...n, x, y } : n)));
    } else if (g.tipo === "vista") {
      const z = vistaRef.current.zoom;
      aplicaVista(z, { x: g.pan.x + (e.clientX - g.x0) / z, y: g.pan.y + (e.clientY - g.y0) / z });
    } else {
      setCursor(pos);
      setSobre({ pino: alvoEm(e).pino });
    }
  };
  const aoLargar = (e) => {
    const g = gesto.current;
    ponteiros.current.delete(e.pointerId);
    if (!g) return;
    if (g.tipo === "dedos" || g.tipo === "nada") {
      // ao levantar o primeiro dos dois dedos, o outro não fica a arrastar nada
      gesto.current = ponteiros.current.size ? { tipo: "nada" } : null;
      return;
    }
    acabaGesto();
    if (g.moveu) {
      if (g.tipo === "ligar") {
        const fim = alvoEm(e).pino;
        if (fim) criaCabo(g.alvo.pino, fim);
        cancelaLigacao();
      }
    } else if (!g.soMover) toca(g.alvo, e);
  };
  const aoCancelar = (e) => {
    ponteiros.current.delete(e.pointerId);
    if (gesto.current && gesto.current.tipo === "ligar") cancelaLigacao();
    acabaGesto();
  };
  // Realce do que está debaixo do rato (e a ponta livre do cabo que se está a ligar)
  const realca = (e) => {
    const a = alvoEm(e);
    const novo =
      tool === "wire"
        ? { pino: a.pino }
        : a.fio
          ? { fio: a.fio }
          : a.pino
            ? { pino: a.pino, no: a.no }
            : a.no
              ? { no: a.no }
              : null;
    setSobre((s) => {
      if (!novo || (!novo.pino && !novo.fio && !novo.no)) return s === null ? s : null;
      if (
        s &&
        s.fio === novo.fio &&
        s.no === novo.no &&
        (mesmoPino(s.pino, novo.pino) || (!s.pino && !novo.pino))
      )
        return s;
      return novo;
    });
    if (wireStart) setCursor(coord(e.clientX, e.clientY));
  };

  // ─── O que se desenha ───
  const tema = TEMAS[tela];
  const fios = useMemo(
    () => (wireMode === "lines" ? dispoeFios(nodes, wires) : []),
    [nodes, wires, wireMode],
  );
  const etiquetas = useMemo(
    () => (wireMode === "tags" ? dispoeEtiquetas(nodes, wires) : []),
    [nodes, wires, wireMode],
  );
  const ligados = useMemo(() => pinosLigados(wires), [wires]);
  // Avisos: não dependem da posição dos componentes, por isso não se recalculam durante um arrasto
  const nosParaAvisos = useEstavel(nodes, iguaisSemPosicao);
  const avisos = useMemo(() => calculaAvisos(nosParaAvisos, wires), [nosParaAvisos, wires]);
  const gruposDeAvisos = useMemo(() => agrupaAvisos(avisos), [avisos]);
  // Clicar num aviso mostra o cabo ou o componente; se forem vários, cada clique passa ao seguinte
  const mostraAlvo = (alvos) => {
    const i = sel ? alvos.findIndex((a) => (a.fio ? a.fio === sel.fio : a.no === sel.no)) : -1;
    const a = alvos[(i + 1) % alvos.length];
    const w = a.fio && wires.find((x) => x.id === a.fio);
    const ids = w ? [w.srcNode, w.dstNode] : [a.no];
    const { zoom: z, pan: p } = vistaRef.current;
    const medida = medeTela();
    const fora = nodes.some(
      (n) =>
        ids.includes(n.id) &&
        (n.x < -p.x ||
          n.y < -p.y ||
          n.x + getBlockWidth(n) > medida.w / z - p.x ||
          n.y + getBlockHeight(n) > medida.h / z - p.y),
    );
    mudaFerramenta("select");
    setSel(a);
    if (fora) fitView();
  };
  const noSel = sel && sel.no ? nodes.find((n) => n.id === sel.no) : null;
  const fioSel = sel && sel.fio ? wires.find((w) => w.id === sel.fio) : null;
  const nomeDe = (id) => (nodes.find((n) => n.id === id) || {}).name || "?";
  const pinoDe = (id, lado, i) => {
    const n = nodes.find((x) => x.id === id);
    return (n && ((lado === "L" ? n.pinsL : n.pinsR) || [])[i]) || "?";
  };
  const estadoDoFio = (id) =>
    sobre && sobre.fio === id
      ? tool === "eraser"
        ? "apagar"
        : "sobre"
      : fioSel && fioSel.id === id
        ? "sel"
        : "";
  const realceDoNo = (id) =>
    tool === "eraser" && sobre && sobre.no === id && !sobre.pino
      ? tema.apagar
      : sel && sel.no === id
        ? tema.realce
        : null;
  const passoGrelha = zoom < 0.5 ? 36 : 18;
  const noInicio = wireStart && nodes.find((n) => n.id === wireStart.nodeId);

  // Cabo em curso: do 1.º pino ao cursor ou ao pino que está debaixo dele
  const desenhaLigacao = () => {
    if (!noInicio) return null;
    const p1 = getPinPos(noInicio, wireStart.side, wireStart.idx);
    const pinoFim = sobre && sobre.pino && !mesmoPino(sobre.pino, wireStart) ? sobre.pino : null;
    const noFim = pinoFim && nodes.find((n) => n.id === pinoFim.nodeId);
    const p2 = noFim ? getPinPos(noFim, pinoFim.side, pinoFim.idx) : cursor;
    const cor = cabo.color ? ajustaCor(corNoTema(cabo.color, tema), tema.fundo, 3) : tema.realce;
    const lado2 = noFim ? pinoFim.side : p2 && p2.x > p1.x ? "L" : "R";
    return (
      <g pointerEvents="none">
        {p2 && (
          <path
            d={getWireGeometry(p1, wireStart.side, p2, lado2).d}
            fill="none"
            stroke={cor}
            strokeWidth={2.5}
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
        )}
        <circle cx={p1.x} cy={p1.y} r={9} fill="none" stroke={cor} strokeWidth={2.5} />
      </g>
    );
  };
  // Nome e tipo do pino debaixo do rato
  const desenhaPino = () => {
    if (!sobre || !sobre.pino || aMover) return null;
    const { nodeId, side, idx, pin } = sobre.pino;
    const n = nodes.find((x) => x.id === nodeId);
    if (!n) return null;
    const p = getPinPos(n, side, idx);
    const tipo = TIPO_DE_PINO.get(((side === "L" ? n.pinsLTypes : n.pinsRTypes) || [])[idx]);
    const legenda = tipo && tipo.label !== pin ? `${pin} · ${tipo.label}` : pin;
    const larg = [...legenda].length * 6.6 + 16;
    const x = side === "L" ? p.x - 15 - larg : p.x + 15;
    return (
      <g pointerEvents="none">
        <circle cx={p.x} cy={p.y} r={9} fill="none" stroke={tema.realce} strokeWidth={2} />
        <rect x={x} y={p.y - 11} width={larg} height={22} rx={6} fill={tema.tinta} />
        <text x={x + 8} y={p.y + 4} fontSize={11} fontWeight={600} fontFamily={LETRA_MONO} fill={tema.corpo}>
          {legenda}
        </text>
      </g>
    );
  };
  // Campo de mudar o nome, por cima do cabeçalho do bloco
  const desenhaRenomear = () => {
    const n = editLabel && nodes.find((x) => x.id === editLabel.id);
    if (!n) return null;
    return (
      <input
        ref={renomearRef}
        type="text"
        className="nx-renomear"
        aria-label="Nome do componente"
        maxLength={LIMITES.nome}
        value={editLabel.texto}
        style={{
          left: (n.x + pan.x) * zoom,
          top: (n.y + pan.y) * zoom,
          width: Math.max(120, getBlockWidth(n) * zoom),
          height: Math.max(28, HEADER_H * zoom),
          fontSize: Math.max(13, TITULO_PX * zoom),
        }}
        onChange={(e) => setEditLabel({ ...editLabel, texto: e.target.value })}
        onBlur={() => acabaNome(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") acabaNome(true);
          else if (e.key === "Escape") {
            e.stopPropagation();
            acabaNome(false);
          }
        }}
      />
    );
  };

  // ─── Peças do painel ───
  const FERRAMENTAS = [
    { id: "select", icone: "selecionar", nome: "Selecionar", tecla: "V" },
    { id: "wire", icone: "ligar", nome: "Ligar pinos", tecla: "L" },
    { id: "eraser", icone: "borracha", nome: "Borracha", tecla: "E" },
  ];
  const dica =
    tool === "wire"
      ? noInicio
        ? `${noInicio.name}, ${wireStart.pin}: ${toque} no segundo pino${tatil ? "" : " (Escape cancela)"}`
        : `${toque} num pino e depois no outro, ou arraste entre eles`
      : tool === "eraser"
        ? `${toque} no cabo ou no componente que quer apagar`
        : fioSel
          ? `altere o cabo no painel ou apague-o${tatil ? "" : " com Delete"}`
          : noSel
            ? `arraste para mover; duplo ${toque} muda o nome`
            : `arraste os componentes; ${toque} num cabo para o alterar`;
  const painelDoCabo = (
    <section className="nx-opcoes" data-sec="cabo">
      <h2>Próximo cabo</h2>
      <div className="nx-pilha">
        <Campo rotulo="Nome">
          <input
            type="text"
            value={cabo.label}
            maxLength={LIMITES.cabo}
            placeholder="Automático, pelos pinos"
            onChange={(e) => setCabo({ ...cabo, label: e.target.value })}
          />
        </Campo>
        <PaletaDeCores
          rotulo="Cor"
          automatica
          cor={cabo.color}
          onCor={(cor, c) =>
            // uma cor da legenda dá também o nome ao cabo; «Automática» volta ao nome e à cor automáticos
            setCabo({
              ...cabo,
              color: cor,
              escolhida: cor !== null,
              label: c ? c.label : cor === null ? "" : cabo.label,
            })
          }
        />
        {(cabo.label.trim() || cabo.color) && (
          <p className="nx-nota" data-nota="proximo">
            {cabo.label.trim() ? "O nome vale só para o próximo cabo. " : ""}
            {cabo.color
              ? cabo.escolhida
                ? "A cor continua depois nos sinais simples."
                : "A cor continua nos sinais simples. A alimentação, o GND e os barramentos têm a da legenda."
              : ""}
          </p>
        )}
        <details>
          <summary>Propriedades do cabo</summary>
          <div style={{ marginTop: 8 }}>
            <PropriedadesDoCabo
              automatica
              cabo={cabo}
              onMuda={(campo, v) => setCabo({ ...cabo, [campo]: v })}
            />
          </div>
        </details>
      </div>
    </section>
  );
  const painelDoNo = () => {
    const ligacoes = wires.filter((w) => w.srcNode === noSel.id || w.dstNode === noSel.id);
    const nL = (noSel.pinsL || []).length,
      nR = (noSel.pinsR || []).length;
    return (
      <section className="nx-opcoes" data-sec="componente">
        <h2>Componente</h2>
        <div className="nx-pilha">
          <div>
            <div className="nx-nome">{noSel.name}</div>
            <div className="nx-nota">{`${noSel.cat} · ${plural(nL + nR, "pino", "pinos")} · ${plural(ligacoes.length, "ligação", "ligações")}`}</div>
          </div>
          <div className="nx-par">
            <button
              type="button"
              className="nx-btn"
              title="Mudar o nome (F2)"
              data-acao="renomear"
              onClick={() => comecaNome(noSel.id)}
            >
              Nome
            </button>
            <button
              type="button"
              className="nx-btn"
              title="Mudar, juntar ou remover pinos"
              data-acao="editar-pinos"
              onClick={() => setJanela({ tipo: "pinos", id: noSel.id })}
            >
              Pinos
            </button>
            <button
              type="button"
              className="nx-btn"
              title="Trocar os pinos de lado, com os cabos (R)"
              data-acao="virar"
              onClick={() => vira(noSel.id)}
            >
              Virar
            </button>
            <button
              type="button"
              className="nx-btn"
              title="Duplicar (Ctrl+D)"
              data-acao="duplicar"
              onClick={() => duplica(noSel.id)}
            >
              Duplicar
            </button>
          </div>
          {ligacoes.length > 0 && (
            <ul className="nx-lista" aria-label="Cabos deste componente">
              {ligacoes.map((w) => {
                const daqui = w.srcNode === noSel.id;
                return (
                  <li key={w.id}>
                    <button type="button" title="Ver este cabo" onClick={() => setSel({ fio: w.id })}>
                      <i className="nx-bola" style={{ background: w.color }} />
                      <b>{w.label || "—"}</b>
                      <span>
                        {"→ "}
                        {daqui
                          ? `${nomeDe(w.dstNode)} · ${pinoDe(w.dstNode, w.dstSide, w.dstIdx)}`
                          : `${nomeDe(w.srcNode)} · ${pinoDe(w.srcNode, w.srcSide, w.srcIdx)}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {avisos
            .filter((a) => a.no === noSel.id && a.severity !== "info")
            .map((a, i) => (
              <div key={i} className={"nx-recado " + a.severity}>
                {a.msg}
              </div>
            ))}
        </div>
      </section>
    );
  };
  const painelDoFio = () => {
    const deste = avisos.filter((a) => a.fio === fioSel.id);
    return (
      <section className="nx-opcoes" data-sec="fio">
        <h2>Cabo</h2>
        <div className="nx-pilha">
          <div className="nx-nota">
            {nomeDe(fioSel.srcNode)} · <b>{pinoDe(fioSel.srcNode, fioSel.srcSide, fioSel.srcIdx)}</b>
            {" → "}
            {nomeDe(fioSel.dstNode)} · <b>{pinoDe(fioSel.dstNode, fioSel.dstSide, fioSel.dstIdx)}</b>
          </div>
          <Campo rotulo="Nome">
            <input
              ref={nomeCaboRef}
              type="text"
              value={fioSel.label || ""}
              maxLength={LIMITES.cabo}
              onChange={(e) => mudaFio(fioSel.id, "label", e.target.value, true)}
              onBlur={fimEdicao}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.target.blur();
              }}
            />
          </Campo>
          <PaletaDeCores
            rotulo="Cor no desenho"
            cor={fioSel.color}
            onCor={(cor, c) => mudaFio(fioSel.id, "color", cor, !c)}
          />
          <PropriedadesDoCabo
            cabo={fioSel}
            onMuda={(campo, v) => mudaFio(fioSel.id, campo, v, /^(lengthCm|voltageV|currentMA)$/.test(campo))}
            onFim={fimEdicao}
          />
          {deste.map((a, i) => (
            <div key={i} className={"nx-recado " + a.severity}>
              {a.msg}
            </div>
          ))}
        </div>
      </section>
    );
  };
  const abreCriador = (tipo, nome) => setJanela({ tipo: "criador", qual: tipo, nome: nome || "" });
  const escolheFicheiro = () => ficheiroRef.current.click();
  const MANUAL = "Nexus_ESECCinfaesCTE_Manual_Esquemas.html";
  const imagens = useMemo(() => recursosDaPagina().imagens, []);

  // ─── Ecrã ───
  return (
    <div className="nx-app" data-tela={tela}>
      <style>{ESTILOS}</style>
      <header className="nx-topo">
        <div className="nx-marca">
          {imagens.logotipo && (
            <img src={imagens.logotipo} alt="ES/3 Prof. Dr. Flávio F. Pinto Resende, Cinfães" />
          )}
          <div>
            <h1>Esquemas de Ligação</h1>
            <p>Nexus ESECCinfãesCTE</p>
          </div>
        </div>
        <input
          type="text"
          className="nx-titulo"
          value={projectName}
          maxLength={LIMITES.nome}
          aria-label="Nome do projeto"
          title="Nome do projeto"
          data-acao="nome-do-projeto"
          onChange={(e) => setProjectName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.target.blur();
          }}
        />
        <button
          type="button"
          className="nx-bt"
          title="Guardar neste navegador (Ctrl+S)"
          aria-label="Guardar"
          data-acao="guardar"
          onClick={() => saveToStorage()}
        >
          <Icone nome="guardar" /> <span>Guardar</span>
        </button>
        <button
          type="button"
          className="nx-bt"
          title="Abrir um projeto guardado neste navegador"
          aria-label="Abrir"
          data-acao="abrir"
          onClick={abreLista}
        >
          <Icone nome="abrir" /> <span>Abrir</span>
        </button>
        <Menu
          rotulo="Ficheiro"
          icone="ficheiro"
          acao="ficheiro"
          itens={[
            { nome: "Novo projeto", icone: "novo", acao: "novo", faz: novoProjeto },
            {
              nome: "Guardar como…",
              icone: "guardarComo",
              acao: "guardar-como",
              faz: () => setJanela({ tipo: "guardar" }),
            },
            null,
            { nome: "Descarregar projeto", icone: "descarregar", acao: "descarregar", faz: exportFile },
            {
              nome: "Abrir ficheiro de projeto…",
              icone: "carregar",
              acao: "abrir-ficheiro",
              faz: escolheFicheiro,
            },
            null,
            { nome: "Esquema em HTML", icone: "codigo", acao: "exportar-html", faz: exportHTML },
            { nome: "Imagem SVG", icone: "imagem", acao: "exportar-svg", faz: exportSVG },
            { nome: "Imagem PNG", icone: "imagem", acao: "exportar-png", faz: exportPNG },
            {
              nome: "Limpar tudo",
              icone: "lixo",
              so: "nx-so-estreito",
              acao: "limpar-tudo",
              faz: limpaTudo,
            },
            {
              nome: "Teclas e gestos",
              icone: "ajuda",
              so: "nx-so-estreito",
              acao: "ver-ajuda",
              faz: () => setJanela({ tipo: "ajuda" }),
            },
            { nome: "Manual", icone: "manual", href: MANUAL, fora: true, so: "nx-so-medio" },
            { nome: "Nexus", icone: "nexus", href: "index.html", so: "nx-so-medio" },
          ]}
        />
        <span className="nx-espaco" />
        <nav className="nx-ligacoes" aria-label="Ligações">
          <a href={MANUAL} target="_blank" rel="noopener" title="Manual dos Esquemas de Ligação">
            Manual
          </a>
          <a href="index.html" title="Voltar ao Nexus">
            Nexus
          </a>
        </nav>
        <button
          type="button"
          className="nx-bt principal"
          title="Abrir a folha para imprimir (Ctrl+P)"
          aria-label="Imprimir esquema"
          data-acao="imprimir"
          onClick={handlePrint}
        >
          <Icone nome="imprimir" /> <span>Imprimir esquema</span>
        </button>
        <input
          ref={ficheiroRef}
          type="file"
          accept=".json,application/json"
          aria-label="Ficheiro do projeto"
          style={{ display: "none" }}
          onChange={(e) => {
            importFile(e.target.files && e.target.files[0]);
            e.target.value = ""; // para se poder abrir outra vez o mesmo ficheiro
          }}
        />
      </header>
      <div className="nx-filete" role="presentation" />
      <section className="nx-faixa" aria-label="Vista e zoom">
        <button
          type="button"
          className="nx-btn icone nx-so-largo"
          aria-expanded={!painelEscondido}
          aria-controls="nx-painel"
          aria-label={painelEscondido ? "Mostrar as ferramentas" : "Esconder as ferramentas"}
          title={painelEscondido ? "Mostrar as ferramentas" : "Esconder as ferramentas"}
          data-acao="esconder-painel"
          onClick={() => setPainelEscondido(!painelEscondido)}
        >
          <Icone nome="painel" />
        </button>
        <div className="nx-grupo">
          <span className="nx-rotulo" aria-hidden="true">
            Vista
          </span>
          <div className="nx-seg" role="group" aria-label="Como se veem as ligações">
            <button
              type="button"
              aria-pressed={wireMode === "lines"}
              title="Ver os cabos (tecla T)"
              aria-label="Cabos"
              data-modo="lines"
              onClick={() => setWireMode("lines")}
            >
              <Icone nome="cabos" /> <span>Cabos</span>
            </button>
            <button
              type="button"
              aria-pressed={wireMode === "tags"}
              title="Ver etiquetas junto dos pinos, sem cabos (tecla T)"
              aria-label="Etiquetas"
              data-modo="tags"
              onClick={() => setWireMode("tags")}
            >
              <Icone nome="etiqueta" /> <span>Etiquetas</span>
            </button>
          </div>
        </div>
        <div className="nx-grupo fim">
          <button
            type="button"
            className="nx-btn icone nx-so-estreito"
            disabled={!history.length}
            title="Anular"
            aria-label="Anular"
            data-acao="anular"
            onClick={undo}
          >
            <Icone nome="anular" />
          </button>
          <button
            type="button"
            className="nx-btn icone nx-so-estreito"
            disabled={!redoStack.length}
            title="Refazer"
            aria-label="Refazer"
            data-acao="refazer"
            onClick={redo}
          >
            <Icone nome="refazer" />
          </button>
          <button
            type="button"
            className="nx-btn icone"
            aria-pressed={tela === "escura"}
            title={tela === "escura" ? "Voltar à tela clara" : "Tela escura (útil em projeção)"}
            aria-label="Tela escura"
            data-acao="tela-escura"
            onClick={() => mudaTela(tela === "escura" ? "clara" : "escura")}
          >
            <Icone nome="lua" />
          </button>
          <button
            type="button"
            className="nx-btn nx-so-largo"
            title="Mostrar o esquema inteiro (tecla A)"
            data-acao="ajustar"
            onClick={() => fitView()}
          >
            Ajustar
          </button>
          <button
            type="button"
            className="nx-btn icone nx-so-estreito"
            title="Mostrar o esquema inteiro"
            aria-label="Ajustar"
            data-acao="ajustar"
            onClick={() => fitView()}
          >
            <Icone nome="ajustar" />
          </button>
          <button
            type="button"
            className="nx-btn icone nx-so-largo"
            title="Afastar (tecla −)"
            aria-label="Afastar"
            data-acao="reduzir"
            onClick={() => zoomTo(vistaRef.current.zoom / 1.2)}
          >
            <Icone nome="menos" />
          </button>
          <button
            type="button"
            className="nx-btn nx-zoom nx-so-largo"
            title="Voltar a 100 %"
            data-acao="zoom"
            onClick={() => zoomTo(1)}
          >
            {`${Math.round(zoom * 100)} %`}
          </button>
          <button
            type="button"
            className="nx-btn icone nx-so-largo"
            title="Aproximar (tecla +)"
            aria-label="Aproximar"
            data-acao="ampliar"
            onClick={() => zoomTo(vistaRef.current.zoom * 1.2)}
          >
            <Icone nome="mais" />
          </button>
          <button
            type="button"
            className="nx-btn icone nx-so-largo"
            title="Teclas e gestos (tecla ?)"
            aria-label="Teclas e gestos"
            data-acao="ajuda"
            onClick={() => setJanela({ tipo: "ajuda" })}
          >
            <Icone nome="ajuda" />
          </button>
        </div>
      </section>

      <div className="nx-corpo">
        <div
          className={"nx-cortina" + (painelAberto ? " aberta" : "")}
          onClick={() => setPainelAberto(false)}
        />
        <aside
          id="nx-painel"
          className={"nx-painel" + (painelAberto ? " aberto" : "") + (painelEscondido ? " escondido" : "")}
          aria-label="Ferramentas e opções"
        >
          <section>
            <h2>Ferramentas</h2>
            <div className="nx-ferr">
              {FERRAMENTAS.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  aria-pressed={tool === f.id}
                  title={`${f.nome} (tecla ${f.tecla})`}
                  data-ferramenta={f.id}
                  onClick={() => mudaFerramenta(f.id)}
                >
                  <kbd aria-hidden="true">{f.tecla}</kbd>
                  <Icone nome={f.icone} t={22} />
                  {f.nome}
                </button>
              ))}
            </div>
          </section>
          <button
            type="button"
            className="nx-btn cheio largo"
            title="Escolher na biblioteca (tecla 0)"
            data-acao="adicionar"
            onClick={() => setJanela({ tipo: "biblioteca" })}
          >
            <Icone nome="mais" /> Adicionar componente
          </button>
          {tool === "wire" && painelDoCabo}
          {noSel && painelDoNo()}
          {fioSel && painelDoFio()}
          <section>
            <h2>Edição</h2>
            <div className="nx-par">
              <button
                type="button"
                className="nx-btn"
                disabled={!history.length}
                title="Anular (Ctrl+Z)"
                data-acao="anular"
                onClick={undo}
              >
                <Icone nome="anular" /> Anular
              </button>
              <button
                type="button"
                className="nx-btn"
                disabled={!redoStack.length}
                title="Refazer (Ctrl+Y)"
                data-acao="refazer"
                onClick={redo}
              >
                <Icone nome="refazer" /> Refazer
              </button>
            </div>
            <div className="nx-par">
              <button
                type="button"
                className="nx-btn perigo"
                disabled={!noSel && !fioSel}
                title="Apagar o componente ou o cabo selecionado (Delete)"
                data-acao="apagar"
                onClick={apagaSelecao}
              >
                Apagar seleção
              </button>
              <button
                type="button"
                className="nx-btn perigo"
                disabled={!nodes.length}
                title="Apagar tudo o que está na tela"
                data-acao="limpar"
                onClick={limpaTudo}
              >
                Limpar tudo
              </button>
            </div>
          </section>
          {gruposDeAvisos.length > 0 && (
            <section data-sec="avisos">
              <h2>
                Avisos <span className="n">{gruposDeAvisos.length}</span>
              </h2>
              <div className="nx-pilha" style={{ gap: 6 }}>
                {gruposDeAvisos.slice(0, 40).map((a) => (
                  <button
                    type="button"
                    key={a.severity + a.msg}
                    className={"nx-recado " + a.severity}
                    title={a.alvos.length > 1 ? "Mostrar no esquema, um de cada vez" : "Mostrar no esquema"}
                    onClick={() => mostraAlvo(a.alvos)}
                  >
                    {a.severity === "red" && <b className="grave">Corrigir. </b>}
                    <b>{a.titulos.join(", ")}:</b> {a.msg}
                  </button>
                ))}
                {gruposDeAvisos.length > 40 && (
                  <p className="nx-nota">{`Mais ${gruposDeAvisos.length - 40} na folha impressa.`}</p>
                )}
              </div>
            </section>
          )}
          <details className="nx-detalhe">
            <summary>Legenda dos pinos</summary>
            <div className="nx-legenda">
              {PIN_TYPES.map((t) => (
                <span key={t.id}>
                  <i className="nx-bola" style={{ background: t.color }} />
                  {t.label}
                </span>
              ))}
            </div>
          </details>
          <p className="nx-credito">
            ES/3 Prof. Dr. Flávio F. Pinto Resende, Cinfães
            <br />
            Desenvolvido por Avelino A. Colaço · v{VERSAO}
          </p>
        </aside>

        <main
          className="nx-tela"
          ref={telaRef}
          style={{ background: tema.fundo }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <svg
            ref={svgRef}
            data-tela="1"
            role="application"
            aria-label={`Tela do esquema: ${plural(nodes.length, "componente", "componentes")} e ${plural(wires.length, "ligação", "ligações")}`}
            viewBox={`${-pan.x} ${-pan.y} ${canvasSize.w / zoom} ${canvasSize.h / zoom}`}
            style={{
              cursor:
                aMover === "no"
                  ? "grabbing"
                  : aMover === "vista"
                    ? "move"
                    : tool === "wire"
                      ? "crosshair"
                      : sobre && (sobre.fio || (tool === "eraser" && (sobre.no || sobre.pino)))
                        ? "pointer"
                        : sobre && sobre.no
                          ? "grab"
                          : "default",
            }}
            onPointerDown={aoPremir}
            onPointerMove={aoMover}
            onPointerUp={aoLargar}
            onPointerCancel={aoCancelar}
            onPointerLeave={() => !ponteiros.current.size && setSobre(null)}
            onMouseDown={(e) => e.button === 1 && e.preventDefault()}
          >
            <defs>
              <pattern
                id="grelha-tela"
                width={passoGrelha}
                height={passoGrelha}
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx={passoGrelha / 2}
                  cy={passoGrelha / 2}
                  r={Math.min(1.6, 0.95 / zoom)}
                  fill={tema.ponto}
                />
              </pattern>
            </defs>
            <rect
              x={-pan.x}
              y={-pan.y}
              width={canvasSize.w / zoom}
              height={canvasSize.h / zoom}
              fill="url(#grelha-tela)"
            />
            {fios.map((f) => (
              <Fio
                key={f.w.id}
                id={f.w.id}
                d={f.d}
                cor={f.w.color}
                tema={tema}
                estado={estadoDoFio(f.w.id)}
                alvo
              />
            ))}
            {nodes.map((n) => (
              <Bloco key={n.id} n={n} tema={tema} ligados={ligados} realce={realceDoNo(n.id)} />
            ))}
            {fios.map(
              (f) =>
                f.nome && (
                  <NomeDoFio
                    key={f.w.id}
                    id={f.w.id}
                    nome={f.w.label}
                    x={f.nome.caixa[0]}
                    y={f.nome.caixa[1]}
                    larg={f.nome.caixa[2] - f.nome.caixa[0]}
                    cor={f.w.color}
                    tema={tema}
                    estado={estadoDoFio(f.w.id)}
                  />
                ),
            )}
            {etiquetas.map((e) => {
              const ativo = (sobre && sobre.fio) || (fioSel && fioSel.id) || null;
              const aqui = ativo && e.fios.includes(ativo); // também os que só contam em «+2»
              return (
                <Etiqueta
                  key={e.chave}
                  e={e}
                  tema={tema}
                  fioAtivo={aqui ? ativo : null}
                  apagar={tool === "eraser"}
                />
              );
            })}
            {desenhaLigacao()}
            {desenhaPino()}
          </svg>
          {desenhaRenomear()}
          {(noSel || fioSel) && !editLabel && (
            <div className="nx-rapida nx-so-estreito" role="toolbar" aria-label="Ações sobre a seleção">
              {noSel && (
                <>
                  <button
                    type="button"
                    className="nx-ib"
                    aria-label="Mudar o nome"
                    onClick={() => comecaNome(noSel.id)}
                  >
                    <Icone nome="lapis" />
                  </button>
                  <button
                    type="button"
                    className="nx-ib"
                    aria-label="Editar pinos"
                    onClick={() => setJanela({ tipo: "pinos", id: noSel.id })}
                  >
                    <Icone nome="placa" />
                  </button>
                  <button
                    type="button"
                    className="nx-ib"
                    aria-label="Virar"
                    data-acao="virar-rapido"
                    onClick={() => vira(noSel.id)}
                  >
                    <Icone nome="virar" />
                  </button>
                  <button
                    type="button"
                    className="nx-ib"
                    aria-label="Duplicar"
                    onClick={() => duplica(noSel.id)}
                  >
                    <Icone nome="copiar" />
                  </button>
                </>
              )}
              {fioSel && (
                <button type="button" className="nx-ib" onClick={() => setPainelAberto(true)}>
                  <Icone nome="lapis" /> Alterar {fioSel.label}
                </button>
              )}
              <button
                type="button"
                className="nx-ib perigo"
                aria-label="Apagar"
                data-acao="apagar-rapido"
                onClick={apagaSelecao}
              >
                <Icone nome="lixo" />
              </button>
            </div>
          )}
          {nodes.length === 0 && (
            <div className="nx-vazio">
              <h2>Comece pela placa</h2>
              <p>Adicione os componentes, ligue os pinos e imprima a folha com a tabela de ligações.</p>
              <button
                type="button"
                className="nx-btn cheio"
                data-acao="comecar"
                onClick={() => setJanela({ tipo: "biblioteca" })}
              >
                <Icone nome="mais" /> Adicionar componente
              </button>
            </div>
          )}
        </main>
      </div>

      <nav className="nx-fundo" aria-label="Ferramentas">
        {FERRAMENTAS.map((f) => (
          <button
            type="button"
            key={f.id}
            aria-pressed={tool === f.id}
            data-ferramenta={f.id}
            onClick={() => mudaFerramenta(f.id)}
          >
            <Icone nome={f.icone} t={21} />
            {f.nome}
          </button>
        ))}
        <button type="button" onClick={() => setJanela({ tipo: "biblioteca" })}>
          <Icone nome="mais" t={21} />
          Adicionar
        </button>
        <button
          type="button"
          aria-expanded={painelAberto}
          data-acao="painel"
          onClick={() => setPainelAberto(!painelAberto)}
        >
          <Icone nome="painel" t={21} />
          {sel ? "Seleção" : "Painel"}
        </button>
      </nav>
      <footer className="nx-estado">
        <span className="dica" aria-live="polite">
          <b>{FERRAMENTAS.find((f) => f.id === tool).nome}</b>: {dica}
        </span>
        <span className="conta">{`${plural(nodes.length, "componente", "componentes")}, ${plural(wires.length, "ligação", "ligações")}`}</span>
        <span className={"gravacao" + (porGuardar ? " falta" : "")} data-gravado={porGuardar ? "nao" : "sim"}>
          {porGuardar ? "Por guardar" : nodes.length ? gravacao : ""}
          {porGuardar && copiaAs && <i className="nx-so-largo"> (cópia automática às {copiaAs})</i>}
        </span>
        <span className="credito">
          ES/3 Prof. Dr. Flávio F. Pinto Resende, Avelino A. Colaço. Esquemas v{VERSAO}
        </span>
      </footer>

      <div className="nx-avisos" aria-live="assertive">
        {aviso && (
          <div
            className={"nx-aviso " + aviso.tipo}
            role={aviso.tipo === "erro" ? "alert" : "status"}
            data-aviso={aviso.tipo}
          >
            <Icone nome={aviso.tipo === "ok" ? "certo" : "alerta"} t={19} />
            <span>{aviso.texto}</span>
          </div>
        )}
      </div>

      {janela && janela.tipo === "biblioteca" && (
        <Biblioteca
          itens={allLib}
          pessoais={pessoais}
          inicial={janela.procura}
          onEscolhe={addNodeFromLib}
          onApaga={apagaDaBiblioteca}
          onCria={abreCriador}
          onClose={() => setJanela(null)}
        />
      )}
      {janela && janela.tipo === "criador" && (
        <Criador
          tipo={janela.qual}
          nomeInicial={janela.nome}
          categorias={[...new Set(allLib.map((l) => l.cat))]}
          onGuarda={guardaNovoItem}
          onClose={() => setJanela(null)}
        />
      )}
      {janela && janela.tipo === "pinos" && nodes.some((n) => n.id === janela.id) && (
        <EditorDePinos
          no={nodes.find((n) => n.id === janela.id)}
          onNome={(l, i, v) => {
            memorizaEdicao(`pino:${janela.id}:${l}:${i}`);
            mudaPinos(janela.id, l, (ps, ts) => [ps.map((p, j) => (j === i ? v : p)), ts]);
          }}
          onTipo={(l, i, v) => {
            memoriza();
            mudaPinos(janela.id, l, (ps, ts) => [ps, ps.map((_, j) => (j === i ? v : ts[j] || "other"))]);
          }}
          onTira={(l, i) => tiraPino(janela.id, l, i)}
          onMove={(l, i, passo) => movePino(janela.id, l, i, passo)}
          onJunta={(l) => {
            memoriza();
            mudaPinos(janela.id, l, (ps, ts) => [
              [...ps, "Pino"],
              [...ps.map((_, j) => ts[j] || "other"), "digital"],
            ]);
          }}
          onFim={fimEdicao}
          onClose={() => {
            fimEdicao();
            setJanela(null);
          }}
        />
      )}
      {janela && janela.tipo === "guardar" && (
        <GuardarComo nome={projectName} onGuarda={saveToStorage} onClose={() => setJanela(null)} />
      )}
      {janela && janela.tipo === "abrir" && (
        <AbrirProjeto
          projetos={janela.projetos}
          onAbre={loadFromStorage}
          onApaga={apagaProjeto}
          onFicheiro={escolheFicheiro}
          onClose={() => setJanela(null)}
        />
      )}
      {janela && janela.tipo === "ajuda" && <Ajuda onClose={() => setJanela(null)} />}
      {pergunta && (
        <Janela
          id="pergunta"
          titulo={pergunta.titulo}
          pergunta
          onClose={() => responde(false)}
          rodape={
            <>
              <button
                type="button"
                className="nx-btn"
                data-foco={pergunta.perigo ? "1" : undefined}
                data-resposta="nao"
                onClick={() => responde(false)}
              >
                {pergunta.nao}
              </button>
              <button
                type="button"
                className={"nx-btn cheio" + (pergunta.perigo ? " perigo" : "")}
                data-foco={pergunta.perigo ? undefined : "1"}
                data-resposta="sim"
                onClick={() => responde(true)}
              >
                {pergunta.sim}
              </button>
            </>
          }
        >
          <p className="texto">{pergunta.texto}</p>
        </Janela>
      )}
    </div>
  );
}

// O HTML monta este componente: a aplicação dentro do limite de erro
export default function SchematicDesigner() {
  return (
    <ErrorBoundary>
      <EsquemasApp />
    </ErrorBoundary>
  );
}
