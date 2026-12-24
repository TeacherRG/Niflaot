/**
 * Временная диагностика (ветка claude/mashal-debug, в main не идёт): почему «Другая профессия» на сайте отвечает
 * «Не получилось составить притчу». Тот же запрос к модели, что в assistant/src/index.ts (composeParable), та же карточка
 * и те же проверки ответа (readParable). Ключ не печатается.
 */
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import { PARABLE_SCHEMA, parablePrompt, readParable, type MashalCard } from '../src/core/mashalRules';

const MODEL = 'claude-opus-5-5';
const card = JSON.parse(readFileSync(new URL('../public/maamarim/bati-5727/mashal/04.json', import.meta.url), 'utf8')) as MashalCard;
const pairs = card.pairs.length;
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 45_000 });

type Shape = 'as-is' | 'no-format' | 'no-fallback';

async function call(system: string, user: string, shape: Shape): Promise<string | null> {
  const t = Date.now();
  try {
    const msg = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      ...(shape === 'no-fallback' ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }),
      output_config: shape === 'no-format' ? { effort: 'low' } : { effort: 'low', format: { type: 'json_schema', schema: PARABLE_SCHEMA } },
      system,
      messages: [{ role: 'user', content: user }],
    } as never);
    const m = msg as unknown as { stop_reason: string; model: string; usage: unknown; content: { type: string; text?: string }[] };
    const block = m.content.find((b) => b.type === 'text');
    console.log(`  [${shape}] ok in ${Date.now() - t} ms · model ${m.model} · stop ${m.stop_reason} · usage ${JSON.stringify(m.usage)}`);
    console.log(`  blocks: ${m.content.map((b) => b.type).join(', ')}`);
    if (m.stop_reason === 'refusal') return null;
    return block?.text ?? '';
  } catch (e) {
    const x = e as { status?: number; name?: string; message?: string; error?: unknown };
    console.log(`  [${shape}] ERROR in ${Date.now() - t} ms · status ${x.status} · ${x.name} · ${x.message}`);
    console.log(`  body: ${JSON.stringify(x.error)?.slice(0, 1200)}`);
    throw e;
  }
}

let failed = 0;
for (const profession of ['бухгалтер', 'водитель автобуса']) {
  console.log(`\n=== ${profession} ===`);
  const { system, user } = parablePrompt(card, profession);
  console.log(`system ${system.length} chars · user ${user.length} chars · pairs ${pairs}`);
  let problems: string[] = [];
  let done = false;
  for (let attempt = 0; attempt < 2 && !done; attempt++) {
    let answer: string | null;
    try {
      answer = await call(system, attempt ? `${user}\n\nYour previous answer was not accepted: ${problems.join('; ')}. Write it anew, keeping every rule.` : user, 'as-is');
    } catch {
      // which part of the request is refused
      for (const shape of ['no-format', 'no-fallback'] as Shape[]) await call(system, user, shape).then((a) => console.log(`  answer: ${a?.slice(0, 600)}`), () => {});
      break;
    }
    console.log(`  answer (attempt ${attempt + 1}): ${answer}`);
    const read = readParable(answer, pairs);
    console.log(`  read: ${JSON.stringify(read)}`);
    if (read.ok || read.why === 'not') done = true;
    else problems = read.problems;
  }
  if (!done) {
    failed++;
    console.log('  → маршрут ответил бы 502 failed');
  } else console.log('  → маршрут ответил бы 200');
}
console.log(`\nfailed: ${failed}`);
