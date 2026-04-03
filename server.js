const http = require('http');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const PORT = 5000;
const ROOT = __dirname;

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

const INCLUDE_EXTENSIONS = new Set([
  '.html', '.css', '.js', '.json', '.png', '.jpg', '.jpeg',
  '.gif', '.svg', '.ico', '.mp3', '.wav', '.ogg', '.md'
]);

const EXCLUDE_ENTRIES = new Set([
  'node_modules', '.git', '.local', 'attached_assets',
  '.replit', 'replit.nix', '.upm', '.cache'
]);

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0];

  // ZIP download endpoint
  if (urlPath === '/download') {
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="lovely-journal.zip"'
    });

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.on('error', (err) => { console.error('Archive error:', err); });
    archive.pipe(res);

    function addDir(dir, zipDir) {
      const entries = fs.readdirSync(dir);
      for (const entry of entries) {
        if (EXCLUDE_ENTRIES.has(entry)) continue;
        const fullPath = path.join(dir, entry);
        const zipPath = path.join(zipDir, entry);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          addDir(fullPath, zipPath);
        } else {
          const ext = path.extname(entry).toLowerCase();
          if (INCLUDE_EXTENSIONS.has(ext)) {
            archive.file(fullPath, { name: zipPath });
          }
        }
      }
    }

    addDir(ROOT, 'lovely-journal');
    archive.finalize();
    return;
  }

  if (urlPath === '/') {
    urlPath = '/index.html';
  }

  const filePath = path.join(ROOT, urlPath);

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Lovely Journal server running at http://0.0.0.0:${PORT}`);
});
