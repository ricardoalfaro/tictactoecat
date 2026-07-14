# Gato

Un juego de tic-tac-toe (o **gato**, como lo conocemos en Chile) para dos personas en el mismo dispositivo. La experiencia es mobile-first, ocupa toda la pantalla e incluye cinco estilos materiales para las fichas, marcador acumulado, celebraciones y audio generado en el navegador.

## Funcionalidades

- Selección previa entre Crema, Cereal, Metal líquido, Perlas y Lanas.
- Tablero dibujado con apariencia de tiza blanca.
- Partidas locales de dos jugadores, alternando X y O.
- Marcador de rondas ganadas durante la sesión.
- Detección de victoria y empate.
- Línea animada sobre la triada ganadora.
- Mensaje gamificado y melodía de celebración al terminar cada ronda.
- Botón para finalizar la sesión y ver el resultado global.
- Accesibilidad por teclado, etiquetas descriptivas y reducción de movimiento.

## Arquitectura

La aplicación usa Next.js/React y se ejecuta con Vinext. Es una experiencia de una sola ruta:

- `app/page.tsx`: máquina de estados de la interfaz (`select`, `game`, `summary`), reglas del juego, marcador, temporizadores y síntesis de audio con Web Audio API.
- `app/globals.css`: sistema visual, materiales de las fichas, tablero de tiza, animaciones y adaptación responsive mobile-first.
- `app/layout.tsx`: idioma y metadatos generales.

No requiere backend ni base de datos: el estado vive en memoria mientras la página está abierta. La música se sintetiza al vuelo, así que no depende de archivos de audio ni de servicios externos.

## Instalación local

Requisitos: Node.js 22.13 o superior y npm.

```bash
npm install
npm run dev
```

Abre la URL local informada en la terminal (normalmente `http://localhost:3000`).

Para generar una versión de producción:

```bash
npm run build
npm run start
```

## Cómo jugar

1. Elige un material para las X y O.
2. Presiona **Comenzar partida**.
3. Los jugadores seleccionan una casilla por turnos.
4. Al completar tres fichas en línea, el marcador suma una partida y la siguiente ronda comienza automáticamente.
5. Presiona **Finalizar** para cerrar la sesión y ver el resultado acumulado.
