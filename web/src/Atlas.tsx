import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Focus,
  Minus,
  Plus,
  Pause,
  Play,
  Maximize,
  Globe2,
  Layers,
} from "lucide-react";
import { date } from "./Scene";
import type { Row } from "./data";

const rad = Math.PI / 180;
export function Globe({ still, enter }: { still: boolean; enter: () => void }) {
  const earth = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const spin = useRef(79);
  const [moving, setMoving] = useState(!still);
  const [zoom, scale] = useState(1);
  const [offline, fail] = useState(false);
  const [longitude, locate] = useState(79);
  const drag = useRef<number | null>(null);
  useEffect(() => {
    if (still) setMoving(false);
  }, [still]);
  useEffect(() => {
    const canvas = earth.current!,
      ctx = canvas.getContext("2d");
    const source = new Image();
    let frame = 0,
      done = false;
    const texture = document.createElement("canvas");
    const scratch = texture.getContext("2d");
    if (!scratch || !ctx) return;
    source.onerror = () => fail(true);
    source.onload = () => {
      if (done) return;
      const w = (texture.width = source.width),
        h = (texture.height = source.height);
      scratch.drawImage(source, 0, 0);
      const pixels = scratch.getImageData(0, 0, w, h).data;
      const size = canvas.width;
      const out = ctx.createImageData(size, size);
      const d = out.data;
      // Inverse orthographic projection. Latitude and illumination are fixed while longitude rotates.
      const coords = new Int32Array(size * size),
        light = new Float32Array(size * size),
        air = new Float32Array(size * size);
      const tilt = 18 * rad,
        c = Math.cos(tilt),
        s = Math.sin(tilt);
      for (let i = 0; i < coords.length; i++) {
        const x = (((i % size) + 0.5) * 2) / size - 1,
          y = 1 - ((Math.floor(i / size) + 0.5) * 2) / size;
        const z2 = 1 - x * x - y * y;
        if (z2 <= 0) continue;
        const z = Math.sqrt(z2);
        const lat = Math.asin(y * c + z * s),
          lon = Math.atan2(x, z * c - y * s);
        coords[i] =
          Math.floor((0.5 - lat / Math.PI) * h) * w +
          Math.floor(((lon / Math.PI + 1) * w) / 2);
        light[i] =
          0.14 +
          1.12 * Math.pow(Math.max(0, 0.61 * y - 0.61 * x + 0.57 * z), 0.68);
        air[i] = Math.pow(1 - z, 3) * (0.6 + 0.25 * y - 0.24 * x) + 0.065 * z;
        d[i * 4 + 3] = 255;
      }
      let last = 0,
        previous = NaN;
      function draw(now: number) {
        if (done) return;
        frame = requestAnimationFrame(draw);
        if (document.hidden || now - last < 34) return;
        if (moving && drag.current === null && last)
          spin.current += Math.min(80, now - last) * 0.0017;
        last = now;
        const angle = spin.current;
        if (angle === previous) return;
        previous = angle;
        locate(Math.round((((angle % 360) + 540) % 360) - 180));
        const shift = ((((angle / 360) % 1) + 1) % 1) * w,
          offset = Math.floor(shift),
          fraction = shift - offset;
        for (let i = 0; i < coords.length; i++) {
          if (!light[i]) continue;
          const a = coords[i]!,
            u = a % w;
          const px = (a + offset - (u + offset >= w ? w : 0)) * 4,
            other = px + 4 === pixels.length ? 0 : px + 4;
          const k = light[i]!,
            f = air[i]!;
          const r = pixels[px]! * (1 - fraction) + pixels[other]! * fraction;
          const g =
            pixels[px + 1]! * (1 - fraction) + pixels[other + 1]! * fraction;
          const b =
            pixels[px + 2]! * (1 - fraction) + pixels[other + 2]! * fraction;
          d[4 * i] = k * r * 0.9 + f * 90;
          d[4 * i + 1] = k * (g + 0.18 * b) + f * 245;
          d[4 * i + 2] = k * (b * 0.84 + 0.14 * g) + f * 320 + 6;
        }
        ctx!.putImageData(out, 0, 0);
        const delta = (79 - angle) * rad,
          lat = 12.5 * rad;
        const x = Math.sin(delta) * Math.cos(lat),
          y = Math.sin(lat) * c - Math.cos(lat) * Math.cos(delta) * s;
        if (pin.current) {
          pin.current.style.left = 50 + x * 50 + "%";
          pin.current.style.top = 50 - y * 50 + "%";
          pin.current.hidden =
            Math.cos(lat) * Math.cos(delta) * c + Math.sin(lat) * s < 0.13;
        }
      }
      draw(performance.now());
    };
    source.src = "./earth.webp";
    return () => {
      done = true;
      cancelAnimationFrame(frame);
    };
  }, [moving]);
  const rotate = (n: number) => {
    setMoving(false);
    spin.current += n;
  };
  return (
    <section className="atlas wide">
      <div className="stars" />
      <div className="atlasText">
        <div className="kicker">
          <span />
          Planetary view
        </div>
        <h1>
          The water <br />
          planet<em>.</em>
        </h1>
        <p>
          Rotate Earth and follow the marker to southern India. The two basins
          in this region are fictional examples.
        </p>
        <button className="pill" onClick={enter}>
          Explore basins <ArrowUpRight size={18} />
        </button>
      </div>
      <div className="orbitView">
        <div className="sphere" style={{ transform: "scale(" + zoom + ")" }}>
          <canvas
            ref={earth}
            width={740}
            height={740}
            tabIndex={0}
            aria-label="Earth. Drag or use left and right arrow keys to rotate."
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                rotate(e.key === "ArrowLeft" ? -8 : 8);
              }
            }}
            onPointerDown={(e) => {
              drag.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
              setMoving(false);
            }}
            onPointerMove={(e) => {
              if (drag.current !== null) {
                spin.current -=
                  ((e.clientX - drag.current) * 140) /
                  e.currentTarget.clientWidth;
                drag.current = e.clientX;
              }
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
          <button
            ref={pin}
            className="locator"
            aria-label="Open the fictional basin map"
            onClick={enter}
          >
            <span>Demo basins ↗</span>
          </button>
        </div>
        {offline && (
          <p role="alert">
            Earth texture unavailable. The basin explorer is still available.
          </p>
        )}
        <output>
          {Math.abs(longitude)}° {longitude < 0 ? "W" : "E"} · Drag to rotate
        </output>
        <div className="orbitTools">
          <button aria-label="Rotate west" onClick={() => rotate(-25)}>
            <ChevronLeft />
          </button>
          <button
            aria-label={moving ? "Pause rotation" : "Rotate globe"}
            onClick={() => setMoving(!moving)}
          >
            {moving ? <Pause /> : <Play />}
          </button>
          <button aria-label="Rotate east" onClick={() => rotate(25)}>
            <ChevronRight />
          </button>
          <button
            aria-label="Zoom out"
            disabled={zoom <= 0.8}
            onClick={() => scale(Math.max(0.8, zoom - 0.2))}
          >
            <Minus />
          </button>
          <button
            aria-label="Zoom in"
            disabled={zoom >= 1.4}
            onClick={() => scale(Math.min(1.4, zoom + 0.2))}
          >
            <Plus />
          </button>
          <button
            aria-label="Center demo basins"
            onClick={() => {
              setMoving(false);
              spin.current = 79;
              scale(1);
            }}
          >
            <Focus />
          </button>
        </div>
      </div>
    </section>
  );
}

export function Current({
  still,
  globe,
}: {
  still: boolean;
  globe: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(still);
  const [visible, seen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      seen(!!entry?.isIntersecting),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => setPaused(still), [still]);
  useEffect(() => {
    const v = ref.current!;
    if (visible && !paused)
      v.play().catch((e) => {
        if (e.name !== "AbortError") setPaused(true);
      });
    else v.pause();
  }, [visible, paused]);
  return (
    <section className="flow wide">
      <video
        ref={ref}
        muted
        playsInline
        loop
        preload="none"
        poster="./current.webp"
        src="./current.webm"
        aria-label="Animated underwater currents"
      />
      <div className="flowText">
        <div className="kicker">
          <span />
          Monthly observations
        </div>
        <h2 className="explorerTitle">
          Basin explorer<em>.</em>
        </h2>
        <p>
          Compare water storage, well depth and rainfall in two simulated
          basins.
        </p>
        <button className="outline" onClick={globe}>
          <Globe2 size={17} />
          World globe
        </button>
      </div>
      <div className="filmTools">
        <button
          aria-label={paused ? "Play water video" : "Pause water video"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <button
          aria-label="Full screen water video"
          onClick={() => {
            const v = ref.current!;
            v.controls = true;
            v.requestFullscreen().catch(() => {
              v.controls = false;
            });
            document.addEventListener("fullscreenchange", function exit() {
              if (!document.fullscreenElement) {
                v.controls = false;
                setPaused(v.paused);
                document.removeEventListener("fullscreenchange", exit);
              }
            });
          }}
        >
          <Maximize />
        </button>
      </div>
    </section>
  );
}

export function Aquifer({
  basin,
  months,
  month,
  depth,
  select,
}: {
  basin: string;
  months: string[];
  month: string;
  depth: Row[];
  select: (m: string) => void;
}) {
  const level = depth.find((r) => r.month === month)?.value ?? null;
  const [cycling, cycle] = useState(false);
  const observations = depth.filter((item) => item.value !== null);
  const next =
    observations.find((item) => item.month > month) ?? observations[0];
  const jump = (m: string) => {
    cycle(false);
    select(m);
  };
  const step = (delta: number) => jump(months[months.indexOf(month) + delta]!);
  useEffect(() => {
    if (!cycling || !next) return;
    const timer = setTimeout(() => select(next.month), 1700);
    return () => clearTimeout(timer);
  }, [next, cycling, select]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) cycle(false);
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  return (
    <section className="cut wide">
      <div className="cross" />
      <div className="cutText">
        <div className="kicker">
          <span />
          Methods · Well depth
        </div>
        <h1>
          Below the <br />
          surface<em>.</em>
        </h1>
        <p>
          Move through the months to see how far below ground the water sits in{" "}
          {basin}. A greater depth means a lower water level.
        </p>
        <div className="depthControls">
          <button
            aria-label="Earlier month"
            disabled={months[0] === month}
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </button>
          <strong>{date(month)}</strong>
          <button
            aria-label="Later month"
            disabled={months.at(-1) === month}
            onClick={() => step(1)}
          >
            <ChevronRight />
          </button>
          <button
            aria-label={cycling ? "Pause readings" : "Play readings"}
            title="Play recorded quarters"
            disabled={observations.length < 2}
            onClick={() => cycle(!cycling)}
          >
            {cycling ? <Pause /> : <Play />}
          </button>
        </div>
        <input
          type="range"
          aria-label="Well month"
          aria-valuetext={date(month)}
          value={months.indexOf(month)}
          min="0"
          max={months.length - 1}
          onChange={(e) => jump(months[Number(e.target.value)]!)}
        />
      </div>
      <div className="well">
        <div className="ruler">
          {[0, 4, 8, 12, 16].map((n) => (
            <span key={n}>{n} m</span>
          ))}
        </div>
        <div className="tube">
          {level !== null && <div style={{ top: (100 * level) / 16 + "%" }} />}
        </div>
        <div
          className="level"
          style={{ top: level === null ? "60%" : (100 * level) / 16 + "%" }}
        >
          <Layers size={17} />
          <strong>{level === null ? "No reading" : level + " m"}</strong>
          <span>{level === null ? "Quarterly visits" : "Below ground"}</span>
        </div>
      </div>
      <span className="illus">Illustrative section · well scale in metres</span>
    </section>
  );
}
export function SourceHero() {
  return (
    <section className="sourceHero wide">
      <div className="satellite" />
      <div className="sourceTitle">
        <div className="kicker">
          <span />
          Sources · Demo v1
        </div>
        <h1>
          Behind the <br />
          data<em>.</em>
        </h1>
        <p>
          Explore the origin of each signal, its units and the gaps in the
          record.
        </p>
        <button
          className="outline"
          onClick={() =>
            document.querySelector(".dataSheet")?.scrollIntoView({
              behavior: document.querySelector(".still") ? "instant" : "smooth",
            })
          }
        >
          Data guide <ArrowDown size={16} />
        </button>
      </div>
    </section>
  );
}
