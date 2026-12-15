/**
 * «Паровозик» → «Давай разукрасим!» (владелец, 15.12.2026: «провести пальчиком по букве… буква полая изнутри, и так он её разукрасит;
 * это первое задание, а потом — повторим букву»). Полая буква (только контур) на всю сцену; ребёнок водит пальцем — краска ложится
 * только внутри буквы. Закрашено больше 60 % — `onDone` (один раз). Цвет — кружками под буквой. Всё на устройстве, без записи.
 */
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';

const COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
const FONT = "'Frank Ruhl Libre', 'Noto Serif Hebrew', serif";
const DONE = 0.6;

export function PaintLetter({ he, onDone, label }: { he: string; onDone: () => void; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLCanvasElement>(null);
  const paint = useRef<HTMLCanvasElement | null>(null);
  const mask = useRef<HTMLCanvasElement | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const done = useRef(false);
  const [color, setColor] = useState(COLORS[0]);
  const colorRef = useRef(color);
  colorRef.current = color;
  const geo = useRef({ w: 0, h: 0, dpr: 1, size: 0, x: 0, y: 0, brush: 20 });

  const render = () => {
    const c = view.current;
    const p = paint.current;
    const m = mask.current;
    if (!c || !p || !m) return;
    const g = c.getContext('2d')!;
    const { size, x, y, dpr } = geo.current;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(p, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.font = `900 ${size * dpr}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(2, size * dpr * 0.018);
    g.strokeStyle = '#3b2a7a';
    g.strokeText(he, x * dpr, y * dpr);
  };

  // размеры и маска буквы: по размеру сцены, после загрузки шрифта
  useEffect(() => {
    let off = false;
    const setup = async () => {
      const el = box.current;
      const c = view.current;
      if (!el || !c) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      let size = Math.min(h * 0.82, w * 0.9);
      try {
        await document.fonts.load(`900 ${Math.round(size)}px ${FONT}`, he);
      } catch {}
      if (off) return;
      // подогнать: буква — по ширине и высоте сцены
      const probe = document.createElement('canvas').getContext('2d')!;
      probe.font = `900 ${size}px ${FONT}`;
      probe.textAlign = 'center';
      const mt = probe.measureText(he);
      const tw = mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight;
      const th = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent;
      const k = Math.min((w * 0.86) / Math.max(1, tw), (h * 0.9) / Math.max(1, th));
      size *= k;
      const asc = mt.actualBoundingBoxAscent * k;
      const desc = mt.actualBoundingBoxDescent * k;
      const x = w / 2 + ((mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) * k) / 2;
      const y = h / 2 + (asc - desc) / 2;
      geo.current = { w, h, dpr, size, x, y, brush: Math.max(14, size * 0.09) };
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      const m = document.createElement('canvas');
      m.width = c.width;
      m.height = c.height;
      const mg = m.getContext('2d')!;
      mg.font = `900 ${size * dpr}px ${FONT}`;
      mg.textAlign = 'center';
      mg.textBaseline = 'alphabetic';
      mg.fillStyle = '#000';
      mg.fillText(he, x * dpr, y * dpr);
      mask.current = m;
      const old = paint.current;
      const p = document.createElement('canvas');
      p.width = c.width;
      p.height = c.height;
      if (old) p.getContext('2d')!.drawImage(old, 0, 0, p.width, p.height);
      paint.current = p;
      render();
    };
    void setup();
    const ro = new ResizeObserver(() => void setup());
    if (box.current) ro.observe(box.current);
    return () => {
      off = true;
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [he]);

  const coverage = () => {
    const m = mask.current;
    const p = paint.current;
    if (!m || !p) return 0;
    const md = m.getContext('2d')!.getImageData(0, 0, m.width, m.height).data;
    const pd = p.getContext('2d')!.getImageData(0, 0, p.width, p.height).data;
    let inside = 0;
    let got = 0;
    for (let i = 3; i < md.length; i += 4 * 6) {
      if (md[i] > 128) {
        inside++;
        if (pd[i] > 0) got++;
      }
    }
    return inside ? got / inside : 0;
  };

  const at = (e: RPointerEvent) => {
    const r = view.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const stroke = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const p = paint.current;
    if (!p) return;
    const g = p.getContext('2d')!;
    const { dpr, brush } = geo.current;
    g.strokeStyle = colorRef.current;
    g.fillStyle = colorRef.current;
    g.lineCap = 'round';
    g.lineWidth = brush * dpr;
    g.beginPath();
    g.moveTo(a.x * dpr, a.y * dpr);
    g.lineTo(b.x * dpr, b.y * dpr);
    g.stroke();
    render();
  };
  const down = (e: RPointerEvent) => {
    e.preventDefault();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const pt = at(e);
    last.current = pt;
    stroke(pt, pt);
  };
  const move = (e: RPointerEvent) => {
    if (!last.current) return;
    const pt = at(e);
    stroke(last.current, pt);
    last.current = pt;
  };
  const up = () => {
    if (!last.current) return;
    last.current = null;
    if (!done.current && coverage() >= DONE) {
      done.current = true;
      onDone();
    }
  };

  return (
    <div className="chd-paint">
      <div ref={box} className="chd-paint-box">
        <canvas
          ref={view}
          className="chd-paint-canvas"
          role="img"
          aria-label={label}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerLeave={up}
        />
      </div>
      <div className="chd-paint-colors">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className={`chd-paint-color${c === color ? ' on' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
            aria-label={c}
            aria-pressed={c === color}
          />
        ))}
      </div>
    </div>
  );
}
