/**
 * 长沙工业学院·长工学子网站 —— 访问统计（Netlify Function v2 + Netlify Blobs）
 *
 * 对外路由：/api/visit（由下方 config.path 指定）
 *   POST → 记录一次页面打开：累计访问量 +1；
 *          仅当请求里没有有效的访客标识 Cookie 时，访问用户量 +1，并下发新的匿名访客标识 Cookie。
 *   GET  → 只读当前统计（刷新按钮 / 轮询用），不增加任何数字。
 *
 * 访客标识：首次访问由本函数生成随机 ID（HMAC 签名）写入 HttpOnly、SameSite=Lax 的第一方 Cookie，
 *          同一浏览器后续访问都带此 Cookie，不再计入“访问用户量”。
 *          更换设备/浏览器、无痕模式或清除 Cookie 会被视为新用户（这是匿名统计的通用规则）。
 *
 * 存储：Netlify Blobs 站点级 store「cszy-visits」中的单个键「stats」：
 *      { totalVisits, uniqueUsers, updatedAt }
 *      写入使用 ETag 条件更新（onlyIfMatch / onlyIfNew）+ 重试，两个数字在同一次写入中更新，
 *      并发访问既不会丢计数，也不会出现“访问用户量 > 累计访问量”。
 *      新站点 store 为空时从 0 开始计数。
 *
 * 可选环境变量：VISIT_COOKIE_SECRET —— 访客标识签名密钥，建议在 Netlify 站点设置里配置一个随机长字符串；
 *              不配置时使用内置默认值（计数功能照常工作）。
 *
 * 防刷说明：这是匿名计数，只能阻止“伪造 Cookie”和跨站脚本刷量，无法阻止有人故意清 Cookie 或换 IP。
 *          对校园展示站已足够；如后续需要更严格统计，建议接入 Netlify Analytics 或登录体系。
 */
import { getStore } from '@netlify/blobs';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const STORE_NAME = 'cszy-visits';
const KEY = 'stats';
const COOKIE_NAME = 'cszy_vid';
const COOKIE_MAX_AGE = 63072000; // 2 年
const SECRET = process.env.VISIT_COOKIE_SECRET || 'cszy-visit-cookie-v1-2026-12-default-secret';
const MAX_RETRIES = 8;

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

function safeCount(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function sign(id, iat) {
  return createHmac('sha256', SECRET).update(`${id}.${iat}`).digest('base64url');
}

/** 生成新的访客标识：v1.<32位随机hex>.<签发时间base36>.<HMAC签名> */
export function issueToken() {
  const id = randomBytes(16).toString('hex');
  const iat = Date.now().toString(36);
  return `v1.${id}.${iat}.${sign(id, iat)}`;
}

/** 校验访客标识是否由本服务签发（防伪造） */
export function verifyToken(token) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return false;
  const [, id, iat, sig] = parts;
  if (!/^[0-9a-f]{32}$/.test(id) || !/^[0-9a-z]+$/i.test(iat)) return false;
  const expected = sign(id, iat);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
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

function cookieHeader(req, token) {
  let secure = '';
  try {
    if (new URL(req.url).protocol === 'https:') secure = '; Secure';
  } catch { /* 保持非 Secure */ }
  return `${COOKIE_NAME}=${token}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`;
}

/** 读取当前统计（强一致），不存在时返回 0 / 0 */
export async function readStats(store) {
  const res = await store.getWithMetadata(KEY, { type: 'json', consistency: 'strong' });
  const data = res && res.data ? res.data : {};
  const totalVisits = safeCount(data.totalVisits);
  const uniqueUsers = Math.min(safeCount(data.uniqueUsers), totalVisits);
  return {
    totalVisits,
    uniqueUsers,
    etag: res && res.etag ? res.etag : null,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
  };
}

/** 原子自增：累计访问量 +1；isNewUser 为真时访问用户量再 +1 */
export async function bumpStats(store, isNewUser) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const cur = await readStats(store);
    const next = {
      totalVisits: cur.totalVisits + 1,
      uniqueUsers: Math.min(cur.uniqueUsers + (isNewUser ? 1 : 0), cur.totalVisits + 1),
      updatedAt: new Date().toISOString(),
    };
    let result;
    if (cur.etag) {
      result = await store.setJSON(KEY, next, { onlyIfMatch: cur.etag });
    } else {
      result = await store.setJSON(KEY, next, { onlyIfNew: true });
    }
    if (result && result.modified) return next;
    // 并发写入撞车：短暂随机退避后重读重试
    await new Promise((resolve) => setTimeout(resolve, 20 + Math.floor(Math.random() * 40)));
  }
  throw new Error('visit stats contention');
}

function sameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // 非浏览器请求（curl/脚本）没有 Origin，不做拦截
  let originHost;
  try { originHost = new URL(origin).host; } catch { return false; }
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .split(',')[0].trim().toLowerCase();
  return !!host && originHost.toLowerCase() === host;
}

/** 用可注入的 store 构造处理器（便于本地单元测试；生产环境传入 getStore()） */
export function createHandler(store) {
  return async function handle(req) {
    try {
      const method = (req.method || 'GET').toUpperCase();

      if (method === 'GET') {
        const st = await readStats(store);
        return json({
          ok: true,
          totalVisits: st.totalVisits,
          uniqueUsers: st.uniqueUsers,
          updatedAt: st.updatedAt,
        });
      }

      if (method === 'POST') {
        if (!sameOrigin(req)) return json({ ok: false, error: 'forbidden' }, 403);
        const cookieToken = readCookie(req, COOKIE_NAME);
        const returning = verifyToken(cookieToken);
        const next = await bumpStats(store, !returning);
        const token = returning ? cookieToken : issueToken();
        return json(
          {
            ok: true,
            totalVisits: next.totalVisits,
            uniqueUsers: next.uniqueUsers,
            isNewUser: !returning,
            updatedAt: next.updatedAt,
          },
          200,
          { 'set-cookie': cookieHeader(req, token) }
        );
      }

      return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'GET, POST' });
    } catch (err) {
      console.error('[api/visit] error', err);
      return json({ ok: false, error: 'server_error' }, 500);
    }
  };
}

let cachedHandler = null;
function productionHandler() {
  if (!cachedHandler) cachedHandler = createHandler(getStore({ name: STORE_NAME }));
  return cachedHandler;
}

export default async function handler(req) {
  return productionHandler()(req);
}

export const config = { path: '/api/visit' };
