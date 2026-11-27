// app/server.js
// Lightweight Node.js HTTP server simulating an AI Search & Streaming Inference backend
const http = require('http');
const fs = require('fs');
const path = require('path');
const mockData = require('./mockData');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// MIME types for static assets
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'text/plain';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not Found' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

function handleQueryStream(req, res, body) {
  const query = (body.query || '').trim().toLowerCase();
  const tokenDelay = typeof body.delayMs === 'number' ? body.delayMs : 35;

  // 1. Error simulation handlers
  if (query.includes('rate limit') || query.includes('error:429') || body.simulateError === '429') {
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'Retry-After': '5'
    });
    res.end(JSON.stringify({
      status: 429,
      error: 'Rate limit exceeded: 5 requests per minute allowed on trial tier. Please wait and retry.'
    }));
    return;
  }

  if (query.includes('error:500') || body.simulateError === '500') {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 500,
      error: 'Inference engine failed to allocate GPU memory. Please retry with a shorter prompt.'
    }));
    return;
  }

  // 2. Select appropriate response dataset
  let selected = mockData.defaultResponse;
  if (query.includes('quantum')) {
    selected = mockData.quantum;
  } else if (query.includes('python') || query.includes('code') || query.includes('script')) {
    selected = mockData.coding;
  } else if (query.includes('long essay') || query.includes('essay') || query.includes('stop')) {
    selected = mockData.longEssay;
  }

  // 3. Setup SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  let isAborted = false;
  req.on('close', () => {
    isAborted = true;
  });

  // 4. Stream events: start -> reasoning -> tokens -> citations -> done
  let step = 0;

  // Start event with metadata
  res.write(`event: start\ndata: ${JSON.stringify({ model: 'Nova-2.5-Flash', timestamp: Date.now() })}\n\n`);

  function streamReasoning(index) {
    if (isAborted) return;
    if (index < selected.reasoning.length) {
      res.write(`event: reasoning\ndata: ${JSON.stringify({ text: selected.reasoning[index] })}\n\n`);
      setTimeout(() => streamReasoning(index + 1), 60);
    } else {
      setTimeout(() => streamTokens(0), 100);
    }
  }

  function streamTokens(index) {
    if (isAborted) return;
    if (index < selected.tokens.length) {
      res.write(`event: token\ndata: ${JSON.stringify({ text: selected.tokens[index], index })}\n\n`);
      setTimeout(() => streamTokens(index + 1), tokenDelay);
    } else {
      // Citations event
      if (selected.citations && selected.citations.length > 0) {
        res.write(`event: citations\ndata: ${JSON.stringify({ citations: selected.citations })}\n\n`);
      }
      res.write(`event: done\ndata: ${JSON.stringify({ finished: true, totalTokens: selected.tokens.length })}\n\n`);
      res.end();
    }
  }

  streamReasoning(0);
}

const server = http.createServer((req, res) => {
  // CORS support for easy development
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // Health check endpoint
  if (url.pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', uptime: process.uptime() }));
    return;
  }

  // AI Query Endpoint
  if (url.pathname === '/api/query' && req.method === 'POST') {
    let bodyData = '';
    req.on('data', chunk => {
      bodyData += chunk;
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(bodyData || '{}');
        handleQueryStream(req, res, parsed);
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  // Static file server
  let reqPath = url.pathname === '/' ? '/index.html' : url.pathname;
  const safePath = path.normalize(path.join(PUBLIC_DIR, reqPath));

  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied');
    return;
  }

  serveStaticFile(res, safePath);
});

server.listen(PORT, () => {
  console.log(`🤖 NovaAI Mock Web App running at http://localhost:${PORT}`);
});

module.exports = server;
