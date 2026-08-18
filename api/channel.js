function cleanInput(input = '') {
  return String(input).trim();
}

function identifyChannel(input) {
  const q = cleanInput(input);
  if (!q) return null;

  // Raw channel ID.
  if (/^UC[\w-]{20,}$/.test(q)) return { type: 'id', value: q };

  // Raw @handle.
  if (/^@[\w.-]+$/.test(q)) return { type: 'handle', value: q.slice(1) };

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(q) ? q : `https://${q}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '');
  if (!['youtube.com', 'm.youtube.com'].includes(host)) return null;

  const parts = url.pathname.split('/').filter(Boolean);
  if (!parts.length) return null;

  if (parts[0].startsWith('@')) return { type: 'handle', value: parts[0].slice(1) };
  if (parts[0] === 'channel' && parts[1]) return { type: 'id', value: parts[1] };
  if (parts[0] === 'user' && parts[1]) return { type: 'username', value: parts[1] };

  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(500).json({ error: 'YOUTUBE_API_KEY is not configured on the server.' });

  const target = identifyChannel(req.query.q);
  if (!target) {
    return res.status(400).json({ error: 'Paste a YouTube channel URL, @handle, or channel ID.' });
  }

  const params = new URLSearchParams({
    part: 'snippet,contentDetails',
    key
  });
  if (target.type === 'id') params.set('id', target.value);
  if (target.type === 'handle') params.set('forHandle', target.value);
  if (target.type === 'username') params.set('forUsername', target.value);

  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/channels?${params}`);
    const data = await response.json();
    if (!response.ok) {
      const msg = data?.error?.message || 'YouTube could not look up that channel.';
      return res.status(response.status).json({ error: msg });
    }

    const item = data.items?.[0];
    if (!item) return res.status(404).json({ error: 'Channel not found.' });

    const s = item.snippet || {};
    const thumbnails = s.thumbnails || {};
    const thumbnail = thumbnails.high?.url || thumbnails.medium?.url || thumbnails.default?.url || '';
    const uploadsPlaylistId = item.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) return res.status(422).json({ error: 'Could not find this channel’s upload list.' });

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      id: item.id,
      title: s.title || 'YouTube Channel',
      handle: s.customUrl || (target.type === 'handle' ? `@${target.value}` : ''),
      thumbnail,
      uploadsPlaylistId
    });
  } catch {
    return res.status(500).json({ error: 'Could not reach YouTube right now.' });
  }
}
