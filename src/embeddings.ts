import { Env, DocumentChunk } from "./types";

const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;

export function chunkText(text: string, docName: string): DocumentChunk[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: DocumentChunk[] = [];
  let current = "";
  let idx = 0;

  for (const sentence of sentences) {
    if ((current + " " + sentence).length > CHUNK_SIZE && current.length > 0) {
      chunks.push({
        id: `${docName}-chunk-${idx}`,
        text: current.trim(),
        documentName: docName,
        chunkIndex: idx,
      });
      // Keep overlap: take last portion of current chunk
      const words = current.split(" ");
      current = words.slice(-CHUNK_OVERLAP).join(" ") + " " + sentence;
      idx++;
    } else {
      current = current ? current + " " + sentence : sentence;
    }
  }

  if (current.trim()) {
    chunks.push({
      id: `${docName}-chunk-${idx}`,
      text: current.trim(),
      documentName: docName,
      chunkIndex: idx,
    });
  }

  return chunks;
}

export async function embedChunks(
  ai: Ai,
  chunks: DocumentChunk[]
): Promise<{ chunk: DocumentChunk; values: number[] }[]> {
  const texts = chunks.map((c) => c.text);

  // Batch embed — bge-base-en-v1.5 supports batch input
  const response = await ai.run("@cf/baai/bge-base-en-v1.5", {
    text: texts,
  });

  return chunks.map((chunk, i) => ({
    chunk,
    values: response.data[i],
  }));
}

export async function embedQuery(ai: Ai, query: string): Promise<number[]> {
  const response = await ai.run("@cf/baai/bge-base-en-v1.5", {
    text: [query],
  });
  return response.data[0];
}

export async function storeChunks(
  vectorize: VectorizeIndex,
  embeddedChunks: { chunk: DocumentChunk; values: number[] }[]
): Promise<number> {
  const vectors = embeddedChunks.map(({ chunk, values }) => ({
    id: chunk.id,
    values,
    metadata: {
      text: chunk.text,
      documentName: chunk.documentName,
      chunkIndex: chunk.chunkIndex,
    },
  }));

  // Vectorize supports batch upsert
  await vectorize.upsert(vectors);
  return vectors.length;
}

export function extractTextFromPDF(buffer: ArrayBuffer): string {
  // Basic PDF text extraction — extracts text between stream markers
  // For production, you'd use a proper PDF library
  const bytes = new Uint8Array(buffer);
  const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);

  // Extract text content between BT and ET markers, or plain text streams
  const textParts: string[] = [];
  const streamRegex = /stream\s*([\s\S]*?)\s*endstream/g;
  let match;

  while ((match = streamRegex.exec(text)) !== null) {
    const content = match[1]
      .replace(/\\n/g, "\n")
      .replace(/[^\x20-\x7E\n]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (content.length > 20) {
      textParts.push(content);
    }
  }

  // Fallback: extract any readable ASCII sequences
  if (textParts.length === 0) {
    const readable = text
      .replace(/[^\x20-\x7E\n]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (readable.length > 50) {
      textParts.push(readable);
    }
  }

  return textParts.join("\n\n");
}
