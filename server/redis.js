import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const redisLogs = [];
function logRedis(level, message) {
  redisLogs.unshift({
    id: `rlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    level,
    message,
    time: new Date().toISOString(),
  });
  if (redisLogs.length > 40) redisLogs.pop();
}

let client = null;
let status = 'disconnected';
let lastError = null;

export function initRedis() {
  if (client) return client;
  try {
    client = new Redis(REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => {
        if (times > 2) return null; // stop retrying aggressively if no local Redis
        return Math.min(times * 400, 1500);
      },
      connectTimeout: 2500,
    });

    client.on('connect', () => {
      status = 'connected';
      lastError = null;
      logRedis('info', `Connected to Redis at ${REDIS_URL.replace(/\/\/.*@/, '//***@')}`);
    });

    client.on('ready', () => {
      status = 'connected';
    });

    client.on('error', (err) => {
      status = 'error';
      lastError = err.message;
      logRedis('error', `Redis error: ${err.message}`);
    });

    client.on('close', () => {
      if (status === 'connected') status = 'disconnected';
    });

    client.connect().catch((err) => {
      status = 'disconnected';
      lastError = err.message;
      logRedis('warn', `Redis unavailable (${err.message}). Running with SQLite fallback.`);
    });
  } catch (err) {
    status = 'error';
    lastError = err.message;
    logRedis('error', `Redis init failed: ${err.message}`);
  }
  return client;
}

export async function getCache(key) {
  if (!client || status !== 'connected') return null;
  try {
    const val = await client.get(key);
    return val ? JSON.parse(val) : null;
  } catch (err) {
    logRedis('error', `Cache get(${key}) failed: ${err.message}`);
    return null;
  }
}

export async function setCache(key, value, ttlSeconds = 120) {
  if (!client || status !== 'connected') return false;
  try {
    await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch (err) {
    logRedis('error', `Cache set(${key}) failed: ${err.message}`);
    return false;
  }
}

export async function invalidateCache(patternOrKey) {
  if (!client || status !== 'connected') return false;
  try {
    if (patternOrKey.includes('*')) {
      const keys = await client.keys(patternOrKey);
      if (keys.length > 0) await client.del(...keys);
    } else {
      await client.del(patternOrKey);
    }
    logRedis('info', `Invalidated cache: ${patternOrKey}`);
    return true;
  } catch (err) {
    logRedis('error', `Cache invalidate(${patternOrKey}) failed: ${err.message}`);
    return false;
  }
}

export async function testRedisConnection() {
  if (!client) initRedis();
  try {
    if (client.status !== 'ready') {
      await client.connect();
    }
    const pong = await client.ping();
    status = 'connected';
    lastError = null;
    logRedis('info', `PING -> ${pong}`);
    return { ok: true, status: 'connected', pong };
  } catch (err) {
    status = 'disconnected';
    lastError = err.message;
    logRedis('error', `Test connection failed: ${err.message}`);
    return { ok: false, status: 'disconnected', error: err.message };
  }
}

export function getRedisStatus() {
  return {
    status,
    urlMasked: REDIS_URL.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'),
    lastError,
    logs: redisLogs,
  };
}
