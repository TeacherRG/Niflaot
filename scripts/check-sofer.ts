/**
 * «Курс сойфера» (public/sofer/, src/core/sofer.ts): the plan covers every part of every unit exactly once and in order,
 * each day's portion is inside its unit, each unit's slides (if any) have images and se'ifim inside the unit.
 * `soferAhead(today)` — until which date the days have slides (for ahead.ts).
 */
import { existsSync, readFileSync } from 'node:fs';
import { addDays, restReason } from '../src/core/restDays';
import { SOFER_START } from '../src/core/sofer';

type Unit = { id: string; sections: { n: number; parts: string[] }[] };
type Day = { u: string; a: [number, number]; b: [number, number] };
type Plan = { units: { id: string; n: number }[]; days: Day[]; tracks?: { id: string; units: string[]; days: Day[][] }[] };
const json = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf8')) as T;
const plan = json<Plan>('public/sofer/plan.json');
const units = new Map(plan.units.map((u) => [u.id, json<Unit>(`public/sofer/text/${u.id}.json`)]));

function slidesOf(id: string): { img: string; hl: number[] | null }[] | null {
  const p = `public/sofer/slides/${id}/slides.json`;
  return existsSync(p) ? json<{ slides: { img: string; hl: number[] | null }[] }>(p).slides : null;
}

/** the date of each course day */
function dates(): string[] {
  const out: string[] = [];
  for (let d = SOFER_START; out.length < plan.days.length; d = addDays(d, 1)) if (!restReason(d)) out.push(d);
  return out;
}

export function soferAhead(today: string): { text: string; slides: string; missing: string[] } {
  const ds = dates();
  let slides = '—';
  const missing: string[] = [];
  ds.forEach((d, i) => {
    if (slidesOf(plan.days[i].u)) {
      if (missing.length === 0) slides = d;
    } else if (d >= today) missing.push(`${d} (${plan.days[i].u})`);
  });
  return { text: ds.at(-1) ?? '—', slides, missing: missing.slice(0, 6) };
}

function check(): string[] {
  const errs: string[] = [];
  if (plan.days.length < 60) errs.push(`only ${plan.days.length} days`);
  // every part of every unit — exactly once, in order: the main days, then each parallel track (as long as the main plan)
  const seen: string[] = [];
  const trackUnits = new Set((plan.tracks ?? []).flatMap((t) => t.units));
  for (const t of plan.tracks ?? []) {
    if (t.days.length !== plan.days.length) errs.push(`track ${t.id}: ${t.days.length} days, not ${plan.days.length}`);
    if (t.days.some((d) => !d.length)) errs.push(`track ${t.id}: an empty day`);
  }
  for (const d of [...plan.days, ...(plan.tracks ?? []).flatMap((t) => t.days.flat())]) {
    const u = units.get(d.u);
    if (!u) { errs.push(`day of unknown unit ${d.u}`); continue; }
    const key = (n: number, p: number) => n * 1000 + p;
    const a = key(...d.a), b = key(...d.b);
    if (a > b) errs.push(`${d.u}: day from ${d.a} after ${d.b}`);
    for (const s of u.sections) s.parts.forEach((_, p) => { const k = key(s.n, p); if (k >= a && k <= b) seen.push(`${u.id}:${k}`); });
  }
  const order = [...plan.units.filter((u) => !trackUnits.has(u.id)), ...(plan.tracks ?? []).flatMap((t) => t.units.map((id) => plan.units.find((u) => u.id === id)!))];
  const all = order.flatMap((pu) => units.get(pu.id)!.sections.flatMap((s) => s.parts.map((_, p) => `${pu.id}:${s.n * 1000 + p}`)));
  if (seen.join() !== all.join()) errs.push(`the days do not cover the text exactly once in order (${seen.length} of ${all.length})`);
  for (const [id, u] of units) {
    if (!u.sections.length || u.sections.some((s) => !s.parts.length || s.parts.some((p) => !p.trim()))) errs.push(`${id}: empty section`);
    const sl = slidesOf(id);
    if (!sl) continue;
    const ns = new Set(u.sections.map((s) => s.n));
    const covered = new Set<number>();
    for (const s of sl) {
      if (!existsSync(`rambam-slides/sofer-${id}/${s.img}`)) errs.push(`${id}: no image ${s.img}`);
      if (s.hl) for (let n = s.hl[0]; n <= s.hl[1]; n++) { if (!ns.has(n)) errs.push(`${id}: slide ${s.img} — no se'if ${n}`); covered.add(n); }
    }
    for (const n of ns) if (!covered.has(n)) errs.push(`${id}: se'if ${n} has no slide`);
  }
  return errs;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errs = check();
  if (errs.length) { console.error('Курс сойфера:\n  ' + errs.join('\n  ')); process.exit(1); }
  const a = soferAhead(new Date().toISOString().slice(0, 10));
  console.log(`Курс сойфера: ${plan.days.length} дней, ${units.size} частей; слайды — до ${a.slides}`);
}
