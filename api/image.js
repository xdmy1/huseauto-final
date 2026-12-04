// Cover photos under our own address: /poza/<id>.jpg (1024 px) and /poza/mic/<id>.jpg (200 px),
// see the rewrites in vercel.json. Visitors never see where the photo comes from.
module.exports = async (req, res) => {
  const { id, mic } = req.query;
  if (!/^[0-9a-f]{32}$/.test(id || '')) { res.status(404).end(); return; }
  const size = mic ? '200_200_1' : '1024_1024_1';
  try {
    const r = await fetch(`https://avtopilot-base.ru/upload/resize_cache/uf/${id.slice(0, 3)}/${size}/${id}.jpg`, {
      signal: AbortSignal.timeout(9000),
    });
    if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) throw new Error(`Photo responded ${r.status}`);
    const photo = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', r.headers.get('content-type'));
    // the id is the photo's hash, so it never changes
    res.setHeader('Cache-Control', 'public, max-age=2592000, s-maxage=31536000, immutable');
    res.status(200).send(photo);
  } catch (error) {
    console.error('image error:', error);
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).end();
  }
};
