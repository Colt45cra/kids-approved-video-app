export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(500).json({ error: 'YOUTUBE_API_KEY is not configured on the server.' });

  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.status(400).json({ error: 'Type at least 2 characters to search.' });
  if (q.length > 80) return res.status(400).json({ error: 'Search is too long.' });

  try {
    const searchParams = new URLSearchParams({
      part: 'snippet',
      type: 'channel',
      maxResults: '8',
      q,
      key
    });

    const searchResponse = await fetch(`https://www.googleapis.com/youtube/v3/search?${searchParams}`);
    const searchData = await searchResponse.json();
    if (!searchResponse.ok) {
      const msg = searchData?.error?.message || 'YouTube search failed.';
      return res.status(searchResponse.status).json({ error: msg });
    }

    const ids = (searchData.items || []).map(item => item?.id?.channelId).filter(Boolean);
    if (!ids.length) return res.status(200).json({ items: [] });

    const channelParams = new URLSearchParams({
      part: 'snippet,contentDetails',
      id: ids.join(','),
      key
    });
    const channelResponse = await fetch(`https://www.googleapis.com/youtube/v3/channels?${channelParams}`);
    const channelData = await channelResponse.json();
    if (!channelResponse.ok) {
      const msg = channelData?.error?.message || 'Could not load channel details.';
      return res.status(channelResponse.status).json({ error: msg });
    }

    const byId = new Map((channelData.items || []).map(item => [item.id, item]));
    const items = ids.map(id => byId.get(id)).filter(Boolean).map(item => {
      const s = item.snippet || {};
      const t = s.thumbnails || {};
      return {
        id: item.id,
        title: s.title || 'YouTube Channel',
        handle: s.customUrl || '',
        description: s.description || '',
        thumbnail: t.high?.url || t.medium?.url || t.default?.url || '',
        uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || ''
      };
    }).filter(item => item.uploadsPlaylistId);

    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
    return res.status(200).json({ items });
  } catch {
    return res.status(500).json({ error: 'Could not reach YouTube right now.' });
  }
}
