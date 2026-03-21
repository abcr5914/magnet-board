// ═══════════════════════════════════════════════════════════════
//  ALPHABET MAGNET BOARD
//  A child-friendly, touch-first drag-and-drop letter board.
//
//  React  ·  Tailwind CSS  ·  @dnd-kit/core
// ═══════════════════════════════════════════════════════════════

import React, { useState, useRef, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

// ── Simple A–Z (reflows naturally, no rigid rows) ────────────
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const NUMBERS = "0123456789".split("");

// ── Vibrant, child-friendly magnet colours ───────────────────
const PALETTE = [
  "#EF4444", "#F97316", "#D97706", "#16A34A", "#0891B2",
  "#2563EB", "#7C3AED", "#DB2777", "#EA580C", "#0D9488",
  "#4F46E5", "#9333EA", "#E11D48",
];

const colorOf = (ch) => PALETTE[ch.charCodeAt(0) % PALETTE.length];

// ── Helpers ──────────────────────────────────────────────────

const pointerXY = (e) => {
  if (e.touches?.[0])
    return { x: e.touches[0].clientX, y: e.touches[0].clientY };
  return { x: e.clientX ?? 0, y: e.clientY ?? 0 };
};

const tilePx = () => {
  const vmin = Math.min(window.innerWidth, window.innerHeight) / 100;
  return Math.max(56, Math.min(9 * vmin, 95));
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

// ══════════════════════════════════════════════════════════════
// TILE — pure visual, one universal size that scales with vmin
// ══════════════════════════════════════════════════════════════

function Tile({ letter, lifted = false, ghost = false }) {
  return (
    <div
      className="flex items-center justify-center select-none"
      style={{
        width: "clamp(56px, 9vmin, 95px)",
        height: "clamp(56px, 9vmin, 95px)",
        fontSize: "clamp(22px, 4vmin, 40px)",
        borderRadius: "clamp(10px, 2vmin, 16px)",
        fontFamily: "'Fredoka', sans-serif",
        fontWeight: 600,
        color: "#fff",
        background: colorOf(letter),
        textShadow: "0 2px 3px rgba(0,0,0,.18)",
        boxShadow: lifted
          ? "0 20px 40px rgba(0,0,0,.32), 0 8px 16px rgba(0,0,0,.22), inset 0 2px 0 rgba(255,255,255,.30)"
          : "0 4px 10px rgba(0,0,0,.22), 0 2px 4px rgba(0,0,0,.12), inset 0 2px 0 rgba(255,255,255,.28)",
        transform: lifted ? "scale(1.12)" : "scale(1)",
        opacity: ghost ? 0.35 : 1,
        transition: lifted ? "none" : "all .15s ease",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
      }}
    >
      {letter}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// KEY — sits in the bottom tray, infinite dispenser
// ══════════════════════════════════════════════════════════════

function Key({ letter }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `key-${letter}`,
    data: { letter, from: "keyboard" },
  });

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className="touch-none">
      <Tile letter={letter} ghost={isDragging} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// BOARD PIECE — a letter placed on the whiteboard
// ══════════════════════════════════════════════════════════════

function BoardPiece({ uid, letter, x, y, isDragging }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `board-${uid}`,
    data: { letter, from: "board", uid },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="touch-none"
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: isDragging ? 0 : 1,
        opacity: isDragging ? 0 : 1,
        animation: "magnet-pop .28s cubic-bezier(.34,1.56,.64,1)",
        transition: "opacity .12s",
      }}
    >
      <Tile letter={letter} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// APP — wires everything together
// ══════════════════════════════════════════════════════════════

export default function App() {
  const [tiles, setTiles] = useState([]);
  const [active, setActive] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [showNumbers, setShowNumbers] = useState(false);

  const boardEl = useRef(null);
  const nextUid = useRef(1);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 5 } })
  );

  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: "board" });
  const mergedBoardRef = useCallback(
    (node) => {
      boardEl.current = node;
      setDropRef(node);
    },
    [setDropRef]
  );

  const handleDragStart = useCallback(({ active: a }) => {
    setActiveId(a.id);
    setActive(a.data.current);
  }, []);

  const handleDragEnd = useCallback(
    ({ active: a, over, delta, activatorEvent }) => {
      const d = a.data.current;
      const board = boardEl.current;
      if (!d || !board) return void done();

      const rect = board.getBoundingClientRect();
      const sz = tilePx();
      const start = pointerXY(activatorEvent);
      const endX = start.x + delta.x;
      const endY = start.y + delta.y;

      // ➊ Keyboard → Board
      if (d.from === "keyboard") {
        const insideBoard =
          endX >= rect.left &&
          endX <= rect.right &&
          endY >= rect.top &&
          endY <= rect.bottom;

        if (insideBoard) {
          const x = clamp(endX - rect.left - sz / 2, 0, rect.width - sz);
          const y = clamp(endY - rect.top - sz / 2, 0, rect.height - sz);
          setTiles((prev) => [
            ...prev,
            { uid: nextUid.current++, letter: d.letter, x, y },
          ]);
        }
      }

      // ➋ Board → Board
      if (d.from === "board") {
        setTiles((prev) =>
          prev.map((t) => {
            if (t.uid !== d.uid) return t;
            return {
              ...t,
              x: clamp(t.x + delta.x, 0, rect.width - sz),
              y: clamp(t.y + delta.y, 0, rect.height - sz),
            };
          })
        );
      }

      done();
    },
    []
  );

  function done() {
    setActive(null);
    setActiveId(null);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <style>{`
        @keyframes magnet-pop {
          0%   { transform: scale(0);    opacity: 0; }
          60%  { transform: scale(1.12); }
          100% { transform: scale(1);    opacity: 1; }
        }
      `}</style>

      <div
        className="w-screen flex flex-col overflow-hidden select-none touch-none"
        style={{
          height: "100dvh",
          fontFamily: "'Fredoka', sans-serif",
        }}
      >
        {/* ━━━━━━ TOP HALF — Whiteboard ━━━━━━ */}
        <section className="relative h-1/2 w-full">
          <div
            ref={mergedBoardRef}
            className={`absolute inset-0 transition-colors duration-300 ${
              isOver ? "bg-sky-50" : "bg-[#f7f3eb]"
            }`}
            style={{
              backgroundImage:
                "radial-gradient(circle, #e2dcd2 1.2px, transparent 1.2px)",
              backgroundSize: "22px 22px",
              borderBottom: "4px solid #d4c8ad",
            }}
          >
            {tiles.length === 0 && !active && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p
                  className="text-stone-300 font-semibold tracking-wide text-center px-4"
                  style={{ fontSize: "clamp(14px, 3vmin, 28px)" }}
                >
                  ✨ Drag letters up here! ✨
                </p>
              </div>
            )}

            {tiles.length > 0 && (
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setTiles([])}
                className="absolute z-50 rounded-2xl
                  bg-rose-400 hover:bg-rose-500 active:scale-95
                  text-white font-semibold shadow-lg
                  transition-all duration-150 cursor-pointer"
                style={{
                  top: "clamp(6px, 1.5vmin, 12px)",
                  right: "clamp(6px, 1.5vmin, 12px)",
                  padding:
                    "clamp(4px, 1vmin, 10px) clamp(10px, 2vmin, 20px)",
                  fontSize: "clamp(11px, 1.8vmin, 18px)",
                }}
              >
                🗑️ Clear
              </button>
            )}

            {tiles.map((t) => (
              <BoardPiece
                key={t.uid}
                uid={t.uid}
                letter={t.letter}
                x={t.x}
                y={t.y}
                isDragging={activeId === `board-${t.uid}`}
              />
            ))}
          </div>
        </section>

        {/* ━━━━━━ BOTTOM HALF — Letter Tray (flex-wrap, auto-reflow) ━━━━━━ */}
        <section
          className="h-1/2 w-full flex flex-col items-center justify-center"
          style={{
            background: "linear-gradient(180deg, #475569, #334155)",
            borderTop: "3px solid #64748b",
            padding: "clamp(8px, 2vmin, 20px)",
          }}
        >
          <p
            className="text-slate-400 font-semibold tracking-[.25em] uppercase"
            style={{
              fontSize: "clamp(8px, 1.4vmin, 15px)",
              marginBottom: "clamp(4px, 1vmin, 12px)",
            }}
          >
            {showNumbers ? "Number Tray" : "Letter Tray"}
          </p>

          {/* ── The magic: flex-wrap makes letters reflow to fit ── */}
          <div
            className="flex flex-wrap justify-center items-center"
            style={{
              gap: "clamp(4px, 1.2vmin, 10px)",
              maxWidth: "100%",
            }}
          >
            {(showNumbers ? NUMBERS : LETTERS).map((ch) => (
              <Key key={ch} letter={ch} />
            ))}
            
            <button
              onClick={() => setShowNumbers(!showNumbers)}
              className="flex items-center justify-center select-none active:scale-95"
              style={{
                width: "clamp(56px, 9vmin, 95px)",
                height: "clamp(56px, 9vmin, 95px)",
                fontSize: "clamp(18px, 3vmin, 30px)",
                borderRadius: "clamp(10px, 2vmin, 16px)",
                fontFamily: "'Fredoka', sans-serif",
                fontWeight: 600,
                color: "#fff",
                background: "#64748b",
                textShadow: "0 2px 3px rgba(0,0,0,.18)",
                boxShadow: "0 4px 10px rgba(0,0,0,.22), 0 2px 4px rgba(0,0,0,.12), inset 0 2px 0 rgba(255,255,255,.28)",
                transition: "transform .1s ease",
                cursor: "pointer",
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              {showNumbers ? 'ABC' : '123'}
            </button>
          </div>
        </section>
      </div>

      <DragOverlay dropAnimation={null} zIndex={9999}>
        {active ? <Tile letter={active.letter} lifted /> : null}
      </DragOverlay>
    </DndContext>
  );
}