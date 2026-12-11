import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { indexPdf, searchPdf } from './pdf-index.mjs';

const port = Number(process.env.LMS_PDF_MCP_PORT ?? 3001);
const index = await indexPdf(fileURLToPath(new URL('../LMSPrd.pdf', import.meta.url)));
if (!index.length) throw new Error('LMSPrd.pdf contains no searchable text.');

createServer(async (request, response) => {
  if (request.headers.host !== `127.0.0.1:${port}` || request.headers.origin) {
    response.writeHead(403).end();
    return;
  }
  if (request.url !== '/mcp') {
    response.writeHead(404).end();
    return;
  }
  if (request.method !== 'POST') {
    response.writeHead(405, { Allow: 'POST' }).end();
    return;
  }

  const server = new McpServer({ name: 'lms-pdf-search', version: '1.0.0' });
  server.registerTool('search_lms_pdf', {
    description: 'Search LMSPrd.pdf and return relevant passages with one-based page numbers.',
    inputSchema: { question: z.string().trim().min(1).max(500), previousQuestion: z.string().trim().max(500).optional() },
    outputSchema: { passages: z.array(z.object({ page: z.number().int().positive(), text: z.string() })) },
  }, ({ question, previousQuestion }) => {
    const result = { passages: searchPdf(index, question, previousQuestion) };
    return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
  });

  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  response.once('close', () => { void server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(request, response);
  } catch {
    if (!response.headersSent) response.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Indexed ${index.length} passages from LMSPrd.pdf. MCP is listening at http://127.0.0.1:${port}/mcp.`);
});
