import http from 'node:http';

const TX_TRPC_PORT = parseInt(process.env.TX_TRPC_PORT || '3012', 10);
const host = process.env.TX_TRPC_HOST || '127.0.0.1';

const userId = Number(process.env.USER_ID || 1);
const total = Number(process.env.TOTAL || 45);
const chunkSize = Number(process.env.CHUNK || 10);

async function main() {
  const path = `/sse/getTransactions?userId=${userId}&total=${total}&chunkSize=${chunkSize}`;
  const req = http.request({
    host,
    port: TX_TRPC_PORT,
    path,
    method: 'GET',
    headers: { Accept: 'text/event-stream' },
  });

  req.on('response', (res) => {
    res.setEncoding('utf8');
    let buffer = '';

    res.on('data', (chunk) => {
      buffer += chunk;
      let idx;
      while ((idx = buffer.indexOf('\n\n')) !== -1) {
        const event = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        if (event.startsWith('data: ')) {
          const data = event.slice(6);
          try {
            const parsed = JSON.parse(data);
            console.log('chunk', parsed[0], '... size=', parsed.length);
          } catch {
            console.log('data', data);
          }
        }
      }
    });

    res.on('end', () => {
      console.log('done');
      process.exit(0);
    });
  });

  req.on('error', (err) => {
    console.error('SSE error', err);
    process.exit(1);
  });

  req.end();
}

void main();
