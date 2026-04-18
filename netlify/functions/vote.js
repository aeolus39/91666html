import { getStore } from '@netlify/blobs';

const store = getStore({ name: 'vote-counter', consistency: 'strong' });
const KEY = 'totals';
const VALID_IDS = ['photo1', 'photo2', 'photo3'];
const EMPTY_COUNTS = {
  total: 0,
  photo1: 0,
  photo2: 0,
  photo3: 0,
};

function normalizeCounts(data) {
  return {
    total: Number(data?.total) || 0,
    photo1: Number(data?.photo1) || 0,
    photo2: Number(data?.photo2) || 0,
    photo3: Number(data?.photo3) || 0,
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readCounts() {
  const entry = await store.getWithMetadata(KEY, {
    consistency: 'strong',
    type: 'json',
  });

  if (entry === null) {
    return { counts: { ...EMPTY_COUNTS }, etag: null };
  }

  return {
    counts: normalizeCounts(entry.data),
    etag: entry.etag,
  };
}

async function incrementVote(targetId) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const current = await readCounts();
    const next = {
      ...current.counts,
      total: current.counts.total + 1,
      [targetId]: current.counts[targetId] + 1,
    };

    let result;
    if (current.etag === null) {
      result = await store.setJSON(KEY, next, { onlyIfNew: true });
    } else {
      result = await store.setJSON(KEY, next, { onlyIfMatch: current.etag });
    }

    if (result.modified) {
      return next;
    }
  }

  throw new Error('Vote update conflict. Please retry.');
}

export default async function handler(request) {
  if (request.method === 'GET') {
    const { counts } = await readCounts();
    return json(counts);
  }

  if (request.method === 'POST') {
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: '请求体必须是 JSON。' }, 400);
    }

    const targetId = body?.id;
    if (!VALID_IDS.includes(targetId)) {
      return json({ error: '无效的投票对象。' }, 400);
    }

    try {
      const counts = await incrementVote(targetId);
      return json(counts);
    } catch (error) {
      return json({ error: error.message || '投票失败，请稍后重试。' }, 409);
    }
  }

  return json({ error: 'Method Not Allowed' }, 405);
}

export const config = {
  path: '/api/vote',
};
