"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Player = "X" | "O";
type Cell = Player | null;
type Material = "cream" | "cereal" | "metal" | "pearls" | "wool";

const MATERIALS: { id: Material; name: string; label: string; colors: string[] }[] = [
  { id: "cream", name: "Crema", label: "Suave y dulce", colors: ["#ff6b9d", "#ffd966", "#fff1dc"] },
  { id: "cereal", name: "Cereal", label: "Crujiente y dorado", colors: ["#ff9f1c", "#ffe66d", "#bb6b24"] },
  { id: "metal", name: "Metal líquido", label: "Brillante y futurista", colors: ["#b8c0cc", "#ffffff", "#586271"] },
  { id: "pearls", name: "Perlas", label: "Luminoso y elegante", colors: ["#f8d8ee", "#d8f5ff", "#b59ad8"] },
  { id: "wool", name: "Lanas", label: "Cálido y tejido", colors: ["#ff5c5c", "#33c7a4", "#ffd447"] },
];

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getWinner(board: Cell[]) {
  for (let i = 0; i < WIN_LINES.length; i++) {
    const [a, b, c] = WIN_LINES[i];
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { player: board[a], line: i };
  }
  return null;
}

function playCelebration() {
  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((frequency, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = i === 3 ? "sine" : "triangle";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.1 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + i * 0.1);
    osc.stop(ctx.currentTime + i * 0.1 + 0.4);
  });
  setTimeout(() => ctx.close(), 1000);
}

export default function Home() {
  const [screen, setScreen] = useState<"select" | "game" | "summary">("select");
  const [material, setMaterial] = useState<Material>("cream");
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>("X");
  const [score, setScore] = useState({ X: 0, O: 0 });
  const [winner, setWinner] = useState<Player | "draw" | null>(null);
  const [winLine, setWinLine] = useState<number | null>(null);
  const roundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetRound = useCallback(() => {
    if (roundTimer.current) clearTimeout(roundTimer.current);
    setBoard(Array(9).fill(null));
    setTurn("X");
    setWinner(null);
    setWinLine(null);
  }, []);

  useEffect(() => () => { if (roundTimer.current) clearTimeout(roundTimer.current); }, []);

  function chooseCell(index: number) {
    if (board[index] || winner) return;
    const next = [...board];
    next[index] = turn;
    setBoard(next);
    const result = getWinner(next);
    if (result) {
      setWinner(result.player!);
      setWinLine(result.line);
      setScore((s) => ({ ...s, [result.player!]: s[result.player!] + 1 }));
      playCelebration();
      roundTimer.current = setTimeout(resetRound, 2600);
    } else if (next.every(Boolean)) {
      setWinner("draw");
      playCelebration();
      roundTimer.current = setTimeout(resetRound, 2400);
    } else setTurn(turn === "X" ? "O" : "X");
  }

  function startGame() {
    setScore({ X: 0, O: 0 });
    resetRound();
    setScreen("game");
  }

  const selected = MATERIALS.find((m) => m.id === material)!;

  if (screen === "summary") {
    const result = score.X === score.O ? "¡Qué duelo tan parejo!" : `¡${score.X > score.O ? "X" : "O"} es la estrella!`;
    return <main className={`app material-${material}`}>
      <section className="summary-card" aria-labelledby="summary-title">
        <div className="burst" aria-hidden="true">✦</div>
        <p className="eyebrow">PARTIDA FINALIZADA</p>
        <h1 id="summary-title">{result}</h1>
        <p className="summary-score"><span>X</span> {score.X} <i>—</i> {score.O} <span>O</span></p>
        <p>Buena partida. ¿Vamos por la revancha?</p>
        <button className="primary" onClick={() => setScreen("select")}>Jugar de nuevo <span>↗</span></button>
      </section>
    </main>;
  }

  return <main className={`app material-${material}`}>
    {screen === "select" ? (
      <section className="select-screen" aria-labelledby="title">
        <header className="brand">
          <div className="cat-mark" aria-hidden="true"><span>×</span><span>○</span></div>
          <div><p>JUEGO CHILENO</p><h1 id="title">GATO</h1></div>
        </header>
        <div className="intro">
          <p className="eyebrow">ANTES DE PARTIR</p>
          <h2>Elige tu<br/><em>estilo de juego</em></h2>
          <p>Selecciona el material de tus X y O. Cada uno tiene su propia personalidad.</p>
        </div>
        <div className="material-grid" role="radiogroup" aria-label="Material de las fichas">
          {MATERIALS.map((item, index) => <button
            key={item.id}
            role="radio"
            aria-checked={material === item.id}
            className={`material-card sample-${item.id} ${material === item.id ? "selected" : ""}`}
            onClick={() => setMaterial(item.id)}
          >
            <span className="number">0{index + 1}</span>
            <span className="sample-piece">{index % 2 ? "O" : "X"}</span>
            <span className="material-copy"><strong>{item.name}</strong><small>{item.label}</small></span>
            <span className="swatches">{item.colors.map((c) => <i key={c} style={{ background: c }} />)}</span>
            <span className="check">✓</span>
          </button>)}
        </div>
        <button className="primary start" onClick={startGame}>Comenzar partida <span>↗</span></button>
        <p className="hint">2 jugadores · mismo dispositivo</p>
      </section>
    ) : (
      <section className="game-screen" aria-label="Partida de gato">
        <header className="scorebar">
          <div className="mini-brand"><b>GATO</b><span>× ○</span></div>
          <div className={`score player-x ${turn === "X" && !winner ? "active" : ""}`}><span>X</span><strong>{score.X}</strong><small>PARTIDAS</small></div>
          <div className="versus">VS</div>
          <div className={`score player-o ${turn === "O" && !winner ? "active" : ""}`}><span>O</span><strong>{score.O}</strong><small>PARTIDAS</small></div>
          <button className="finish" onClick={() => { if (roundTimer.current) clearTimeout(roundTimer.current); setScreen("summary"); }}>Finalizar <span>×</span></button>
        </header>
        <div className="game-main">
          <div className="turn-copy"><p>{winner ? "RONDA COMPLETADA" : "TURNO DE"}</p><h2>{winner ? (winner === "draw" ? "¡Empate increíble!" : `¡${winner} lo logró!`) : turn}</h2></div>
          <div className="board-wrap">
            <div className="board" role="grid" aria-label="Tablero 3 por 3">
              {board.map((cell, i) => <button key={i} role="gridcell" aria-label={cell ? `Casilla ${i + 1}: ${cell}` : `Casilla ${i + 1}, vacía`} disabled={!!cell || !!winner} onClick={() => chooseCell(i)}>
                {cell && <span className={`piece piece-${cell.toLowerCase()}`}>{cell}</span>}
              </button>)}
              {winLine !== null && <span className={`win-line line-${winLine}`} />}
            </div>
            {winner && <div className="celebration" role="status"><span>{winner === "draw" ? "◆" : "★"}</span><strong>{winner === "draw" ? "¡Gran partida!" : "¡Tremenda jugada!"}</strong><small>{winner === "draw" ? "Aquí nadie se rinde" : `${winner} suma un punto`}</small></div>}
          </div>
          <div className="material-badge"><span className="badge-piece">X</span><div><small>JUGANDO CON</small><strong>{selected.name}</strong></div></div>
        </div>
      </section>
    )}
  </main>;
}
