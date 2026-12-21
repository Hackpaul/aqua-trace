import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  Waves,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Row } from "./data";
import { names } from "./Visuals";
import "./scene.css";

export const date = (s: string) =>
  new Date(s + "-01T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The tracer follows the illustrated channel in image space, not GPS coordinates.
function River({ still }: { still: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    const scene = layer.current!,
      root = scene.parentElement!,
      surface = canvas.current!,
      channel = path.current!;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    if (still) {
      scene.style.transform = "";
      ctx.clearRect(0, 0, surface.width, surface.height);
      return;
    }
    const length = channel.getTotalLength();
    const stations = Array.from({ length: 800 }, (_, i) => {
      const p = channel.getPointAtLength((i / 800) * length),
        next = channel.getPointAtLength(((i + 1) / 800) * length);
      const heading = Math.atan2(next.y - p.y, next.x - p.x);
      return {
        x: p.x,
        y: p.y,
        nx: -Math.sin(heading),
        ny: Math.cos(heading),
        width: Math.max(1, (p.y - 95) * 0.067),
      };
    });
    let x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      frame = 0,
      last = 0,
      visible = false;
    const pointer = (e: PointerEvent) => {
      dx = 12 * (0.5 - e.clientX / innerWidth);
      dy = 9 * (0.5 - e.clientY / innerHeight);
    };
    const render = (t: number) => {
      if (!visible) return;
      frame = requestAnimationFrame(render);
      if (t - last < 30) return;
      last = t;
      x += (dx - x) * 0.055;
      y += (dy - y) * 0.055;
      const scroll = Math.min(1, scrollY / root.offsetHeight);
      scene.style.transform =
        "translate3d(" +
        x +
        "px," +
        (y + scroll * 62) +
        "px,0) scale(" +
        (1.04 + 0.015 * Math.sin(t / 6800) + scroll * 0.09) +
        ")";
      ctx.clearRect(0, 0, surface.width, surface.height);
      ctx.save();
      ctx.scale(surface.width / 760, surface.height / 380);
      ctx.lineCap = "round";
      for (let i = 0; i < 135; i++) {
        const index =
          (Math.floor(t * (0.024 + (i % 13) * 0.0017)) + i * 347) %
          stations.length;
        const offset = Math.sin(i * 72.61) * 0.95;
        const p = stations[index]!,
          q = stations[Math.max(0, index - 4 - (i % 9))]!;
        ctx.strokeStyle =
          "rgba(232,255,254," +
          (0.12 + 0.37 * Math.sin(t / 1150 + i) ** 2) +
          ")";
        ctx.lineWidth = 0.24 + p.width * 0.022;
        ctx.beginPath();
        ctx.moveTo(
          p.x + p.nx * offset * p.width,
          p.y + p.ny * offset * p.width,
        );
        ctx.lineTo(
          q.x + q.nx * offset * q.width,
          q.y + q.ny * offset * q.width,
        );
        ctx.stroke();
      }
      ctx.restore();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(render);
    });
    observer.observe(root);
    root.addEventListener("pointermove", pointer);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", pointer);
    };
  }, [still]);
  return (
    <div className="terrain" ref={layer} aria-hidden="true">
      <img src="./basin.webp" fetchPriority="high" alt="" />
      <svg width="0" height="0">
        <path
          ref={path}
          d="M464 91 C518 101 380 112 416 124 C456 142 625 151 640 185 C653 216 396 238 419 277 Q429 314 662 402"
        />
      </svg>
      <canvas ref={canvas} width={1520} height={760} />
      <div className="beacon">
        <span />
      </div>
    </div>
  );
}

type Props = {
  months: string[];
  row: Row;
  basin: string;
  query: string;
  still: boolean;
  change: (m: string) => void;
  explore: () => void;
  switchBasin: () => void;
  playing: boolean;
  play: () => void;
};
export function Scene({
  months,
  row,
  basin,
  query,
  still,
  change,
  explore,
  switchBasin,
  playing,
  play,
}: Props) {
  return (
    <section className="scene" aria-label="Overview">
      <River still={still} />
      <div className="shade" />
      <div className="intro">
        <div className="kicker">
          <span />
          Groundwater intelligence
        </div>
        <h1>
          <span>Water in</span>
          <span>
            motion<em>.</em>
          </span>
        </h1>
        <p>
          Trace water storage, well depth and rainfall across two simulated
          basins, month by month.
        </p>
        <div className="actions">
          <button onClick={explore}>
            Explore basins <ArrowDown size={19} />
          </button>
          <Link to={"/globe" + query}>
            View globe <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
      <button
        className="reading"
        aria-label={"Switch basin from " + basin}
        onClick={switchBasin}
      >
        <span className="readName">
          <Waves size={18} />
          {basin}
          <ChevronRight size={16} />
        </span>
        <span className="measure" key={row.region + row.month + row.metric}>
          {row.value === null ? (
            "No data"
          ) : (
            <>
              {row.metric === "tws" && row.value > 0 ? "+" : ""}
              {row.value} <small>{row.unit}</small>
            </>
          )}
        </span>
        <span className="measureLabel">{names[row.metric]}</span>
      </button>
      <Ticker {...{ months, row, change, playing, play }} />
    </section>
  );
}

export function Ticker({
  months,
  row,
  change,
  playing,
  play,
}: Pick<Props, "months" | "row" | "change" | "playing" | "play">) {
  const index = months.indexOf(row.month);
  const [touch, setTouch] = useState(false);
  return (
    <div className="ticker">
      <button
        className="round"
        aria-label={playing ? "Pause timeline" : "Play timeline"}
        disabled={months.length === 1}
        onClick={play}
      >
        {playing ? (
          <Pause size={16} fill="currentColor" />
        ) : (
          <Play size={16} fill="currentColor" />
        )}
      </button>
      <strong key={row.month}>{date(row.month)}</strong>
      <div className={"track" + (touch ? " scrubbing" : "")}>
        <div className="rail">
          <div
            style={{
              width: (index / Math.max(months.length - 1, 1)) * 100 + "%",
            }}
          />
        </div>
        <div className="ticks">
          {months.map((m, i) => (
            <span key={m} className={i <= index ? "past" : ""} />
          ))}
        </div>
        <input
          type="range"
          aria-label="Overview month"
          aria-valuetext={date(row.month)}
          min="0"
          max={months.length - 1}
          value={index}
          onPointerDown={() => setTouch(true)}
          onPointerUp={() => setTouch(false)}
          onChange={(e) => change(months[Number(e.target.value)]!)}
        />
        <div className="ends">
          <span>{date(months[0]!)}</span>
          <span>{date(months.at(-1)!)}</span>
        </div>
      </div>
      <div className="step">
        <button
          className="round"
          aria-label="Previous month"
          disabled={!index}
          onClick={() => change(months[index - 1]!)}
        >
          <ChevronLeft size={19} />
        </button>
        <button
          className="round"
          aria-label="Next month"
          disabled={index === months.length - 1}
          onClick={() => change(months[index + 1]!)}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}
