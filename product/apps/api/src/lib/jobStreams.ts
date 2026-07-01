import { ServerResponse } from 'http';

// Map from jobId -> list of SSE response streams
export const jobStreams = new Map<string, ServerResponse[]>();

export function emitEvent(jobId: string, event: object) {
  const clients = jobStreams.get(jobId) || [];
  const data = `data: ${JSON.stringify(event)}\n\n`;
  clients.forEach((client) => {
    try {
      client.write(data);
    } catch {
      // Client disconnected, ignore
    }
  });
}

export function closeStreams(jobId: string) {
  const clients = jobStreams.get(jobId) || [];
  clients.forEach((client) => {
    try {
      client.end();
    } catch {
      // ignore
    }
  });
  jobStreams.delete(jobId);
}
