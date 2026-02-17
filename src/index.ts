import { Env, ChatMessage, UploadResult } from "./types";
import { FRONTEND_HTML } from "./html";
import { chunkText, embedChunks, storeChunks, extractTextFromPDF } from "./embeddings";
import { queryRAG } from "./rag";

// --- Durable Object: ChatSession ---
export class ChatSession implements DurableObject {
  private state: DurableObjectState;
  private env: Env;
  private messages: ChatMessage[] = [];

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request: Request): Promise<Response> {
    // Load stored messages
    this.messages = (await this.state.storage.get<ChatMessage[]>("messages")) ?? [];

    const url = new URL(request.url);

    if (url.pathname === "/history") {
      return Response.json({ messages: this.messages });
    }

    if (url.pathname === "/add" && request.method === "POST") {
      const msg = await request.json<ChatMessage>();
      this.messages.push(msg);
      // Keep last 50 messages to manage storage
      if (this.messages.length > 50) {
        this.messages = this.messages.slice(-50);
      }
      await this.state.storage.put("messages", this.messages);
      return Response.json({ success: true });
    }

    if (url.pathname === "/clear" && request.method === "POST") {
      this.messages = [];
      await this.state.storage.delete("messages");
      return Response.json({ success: true });
    }

    return new Response("Not found", { status: 404 });
  }
}

// --- Main Worker ---
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // --- API Routes ---

      // POST /api/upload — Upload and process a document
      if (url.pathname === "/api/upload" && request.method === "POST") {
        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
          return Response.json(
            { error: "No file provided" },
            { status: 400, headers: corsHeaders }
          );
        }

        let text: string;
        if (file.type === "application/pdf") {
          const buffer = await file.arrayBuffer();
          text = extractTextFromPDF(buffer);
        } else {
          text = await file.text();
        }

        if (!text || text.trim().length < 20) {
          return Response.json(
            { error: "Could not extract meaningful text from file. For PDFs, ensure they contain selectable text." },
            { status: 400, headers: corsHeaders }
          );
        }

        // Chunk the text
        const chunks = chunkText(text, file.name);

        // Embed all chunks
        const embedded = await embedChunks(env.AI, chunks);

        // Store in Vectorize
        const stored = await storeChunks(env.VECTORIZE, embedded);

        const result: UploadResult = {
          documentName: file.name,
          chunksCreated: stored,
          message: `Successfully processed "${file.name}" into ${stored} searchable chunks.`,
        };

        return Response.json(result, { headers: corsHeaders });
      }

      // POST /api/ask — Ask a question
      if (url.pathname === "/api/ask" && request.method === "POST") {
        const { question, sessionId } = await request.json<{
          question: string;
          sessionId?: string;
        }>();

        if (!question || question.trim().length === 0) {
          return Response.json(
            { error: "Question is required" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Query RAG pipeline
        const ragResponse = await queryRAG(env, question);

        // Store in session if sessionId provided
        if (sessionId) {
          const id = env.CHAT_SESSIONS.idFromName(sessionId);
          const session = env.CHAT_SESSIONS.get(id);

          // Store user message
          await session.fetch(new Request("http://internal/add", {
            method: "POST",
            body: JSON.stringify({
              role: "user",
              content: question,
              timestamp: Date.now(),
            }),
          }));

          // Store assistant response
          await session.fetch(new Request("http://internal/add", {
            method: "POST",
            body: JSON.stringify({
              role: "assistant",
              content: ragResponse.answer,
              citations: ragResponse.citations,
              timestamp: Date.now(),
            }),
          }));
        }

        return Response.json(ragResponse, { headers: corsHeaders });
      }

      // GET /api/history?sessionId=xxx — Get chat history
      if (url.pathname === "/api/history" && request.method === "GET") {
        const sessionId = url.searchParams.get("sessionId");
        if (!sessionId) {
          return Response.json(
            { error: "sessionId is required" },
            { status: 400, headers: corsHeaders }
          );
        }

        const id = env.CHAT_SESSIONS.idFromName(sessionId);
        const session = env.CHAT_SESSIONS.get(id);
        const res = await session.fetch(new Request("http://internal/history"));
        const data = await res.json();

        return Response.json(data, { headers: corsHeaders });
      }

      // POST /api/clear — Clear chat history
      if (url.pathname === "/api/clear" && request.method === "POST") {
        const { sessionId } = await request.json<{ sessionId: string }>();
        const id = env.CHAT_SESSIONS.idFromName(sessionId);
        const session = env.CHAT_SESSIONS.get(id);
        await session.fetch(new Request("http://internal/clear", { method: "POST" }));

        return Response.json({ success: true }, { headers: corsHeaders });
      }

      // Serve frontend for all other routes
      const html = FRONTEND_HTML;
      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders },
      });

    } catch (err: any) {
      console.error("Error:", err);
      return Response.json(
        { error: err.message ?? "Internal server error" },
        { status: 500, headers: corsHeaders }
      );
    }
  },
} satisfies ExportedHandler<Env>;
