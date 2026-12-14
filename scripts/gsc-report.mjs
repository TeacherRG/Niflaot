#!/usr/bin/env node
// SEO report from Google Search Console (Search Console API, read only) — `.github/workflows/gsc-report.yml`.
// Sign-in, read only (scope webmasters.readonly), no npm packages:
//  · secrets GSC_CLIENT_ID, GSC_CLIENT_SECRET, GSC_REFRESH_TOKEN — the owner's own Google account (an OAuth client of
//    the Google Cloud project «Niflaot»; the refresh token — from developers.google.com/oauthplayground), or
//  · secret GSC_SERVICE_ACCOUNT — the JSON key of a service account added as a user of the property (Search Console
//    refused service accounts for niflaot.app on 14.12.2026: «needs a Google account address»).
//
//   GSC_REFRESH_TOKEN=… GSC_CLIENT_ID=… GSC_CLIENT_SECRET=… node scripts/gsc-report.mjs [--days 28] [--inspect 40] [--out gsc-report]
//
// Writes <out>/report.md (also to $GITHUB_STEP_SUMMARY) and <out>/data.json — every raw table, for analysis later.
// Variable GSC_SITE — the property ("sc-domain:niflaot.app" or "https://niflaot.app/"); without it — the first
// property of the account that has niflaot.app in it.
import { createSign } from 'node:crypto'
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'

const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : dflt
}
const DAYS = Number(arg('days', 28))
const INSPECT = Number(arg('inspect', 40))
const OUT = arg('out', 'gsc-report')
const SITE_URL = 'https://niflaot.app/'

function fail(msg) {
  console.error(`✗ ${msg}`)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ✗ Search Console\n\n${msg}\n`)
  process.exit(1)
}

const env = process.env
const OAUTH = env.GSC_REFRESH_TOKEN && env.GSC_CLIENT_ID && env.GSC_CLIENT_SECRET
let key
if (!OAUTH) {
  const raw = env.GSC_SERVICE_ACCOUNT
  if (!raw) fail('Нет ключа: нужны secrets GSC_CLIENT_ID, GSC_CLIENT_SECRET, GSC_REFRESH_TOKEN (вход от вашего аккаунта) или GSC_SERVICE_ACCOUNT.')
  try {
    key = JSON.parse(raw)
  } catch {
    fail('GSC_SERVICE_ACCOUNT — не JSON. Вставьте в secret весь файл ключа целиком.')
  }
  if (!key.client_email || !key.private_key) fail('В ключе нет client_email или private_key — нужен ключ служебного аккаунта (тип «service_account»).')
}

// ---- OAuth: the owner's refresh token, or a signed JWT of a service account (scope — read only) ----
const b64 = (s) => Buffer.from(s).toString('base64url')
async function token() {
  let form
  if (OAUTH) {
    form = { grant_type: 'refresh_token', refresh_token: env.GSC_REFRESH_TOKEN, client_id: env.GSC_CLIENT_ID, client_secret: env.GSC_CLIENT_SECRET }
  } else {
    const now = Math.floor(Date.now() / 1000)
    const head = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
    const body = b64(JSON.stringify({
      iss: key.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }))
    let sig
    try {
      sig = createSign('RSA-SHA256').update(`${head}.${body}`).sign(key.private_key, 'base64url')
    } catch {
      fail('private_key в ключе не читается — вставьте в secret JSON-файл ключа целиком, без правок.')
    }
    form = { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(form),
  })
  const j = await res.json()
  if (!res.ok) {
    const hint = j.error === 'invalid_grant' && OAUTH
      ? ' — refresh token отозван или истёк (приложение в режиме «Testing» даёт его на 7 дней: опубликуйте его и получите токен заново).'
      : ''
    fail(`Google не выдал токен (${res.status}): ${j.error_description || j.error || JSON.stringify(j)}${hint}`)
  }
  return j.access_token
}

const TOKEN = await token()
async function api(method, url, body) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      method,
      headers: { authorization: `Bearer ${TOKEN}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)))
      continue
    }
    const j = await res.json().catch(() => ({}))
    if (!res.ok) {
      const e = new Error(`${res.status} ${j.error?.message || JSON.stringify(j)}`)
      e.status = res.status
      throw e
    }
    return j
  }
}
const WM = 'https://www.googleapis.com/webmasters/v3'

// ---- the property ----
let site = process.env.GSC_SITE
if (!site) {
  const { siteEntry = [] } = await api('GET', `${WM}/sites`).catch((e) => fail(`Не удалось получить список ресурсов: ${e.message}`))
  const ours = siteEntry.filter((s) => s.siteUrl.includes('niflaot.app') && s.permissionLevel !== 'siteUnverifiedUser')
  if (!ours.length) {
    fail(`${OAUTH ? 'Вашему аккаунту' : `Служебному аккаунту ${key.client_email}`} не открыт ресурс niflaot.app. Search Console → «Настройки» → «Пользователи и разрешения» → «Добавить пользователя» — эта почта, разрешение «Ограниченное».` +
      (siteEntry.length ? ` Видны ресурсы: ${siteEntry.map((s) => s.siteUrl).join(', ')}.` : ''))
  }
  site = (ours.find((s) => s.siteUrl.startsWith('sc-domain:')) || ours[0]).siteUrl
}
const SITE = encodeURIComponent(site)
console.log(`Ресурс: ${site}`)

// ---- dates: Search Console data lag ≈ 2–3 days ----
const day = (d) => d.toISOString().slice(0, 10)
const shift = (d, n) => new Date(d.getTime() + n * 86400000)
const end = shift(new Date(), -3)
const start = shift(end, -(DAYS - 1))
const pEnd = shift(start, -1)
const pStart = shift(pEnd, -(DAYS - 1))

async function query(dimensions, from, to, extra = {}) {
  const rows = []
  for (let startRow = 0; startRow < 25000; startRow += 5000) {
    const j = await api('POST', `${WM}/sites/${SITE}/searchAnalytics/query`, {
      startDate: day(from), endDate: day(to), dimensions, rowLimit: 5000, startRow, dataState: 'final', ...extra,
    })
    rows.push(...(j.rows || []))
    if (!j.rows || j.rows.length < 5000) break
  }
  return rows
}

const data = { site, generated: new Date().toISOString(), period: [day(start), day(end)], previous: [day(pStart), day(pEnd)] }
const [total, prevTotal] = await Promise.all([query([], start, end), query([], pStart, pEnd)])
data.total = total[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 }
data.prevTotal = prevTotal[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 }
data.byDate = await query(['date'], start, end)
data.queries = await query(['query'], start, end)
data.prevQueries = await query(['query'], pStart, pEnd)
data.pages = await query(['page'], start, end)
data.prevPages = await query(['page'], pStart, pEnd)
data.pageQueries = await query(['page', 'query'], start, end)
data.countries = await query(['country'], start, end)
data.devices = await query(['device'], start, end)
data.appearance = await query(['searchAppearance'], start, end).catch(() => [])

// ---- sitemaps ----
data.sitemaps = await api('GET', `${WM}/sites/${SITE}/sitemaps`).then((j) => j.sitemap || []).catch((e) => ({ error: e.message }))

// ---- URL inspection: the most important pages + the ones with impressions but no clicks ----
async function sitemapUrls() {
  try {
    const xml = await (await fetch(`${SITE_URL}sitemap.xml`)).text()
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  } catch {
    return []
  }
}
const all = await sitemapUrls()
data.sitemapCount = all.length
const seen = new Set(data.pages.map((r) => r.keys[0]))
const KEY_PATHS = ['', 'en/', 'de/', 'tehillim/', 'neviim/', 'ketuvim/', 'siddur/', 'hebrew-words/', 'learn-hebrew/', 'games/', 'word-day/',
  'daily/', 'facts/', 'dreidel/', 'tanya/', 'rambam/', 'mezuzah/', 'free/', 'letters/', 'mental-math/', 'hemshech/']
const pick = []
const add = (u) => { if (u && !pick.includes(u) && pick.length < INSPECT) pick.push(u) }
KEY_PATHS.forEach((p) => add(SITE_URL + p))
// sitemap pages Google never showed — the likeliest to be out of the index
all.filter((u) => !seen.has(u)).forEach(add)
data.inspected = []
const inspectUrl = site.startsWith('sc-domain:') ? site : SITE_URL
for (const url of pick) {
  try {
    const j = await api('POST', 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: inspectUrl, languageCode: 'ru' })
    const r = j.inspectionResult?.indexStatusResult || {}
    data.inspected.push({
      url, verdict: r.verdict, coverage: r.coverageState, indexing: r.indexingState, fetch: r.pageFetchState,
      robots: r.robotsTxtState, lastCrawl: r.lastCrawlTime, googleCanonical: r.googleCanonical, userCanonical: r.userCanonical,
      mobile: j.inspectionResult?.mobileUsabilityResult?.verdict,
    })
  } catch (e) {
    data.inspected.push({ url, error: e.message })
    if (e.status === 429) break // daily quota (2000) or per-minute — the rest next time
  }
}

// ---- report ----
const n = (x) => Math.round(x).toLocaleString('ru-RU')
const pct = (x) => `${(x * 100).toFixed(1)} %`
const pos = (x) => x.toFixed(1)
const diff = (a, b) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)} %` : '—')
const short = (u) => decodeURI(u).replace(SITE_URL, '/')
const prevMap = (rows) => new Map(rows.map((r) => [r.keys[0], r]))
const pq = prevMap(data.prevQueries), pp = prevMap(data.prevPages)
const t = data.total, pt = data.prevTotal
const table = (head, rows) => rows.length ? `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n` : '_нет данных_\n'
const esc = (s) => String(s).replace(/\|/g, '\\|')

let md = `# Search Console — ${site}\n\nПериод: **${data.period[0]} — ${data.period[1]}** (${DAYS} дн.), сравнение с ${data.previous[0]} — ${data.previous[1]}.\n\n`
md += table(['', 'Сейчас', 'Раньше', 'Изменение'], [
  ['Клики', n(t.clicks), n(pt.clicks), diff(t.clicks, pt.clicks)],
  ['Показы', n(t.impressions), n(pt.impressions), diff(t.impressions, pt.impressions)],
  ['CTR', pct(t.ctr), pct(pt.ctr), ''],
  ['Средняя позиция', pos(t.position), pos(pt.position), ''],
])

md += `\n## Запросы — топ 30 по показам\n\n` + table(['Запрос', 'Клики', 'Показы', 'CTR', 'Позиция', 'Показы раньше'],
  [...data.queries].sort((a, b) => b.impressions - a.impressions).slice(0, 30)
    .map((r) => [esc(r.keys[0]), n(r.clicks), n(r.impressions), pct(r.ctr), pos(r.position), n(pq.get(r.keys[0])?.impressions || 0)]))

md += `\n## Страницы — топ 30 по показам\n\n` + table(['Страница', 'Клики', 'Показы', 'CTR', 'Позиция', 'Клики раньше'],
  [...data.pages].sort((a, b) => b.impressions - a.impressions).slice(0, 30)
    .map((r) => [esc(short(r.keys[0])), n(r.clicks), n(r.impressions), pct(r.ctr), pos(r.position), n(pp.get(r.keys[0])?.clicks || 0)]))

// opportunities
const lowCtr = data.pages.filter((r) => r.impressions >= 50 && r.position <= 15 && r.ctr < 0.02).sort((a, b) => b.impressions - a.impressions).slice(0, 20)
md += `\n## Возможности: много показов, мало кликов (CTR < 2 %, позиция ≤ 15)\n\nЗдесь помогает заголовок и описание страницы.\n\n` +
  table(['Страница', 'Показы', 'CTR', 'Позиция', 'Главный запрос'], lowCtr.map((r) => {
    const top = data.pageQueries.filter((q) => q.keys[0] === r.keys[0]).sort((a, b) => b.impressions - a.impressions)[0]
    return [esc(short(r.keys[0])), n(r.impressions), pct(r.ctr), pos(r.position), esc(top?.keys[1] || '')]
  }))
const near = data.queries.filter((r) => r.position > 4 && r.position <= 20 && r.impressions >= 20).sort((a, b) => b.impressions - a.impressions).slice(0, 25)
md += `\n## Почти наверху: запросы на позициях 5–20\n\nНемного текста о них на странице — и они могут подняться.\n\n` +
  table(['Запрос', 'Показы', 'Клики', 'Позиция'], near.map((r) => [esc(r.keys[0]), n(r.impressions), n(r.clicks), pos(r.position)]))

md += `\n## Страны\n\n` + table(['Страна', 'Клики', 'Показы', 'Позиция'],
  [...data.countries].sort((a, b) => b.impressions - a.impressions).slice(0, 12).map((r) => [r.keys[0].toUpperCase(), n(r.clicks), n(r.impressions), pos(r.position)]))
md += `\n## Устройства\n\n` + table(['Устройство', 'Клики', 'Показы', 'CTR'], data.devices.map((r) => [r.keys[0], n(r.clicks), n(r.impressions), pct(r.ctr)]))

md += `\n## Sitemap\n\n`
if (Array.isArray(data.sitemaps)) {
  md += table(['Файл', 'Прочитан', 'Ошибки', 'Предупреждения', 'Адресов'], data.sitemaps.map((s) => [
    esc(s.path), s.lastDownloaded?.slice(0, 10) || '—', s.errors ?? 0, s.warnings ?? 0,
    (s.contents || []).map((c) => c.submitted).join(' / ') || '—',
  ]))
} else md += `_не удалось: ${esc(data.sitemaps.error)}_\n`
md += `\nВ sitemap.xml сейчас ${data.sitemapCount} адресов; в поиске за период показывались ${data.pages.length} страниц.\n`

const bad = data.inspected.filter((r) => r.error || r.verdict !== 'PASS')
md += `\n## Индексация — проверено ${data.inspected.length} адресов, не в индексе или с замечаниями: ${bad.length}\n\n` +
  table(['Страница', 'Состояние', 'Последний обход', 'Canonical Google'], bad.map((r) => [
    esc(short(r.url)), esc(r.error || r.coverage || r.verdict || '—'), r.lastCrawl?.slice(0, 10) || '—',
    r.googleCanonical && r.googleCanonical !== r.url ? esc(short(r.googleCanonical)) : '',
  ]))

mkdirSync(OUT, { recursive: true })
writeFileSync(`${OUT}/report.md`, md)
writeFileSync(`${OUT}/data.json`, JSON.stringify(data, null, 1))
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md)
console.log(md)
