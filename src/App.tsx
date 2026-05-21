import { useCallback, useEffect, useRef, useState } from "react";
import { HEROES, type Hero, heroImage } from "./heroes";
import "./App.css";

type Filter = "all" | "str" | "agi" | "int" | "uni";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "str", label: "Strength" },
  { id: "agi", label: "Agility" },
  { id: "int", label: "Intelligence" },
  { id: "uni", label: "Universal" },
];

const ATTR_LABEL: Record<Hero["attr"], string> = {
  str: "Strength",
  agi: "Agility",
  int: "Intelligence",
  uni: "Universal",
};

const SHUFFLE_DURATION = 1100;
const TICK_MS = 65;

function App() {
  const [filter, setFilter] = useState<Filter>("all");
  const [hero, setHero] = useState<Hero | null>(null);
  const [history, setHistory] = useState<Hero[]>([]);
  const [shuffling, setShuffling] = useState(false);
  const tickRef = useRef<number | null>(null);

  const pool = filter === "all" ? HEROES : HEROES.filter((h) => h.attr === filter);

  const shuffle = useCallback(() => {
    if (shuffling || pool.length === 0) return;
    setShuffling(true);

    const start = performance.now();
    const tick = () => {
      const random = pool[Math.floor(Math.random() * pool.length)];
      setHero(random);
      const elapsed = performance.now() - start;
      if (elapsed < SHUFFLE_DURATION) {
        tickRef.current = window.setTimeout(tick, TICK_MS);
      } else {
        let finalPick = pool[Math.floor(Math.random() * pool.length)];
        if (hero && pool.length > 1) {
          let guard = 0;
          while (finalPick.id === hero.id && guard < 8) {
            finalPick = pool[Math.floor(Math.random() * pool.length)];
            guard++;
          }
        }
        setHero(finalPick);
        setHistory((prev) =>
          [finalPick, ...prev.filter((h) => h.id !== finalPick.id)].slice(0, 12)
        );
        setShuffling(false);
      }
    };
    tick();
  }, [pool, shuffling, hero]);

  useEffect(() => {
    return () => {
      if (tickRef.current) window.clearTimeout(tickRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && !shuffling) {
        e.preventDefault();
        shuffle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shuffle, shuffling]);

  return (
    <div className="app">
      <header className="header">
        <div className="eyebrow">Ancient's Will · Pick Generator</div>
        <h1 className="title">
          Hero <span className="amp">/</span> Shuffle
        </h1>
        <div className="subtitle">
          Para di ka mahirapan magpick — <em>tadhana ang bahala</em>
        </div>
      </header>

      <section className="stage">
        <div className="frame">
          <span className="corner tl" />
          <span className="corner tr" />
          <span className="corner bl" />
          <span className="corner br" />

          {hero ? (
            <div className="portrait-wrap" key={hero.id}>
              <img
                className={`portrait${shuffling ? " shuffling" : ""}`}
                src={heroImage(hero.id)}
                alt={hero.name}
                draggable={false}
              />
              <div className="vignette" />
              {!shuffling && (
                <div className="info">
                  <span className={`attr-tag attr-${hero.attr}`}>
                    {ATTR_LABEL[hero.attr]}
                  </span>
                  <h2 className="hero-name">{hero.name}</h2>
                  <div className="hero-id">npc_dota_hero_{hero.id}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="placeholder">
              <div className="rune">✦</div>
              <p>Awaiting the Roll of Fate</p>
            </div>
          )}
        </div>

        <div className="controls">
          <button className="shuffle-btn" onClick={shuffle} disabled={shuffling}>
            <span className="glyph">◆</span>
            {shuffling ? "Divining…" : "Shuffle Hero"}
          </button>

          <div className="filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`filter${filter === f.id ? " active" : ""}`}
                onClick={() => setFilter(f.id)}
                disabled={shuffling}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="helper">
            <span className="kbd-hint">Press <kbd>Space</kbd> to reroll · </span>{pool.length} heroes in pool
          </div>
        </div>
      </section>

      {history.length > 0 ? (
        <section className="history">
          <div className="history-title">Recent Picks</div>
          <div className="history-strip">
            {history.map((h) => (
              <div className="history-cell" key={h.id}>
                <img src={heroImage(h.id)} alt={h.name} draggable={false} />
                <span className="tooltip">{h.name}</span>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div />
      )}
    </div>
  );
}

export default App;
