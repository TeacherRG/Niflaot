import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useI18n } from '../i18n';
import type { DreidelScene } from './dreidelScene';
import './dreidel3d.css';

export type DreidelFace = 'נ' | 'ג' | 'ה' | 'ש';

type Dreidel3DProps = {
  /** The face selected by the server. */
  face?: DreidelFace;
  /** The parent owns the game state and toggles this to start the animation. */
  spinning?: boolean;
  onSpinEnd?: () => void;
  className?: string;
  /** the dreidel of Israel: פ on the side of ש */
  pe?: boolean;
  /** a tap on the dreidel (not a drag — that turns the camera): spin it, as «Крутить» (owner, 08.12.2026) */
  onTap?: () => void;
  /** the name of the tap for screen readers and the mouse («Крутить дрейдл») */
  tapLabel?: string;
};

/**
 * A tap, not a drag: the finger went down and up within 10 px and 600 ms. Pointer events on the box, so a drag that turns the
 * camera (dreidelScene.ts listens on the canvas) does not spin. With `onTap` the box is a button: Enter and Space spin too.
 */
function tapProps(onTap: (() => void) | undefined, label: string | undefined) {
  if (!onTap) return {};
  let down: { x: number; y: number; t: number } | null = null;
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    title: label,
    onPointerDown: (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    },
    onPointerUp: (e: PointerEvent) => {
      const d = down;
      down = null;
      if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && e.timeStamp - d.t < 600) onTap();
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTap();
      }
    },
  };
}

/** The flat CSS/SVG dreidel — where WebGL is not available (old phones, some in-app browsers). */
function DreidelSvg({ face, spinning = false, onSpinEnd, className = '', pe, onTap, tapLabel }: Dreidel3DProps) {
  const { t } = useI18n();
  return (
    <div className={'dreidel3d-stage ' + className + (onTap ? ' is-tappable' : '')} aria-label={t('dr.stage')} {...tapProps(onTap, tapLabel)}>
      <div className={'dreidel3d-shadow' + (spinning ? ' is-spinning' : '')} />
      <svg
        className={'dreidel3d-object' + (spinning ? ' is-spinning' : '')}
        viewBox="0 0 320 410"
        role="img"
        aria-label={face ? t('dr.faceAria', { face: pe && face === 'ש' ? 'פ' : face }) : t('dr.idleAria')}
        onAnimationEnd={(event) => {
          if (event.currentTarget === event.target) onSpinEnd?.();
        }}
      >
        <defs>
          <linearGradient id="dreidel-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF0B6" />
            <stop offset=".28" stopColor="#DDBB68" />
            <stop offset=".58" stopColor="#A9782D" />
            <stop offset=".82" stopColor="#F2D88D" />
            <stop offset="1" stopColor="#8A5A1E" />
          </linearGradient>
          <linearGradient id="dreidel-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4269B0" />
            <stop offset=".45" stopColor="#142D61" />
            <stop offset="1" stopColor="#071735" />
          </linearGradient>
          <linearGradient id="dreidel-blue-light" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6F91D1" />
            <stop offset=".5" stopColor="#294B89" />
            <stop offset="1" stopColor="#0C2049" />
          </linearGradient>
          <linearGradient id="dreidel-blue-dark" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0A1B3D" />
            <stop offset="1" stopColor="#27477E" />
          </linearGradient>
          <radialGradient id="dreidel-glow" cx=".35" cy=".18" r=".8">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity=".48" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Gold handle and collar */}
        <ellipse cx="160" cy="55" rx="23" ry="9" fill="#8C642B" opacity=".55" />
        <path d="M147 20 Q160 8 173 20 L170 69 Q160 80 150 69Z" fill="url(#dreidel-gold)" stroke="#8D6428" strokeWidth="2" />
        <ellipse cx="160" cy="21" rx="13" ry="7" fill="#FFF0B8" stroke="#A9782D" strokeWidth="2" />
        <path d="M149 65 Q160 73 171 65 L181 91 Q160 105 139 91Z" fill="url(#dreidel-gold)" stroke="#8D6428" strokeWidth="2" />
        <ellipse cx="160" cy="91" rx="27" ry="10" fill="#E8C779" stroke="#8D6428" strokeWidth="2" />
        {/* Six faceted sides */}
        <path d="M160 96 L270 143 L270 258 L160 310Z" fill="url(#dreidel-blue-dark)" stroke="#D6B66A" strokeWidth="3" />
        <path d="M270 143 L305 122 L305 236 L270 258Z" fill="#091A39" stroke="#A77A36" strokeWidth="2" />
        <path d="M305 122 L270 143 L160 96 L194 76Z" fill="#27477D" stroke="#D6B66A" strokeWidth="2" />
        <path d="M160 96 L194 76 L84 123 L50 143Z" fill="#4569A8" stroke="#D6B66A" strokeWidth="2" />
        <path d="M50 143 L160 96 L160 310 L50 258Z" fill="url(#dreidel-blue-light)" stroke="#D6B66A" strokeWidth="3" />
        <path d="M50 143 L15 122 L15 236 L50 258Z" fill="#10264D" stroke="#A77A36" strokeWidth="2" />
        <path d="M15 122 L50 143 L160 96 L126 76Z" fill="#34558F" stroke="#D6B66A" strokeWidth="2" />
        {/* Tapered lower point */}
        <path d="M50 258 L160 310 L270 258 L160 379Z" fill="url(#dreidel-blue)" stroke="#D6B66A" strokeWidth="3" />
        <path d="M50 258 L160 310 L160 379Z" fill="#5277B8" opacity=".55" />
        <path d="M270 258 L160 310 L160 379Z" fill="#06142E" opacity=".7" />
        <path d="M160 310 L160 379" stroke="#E9CC83" strokeWidth="2" opacity=".7" />
        {/* Hebrew letters */}
        <g fill="#F8E7B0" stroke="#8A642B" strokeWidth="1.4" paintOrder="stroke" fontFamily="Frank Ruhl Libre, serif" fontSize="68" fontWeight="700" textAnchor="middle">
          <text x="105" y="226">נ</text>
          <text x="216" y="226">ג</text>
          <text x="160" y="286" fontSize="42">ה</text>
          <text x="160" y="139" fontSize="35">{pe ? 'פ' : 'ש'}</text>
        </g>
        <path d="M62 153 Q95 130 136 113" fill="none" stroke="#FFFFFF" strokeWidth="5" opacity=".2" strokeLinecap="round" />
        <path d="M181 112 Q225 129 257 148" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity=".16" strokeLinecap="round" />
        <path d="M64 250 L158 294 L255 250" fill="none" stroke="#F6D98E" strokeWidth="2" opacity=".42" />
        <ellipse cx="160" cy="202" rx="118" ry="122" fill="url(#dreidel-glow)" pointerEvents="none" />
      </svg>
      <span className="dreidel3d-base" aria-hidden="true" />
    </div>
  );
}

/**
 * The dreidel of «Дрейдл»: the plain-WebGL scene without libraries (`dreidelScene.ts`, loaded only here), or the flat SVG dreidel where there is no
 * WebGL. `spinning` with `face` — spin and land on that letter, then `onSpinEnd`; otherwise it lies on `face` (or stands).
 */
export function Dreidel3D(props: Dreidel3DProps) {
  const { face, spinning = false, onSpinEnd, className = '', pe = false, onTap, tapLabel } = props;
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<DreidelScene | null>(null);
  const done = useRef(onSpinEnd);
  done.current = onSpinEnd;
  const [mode, setMode] = useState<'loading' | '3d' | 'flat'>('loading');
  useEffect(() => {
    let off = false;
    import('./dreidelScene')
      .then((m) => {
        if (off || !box.current) return;
        if (!m.webglOk()) return setMode('flat');
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        scene.current = m.createDreidelScene(box.current, reduced, pe);
        // the phone took the graphics away (memory, another app) — the flat dreidel goes on with the game
        box.current.querySelector('canvas')?.addEventListener('webglcontextlost', () => {
          if (off) return;
          scene.current?.dispose();
          scene.current = null;
          setMode('flat');
        }, { once: true });
        setMode('3d');
      })
      .catch(() => !off && setMode('flat'));
    return () => {
      off = true;
      scene.current?.dispose();
      scene.current = null;
      setMode('loading');
    };
  }, [pe]);
  useEffect(() => {
    const s = scene.current;
    if (mode !== '3d' || !s) return;
    if (spinning && face) s.spin(face, () => done.current?.());
    else if (!spinning) s.show(face);
  }, [mode, spinning, face]);
  // still loading and asked to spin — don't keep the game waiting
  useEffect(() => {
    if (mode === 'loading' && spinning) {
      const id = setTimeout(() => done.current?.(), 1500);
      return () => clearTimeout(id);
    }
  }, [mode, spinning]);
  if (mode === 'flat') return <DreidelSvg {...props} />;
  return (
    <div
      ref={box}
      className={'dreidel3d-scene ' + className + (onTap ? ' is-tappable' : '')}
      role="img"
      aria-label={face && !spinning ? t('dr.faceAria', { face: pe && face === 'ש' ? 'פ' : face }) : t('dr.stage')}
      {...tapProps(onTap, tapLabel)}
    />
  );
}
