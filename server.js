import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Do not expose server/config files or repository helper scripts
const BLOCKED_EXTENSIONS = new Set(['.py', '.json', '.lock']);
const BLOCKED_FILES = new Set(['/server.js', '/build_css.js', '/build_luxury.js', '/refactor.js']);

app.use((req, res, next) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send('Bad Request');
  }

  const lower = reqPath.toLowerCase();
  const base = path.basename(lower);
  const ext = path.extname(lower);

  if (
    base.startsWith('.') ||
    BLOCKED_FILES.has(lower) ||
    (BLOCKED_EXTENSIONS.has(ext) && lower !== '/site.webmanifest')
  ) {
    return res.status(404).send('Not Found');
  }

  next();
});

app.use(express.static(path.join(__dirname, 'public'), {
  dotfiles: 'ignore'
}));

app.use(express.static(__dirname, {
  extensions: ['html'],
  dotfiles: 'ignore'
}));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Blue Shadows Barbers server listening at http://${HOST}:${PORT}`);
});
