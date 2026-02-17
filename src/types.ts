export interface Env {
  AI: Ai;
  VECTORIZE: VectorizeIndex;
  CHAT_SESSIONS: DurableObjectNamespace;
}

export interface DocumentChunk {
  id: string;
  text: string;
  documentName: string;
  chunkIndex: number;
}

export interface Citation {
  documentName: string;
  chunkIndex: number;
  text: string;
  score: number;
}

export interface RAGResponse {
  answer: string;
  citations: Citation[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  timestamp: number;
}

export interface UploadResult {
  documentName: string;
  chunksCreated: number;
  message: string;
}
