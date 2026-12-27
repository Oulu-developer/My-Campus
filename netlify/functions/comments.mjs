/**
 * 长沙工业学院·长工学子网站 —— 校园评语（Netlify Function v2 + Netlify Blobs）
 *
 * 对外路由：/api/comments（由下方 config.path 指定）
 *   GET  → 读取最新评语（按时间新→旧，最多返回 60 条）
 *   POST → 发表一条评语，JSON：{ name?: string, text: string }
 *
 * 存储：Netlify Blobs 站点级 store「cszy-comments」中的单个键「list」：
 *      { items: [{ id, name, text, at }], recent: { [visitorKey]: 最后发表时间戳 } }
 *      写入使用 ETag 条件更新（onlyIfMatch / onlyIfNew）+ 重试，避免并发提交互相覆盖。
 *
 * 防护：
 *   - 评语 1–200 字，昵称最多 12 字（不填为“匿名同学”）；统一折叠空白、去除控制字符；
 *   - 不允许包含网址链接；前端用 textContent 渲染，不解析 HTML；
 *   - 同一访客（匿名访客 Cookie，没有时用 IP）20 秒内只能发表 1 条；
 *   - 只保留最近 60 条；跨站 POST 返回 403。
 *   - 评语为访客自行发布的内容，仅代表留言者个人观点；站点部署后可在 Netlify Blobs 控制台查看/清理。
 */
import { getStore } from '@netlify/blobs';
import { createHash, randomBytes } from 'node:crypto';

const STORE_NAME = 'cszy-comments';
const KEY = 'list';
const MAX_ITEMS = 60;
const MAX_TEXT = 200;
const MAX_NAME = 12;
const RATE_SECONDS = 20;
const RECENT_TTL_MS = 10 * 60 * 1000;
const MAX_RETRIES = 6;

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store, max-age=0',
      ...extraHeaders,
    },
  });
}

function codePointLength(s) {
  return Array.from(s).length;
}

export function normalizeText(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeName(value) {
  const name = normalizeText(value);
  const chars = Array.from(name).slice(0, MAX_NAME).join('');
  return chars || '匿名同学';
}

function isValidItem(it) {
  return it && typeof it === 'object'
    && typeof it.id === 'string'
    && typeof it.name === 'string'
    && typeof it.text === 'string'
    && typeof it.at === 'string';
}

function readCookie(req, name) {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) {
      const v = part.slice(i + 1).trim();
      try { return decodeURIComponent(v); } catch { return v; }
    }
  }
  return '';
}

function visitorKey(req) {
  const cookie = readCookie(req, 'cszy_vid');
  const ip = (req.headers.get('x-nf-client-connection-ip')
    || req.headers.get('x-forwarded-for')
    || '')
    .split(',')[0].trim();
  const base = cookie || ip || 'anonymous';
  return createHash('sha256').update(base).digest('hex').slice(0, 16);
}

export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // 非浏览器请求（curl/脚本）没有 Origin，不做拦截
  let originHost;
  try { originHost = new URL(origin).host; } catch { return false; }
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .split(',')[0].trim().toLowerCase();
  return !!host && originHost.toLowerCase() === host;
}

/** 读取评语列表（强一致） */
export async function readList(store) {
  const res = await store.getWithMetadata(KEY, { type: 'json', consistency: 'strong' });
  const data = res && res.data ? res.data : {};
  const items = Array.isArray(data.items)
    ? data.items.filter(isValidItem).map((it) => ({
        id: it.id,
        name: String(it.name).slice(0, MAX_NAME) || '匿名同学',
        text: String(it.text).slice(0, MAX_TEXT),
        at: it.at,
      }))
    : [];
  const recent = data.recent && typeof data.recent === 'object' ? data.recent : {};
  return { items: items.slice(-MAX_ITEMS), recent, etag: res && res.etag ? res.etag : null };
}

/** 原子追加一条评语；rateKey 在 20 秒内已提交过则抛出 too_fast */
export async function addComment(store, name, text, rateKey, now = Date.now()) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const cur = await readList(store);
    const recent = {};
    for (const [k, v] of Object.entries(cur.recent)) {
      if (typeof v === 'number' && now - v < RECENT_TTL_MS) recent[k] = v;
    }
    if (recent[rateKey] && now - recent[rateKey] < RATE_SECONDS * 1000) {
      const wait = Math.max(1, Math.ceil((RATE_SECONDS * 1000 - (now - recent[rateKey])) / 1000));
      const err = new Error('too_fast');
      err.code = 'too_fast';
      err.wait = wait;
      throw err;
    }
    const item = {
      id: randomBytes(6).toString('hex'),
      name,
      text,
      at: new Date(now).toISOString(),
    };
    const items = cur.items.concat(item).slice(-MAX_ITEMS);
    recent[rateKey] = now;
    // recent 只留最近 300 个访客，避免文档无限增长
    const entries = Object.entries(recent).sort((a, b) => b[1] - a[1]).slice(0, 300);
    const next = { items, recent: Object.fromEntries(entries) };
    const result = cur.etag
      ? await store.setJSON(KEY, next, { onlyIfMatch: cur.etag })
      : await store.setJSON(KEY, next, { onlyIfNew: true });
    if (result && result.modified) {
      return { item, items: items.slice().reverse(), total: items.length };
    }
    await new Promise((resolve) => setTimeout(resolve, 25 + Math.floor(Math.random() * 45)));
  }
  throw new Error('comment contention');
}

export function createHandler(store) {
  return async function handle(req) {
    try {
      const method = req.method;
      if (method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: { allow: 'GET, POST' } });
      }
      if (method === 'GET') {
        const { items } = await readList(store);
        return json({ ok: true, items: items.slice().reverse(), total: items.length });
      }
      if (method !== 'POST') {
        return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'GET, POST' });
      }
      if (!sameOrigin(req)) {
        return json({ ok: false, error: 'forbidden', message: '请求来源不被允许' }, 403);
      }
      const len = Number(req.headers.get('content-length') || 0);
      if (len > 8192) {
        return json({ ok: false, error: 'too_large', message: '提交内容过长' }, 413);
      }
      let payload;
      try {
        const raw = await req.text();
        if (raw.length > 8192) {
          return json({ ok: false, error: 'too_large', message: '提交内容过长' }, 413);
        }
        payload = raw ? JSON.parse(raw) : null;
      } catch {
        return json({ ok: false, error: 'bad_json', message: '提交内容格式不正确' }, 400);
      }
      if (!payload || typeof payload !== 'object') {
        return json({ ok: false, error: 'bad_json', message: '提交内容格式不正确' }, 400);
      }
      const text = normalizeText(payload.text);
      if (!text) {
        return json({ ok: false, error: 'empty', message: '请先写下你的评语' }, 400);
      }
      if (codePointLength(text) > MAX_TEXT) {
        return json({ ok: false, error: 'too_long', message: `评语请控制在 ${MAX_TEXT} 字以内` }, 400);
      }
      if (/https?:\/\/|www\./i.test(text)) {
        return json({ ok: false, error: 'no_links', message: '评语中请不要包含网址链接' }, 400);
      }
      const name = normalizeName(payload.name);
      try {
        const saved = await addComment(store, name, text, visitorKey(req));
        return json({ ok: true, item: saved.item, items: saved.items, total: saved.total });
      } catch (err) {
        if (err && err.code === 'too_fast') {
          return json(
            { ok: false, error: 'too_fast', message: `发送太快了，请 ${err.wait} 秒后再试` },
            429,
            { 'retry-after': String(err.wait) },
          );
        }
        throw err;
      }
    } catch (err) {
      console.error('comments function error', err);
      return json({ ok: false, error: 'server_error', message: '评语服务暂时不可用，请稍后重试' }, 500);
    }
  };
}

let cachedHandler = null;
export default async function handler(req) {
  if (!cachedHandler) cachedHandler = createHandler(getStore({ name: STORE_NAME }));
  return cachedHandler(req);
}

export const config = { path: '/api/comments' };
