const http = require('node:http');
const { createReadStream } = require('node:fs');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const os = require('node:os');

const base = path.join(os.tmpdir(), 'inkfig-video-review-media');
const origin = 'http://127.0.0.1:4180';
const videoLimit = 6 * 1024 * 1024;
const posterLimit = 512 * 1024;
const bodyLimit = 9 * 1024 * 1024;

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

function decode(value, limit) {
  if (typeof value !== 'string' || value.length > Math.ceil(limit / 3) * 4) return null;
  const data = Buffer.from(value, 'base64');
  return data.length && data.length <= limit && data.toString('base64') === value ? data : null;
}

function mediaType(data) {
  if (data.subarray(4, 8).toString() === 'ftyp') return 'video/mp4';
  if (data.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'video/webm';
  return null;
}

async function compress(req, res) {
  if (req.headers.origin !== 'http://127.0.0.1:4180') {
    return json(res, 403, { error: 'Open the localhost upload form first.' });
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 100 * 1024 * 1024) return json(res, 413, { error: 'The source exceeds 100 MiB.' });
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if (!mediaType(bytes)) return json(res, 400, { error: 'Choose an MP4 or WebM video.' });
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'inkfig-review-'));
  try {
    const input = path.join(dir, 'source');
    const output = path.join(dir, 'compressed.mp4');
    await fs.writeFile(input, bytes);
    await promisify(execFile)(process.env.INKFIG_REVIEW_FFMPEG || 'ffmpeg', [
      '-nostdin', '-v', 'error', '-protocol_whitelist', 'file', '-i', input,
      '-map', '0:v:0', '-map', '0:a:0?', '-t', '20',
      '-vf', "scale=w='min(iw,if(gte(iw,ih),1280,720))':h='min(ih,if(gte(iw,ih),720,1280))':force_original_aspect_ratio=decrease:force_divisible_by=2",
      '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30',
      '-b:v', '1500k', '-maxrate', '1700k', '-bufsize', '1200k',
      '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', output
    ], { timeout: 90_000, windowsHide: true });
    const result = await fs.readFile(output);
    if (result.length > videoLimit) return json(res, 422, { error: 'The compressed file still exceeds 6 MiB.' });
    res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': result.length });
    return res.end(result);
  } catch {
    return json(res, 422, { error: 'Local compression failed. The video or audio track may be damaged or unsupported.' });
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

async function publish(req, res) {
  if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') {
    return json(res, 403, { error: 'Open the localhost preview to upload.' });
  }
  let length = 0;
  const chunks = [];
  for await (const chunk of req) {
    length += chunk.length;
    if (length > bodyLimit) return json(res, 413, { error: 'Upload exceeds the local size limit.' });
    chunks.push(chunk);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch {
    return json(res, 400, { error: 'Invalid upload.' });
  }
  const video = decode(body?.video, videoLimit);
  const poster = decode(body?.poster, posterLimit);
  const mime = video && mediaType(video);
  const posterMime = poster?.subarray(0, 4).toString() === 'RIFF' && poster.subarray(8, 12).toString() === 'WEBP'
    ? 'image/webp' : poster?.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'image/jpeg' : null;
  if (!mime || !posterMime || typeof body.name !== 'string' ||
      !Number.isFinite(body.duration) || body.duration <= 0 || body.duration > 20) {
    return json(res, 400, { error: 'Use an MP4 or WebM clip of up to 20 seconds and 6 MiB, with a thumbnail.' });
  }
  const id = randomUUID();
  const dir = path.join(base, id);
  const entry = { id, name: body.name.trim().slice(0, 160) || 'Untitled video', mime, posterMime, title: String(body.title || body.name).trim().slice(0,160), description: String(body.description || '').slice(0,2000), links: Array.isArray(body.links) ? body.links.slice(0,10) : [], typeId: String(body.typeId || 'video'), createdAt: new Date().toISOString() };
  await fs.mkdir(dir);
  await fs.writeFile(path.join(dir, 'video'), video);
  await fs.writeFile(path.join(dir, 'poster'), poster);
  await fs.writeFile(path.join(dir, 'entry.json'), JSON.stringify(entry));
  json(res, 201, entry);
}

async function serveMedia(req, res, id, kind) {
  const dir = path.join(base, id);
  const entry = JSON.parse(await fs.readFile(path.join(dir, 'entry.json'), 'utf8'));
  const file = path.join(dir, kind);
  const { size } = await fs.stat(file);
  const headers = { 'Content-Type': kind === 'video' ? entry.mime : entry.posterMime,
    'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  let start = 0, end = size - 1;
  if (req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (match?.[1]) {
      start = Number(match[1]);
      end = match[2] ? Math.min(Number(match[2]), end) : end;
    } else if (match?.[2]) {
      start = Math.max(0, size - Number(match[2]));
    } else {
      start = size;
    }
    if (start > end) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + size });
      return res.end();
    }
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  }
  headers['Content-Length'] = end - start + 1;
  res.writeHead(req.headers.range ? 206 : 200, headers);
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file, { start, end });
  res.on('close', () => stream.destroy());
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

async function route(req, res) {
  const url = new URL(req.url, origin);
  if (req.method === 'POST' && url.pathname === '/api/videos/compress') return compress(req, res);
  if (req.method === 'POST' && url.pathname === '/api/videos') return publish(req, res);
  if (req.method === 'GET' && url.pathname === '/api/videos') {
    const ids = await fs.readdir(base);
    const entries = await Promise.all(ids.map(async id => {
      if (!/^[a-f\d-]{36}$/.test(id)) return null;
      try { return JSON.parse(await fs.readFile(path.join(base, id, 'entry.json'), 'utf8')); }
      catch { return null; }
    }));
    return json(res, 200, entries.filter(Boolean));
  }
  if (req.method === 'GET' && url.pathname.startsWith('/api/v1/')) {
    const typeNames = { video: ['Video','فيديو'], 'digital-art': ['Digital Art','فن رقمي'], animation: ['Animation','رسوم متحركة'] };
    const files = await fs.readdir(base);
    const media = (await Promise.all(files.map(async id => {
      if (!/^[a-f\d-]{36}$/.test(id)) return null;
      try { return JSON.parse(await fs.readFile(path.join(base,id,'entry.json'),'utf8')); } catch { return null; }
    }))).filter(Boolean);
    const types = Object.entries(typeNames).map(([code,[name_en,name_ar]])=>({type_id:code,code,name_en,name_ar}));
    const works = media.map(entry=>{
      const type = types.find(item=>item.code===entry.typeId) || types[0];
      return { work_id:entry.id, owner_user_id:'local-reviewer', artist_name:'Local Reviewer', type_id:type.code,
        type_name_en:type.name_en,type_name_ar:type.name_ar,title:entry.title||entry.name,description:entry.description||'',links:entry.links||[],
        image_url:'/media/'+entry.id+'/poster',video_url:'/media/'+entry.id+'/video',mime_type:entry.mime,
        like_count:0,liked_by_me:false,saved_by_me:false,created_at:entry.createdAt||'2026-11-30T00:00:00Z' };
    }).sort((a,b)=>b.created_at.localeCompare(a.created_at));
    const matches = works.filter(work=>(!url.searchParams.get('type_code')||url.searchParams.get('type_code')===work.type_id)
      && (!url.searchParams.get('query')||(work.title+' '+work.description).toLowerCase().includes(url.searchParams.get('query').toLowerCase())));
    const endpoint=url.pathname.slice(7);
    if(endpoint==='/works/types') return json(res,200,types);
    if(endpoint==='/feed') return json(res,200,{items:matches,nextCursor:null,hasNextPage:false});
    if(endpoint==='/works/saves'||endpoint==='/works/likes') return json(res,200,{items:[],next_cursor:null});
    if(['/works','/works/search','/works/me'].includes(endpoint)||endpoint.startsWith('/works/users/')) return json(res,200,{items:matches,next_cursor:null});
    if(endpoint.endsWith('/related')) return json(res,200,{items:[],next_cursor:null});
    const work=works.find(item=>endpoint==='/works/'+item.work_id);
    if(work) return json(res,200,work);
    if(endpoint==='/search-history') return json(res,200,{items:[]});
    return json(res,404,{detail:'Unavailable in the localhost fixture API.'});
  }
  const media = /^\/media\/([a-f\d-]{36})\/(video|poster)$/.exec(url.pathname);
  if (media && ['GET', 'HEAD'].includes(req.method)) return serveMedia(req, res, media[1], media[2]);
  json(res, 404, { error: 'Not found.' });
}

fs.mkdir(base, { recursive: true }).then(() => {
  http.createServer((req, res) => {
    route(req, res).catch(error => {
      if (res.headersSent) return res.destroy();
      json(res, error.code === 'ENOENT' ? 404 : 500, { error: 'Could not complete the local request.' });
    });
  }).listen(4182, '127.0.0.1');
});
