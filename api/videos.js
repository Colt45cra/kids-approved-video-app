export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(500).json({ error: 'YOUTUBE_API_KEY is not configured on the server.' });

  const playlistId = String(req.query.playlistId || '').trim();
  const maxResults = Math.min(Math.max(Number(req.query.maxResults) || 18, 1), 30);
  if (!/^UU[\w-]+$/.test(playlistId)) return res.status(400).json({ error: 'Invalid uploads playlist.' });

  const params = new URLSearchParams({
    part: 'snippet',
    playlistId,
    maxResults: String(maxResults),
    key
  });

  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`);
    const data = await response.json();
    if (!response.ok) {
      const msg = data?.error?.message || 'YouTube could not load these videos.';
      return res.status(response.status).json({ error: msg });
    }

    const items = (data.items || []).map(item => {
      const s = item.snippet || {};
      const r = s.resourceId || {};
      const t = s.thumbnails || {};
      return {
        videoId: r.videoId,
        title: s.title || 'Video',
        publishedAt: s.publishedAt || '',
        thumbnail: t.maxres?.url || t.standard?.url || t.high?.url || t.medium?.url || t.default?.url || ''
      };
    }).filter(v => v.videoId && !/^(Private video|Deleted video)$/i.test(v.title));

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=1800');
    return res.status(200).json({ items });
  } catch {
    return res.status(500).json({ error: 'Could not reach YouTube right now.' });
  }
}
