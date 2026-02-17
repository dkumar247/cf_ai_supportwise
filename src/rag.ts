import { Env, Citation, RAGResponse } from "./types";
import { embedQuery } from "./embeddings";

const TOP_K = 5;
const SCORE_THRESHOLD = 0.3;

export async function queryRAG(
  env: Env,
  question: string
): Promise<RAGResponse> {
  // 1. Embed the user's question
  const queryVector = await embedQuery(env.AI, question);

  // 2. Search Vectorize for similar chunks
  const results = await env.VECTORIZE.query(queryVector, {
    topK: TOP_K,
    returnMetadata: "all",
  });

  // 3. Filter by score threshold and build citations
  const citations: Citation[] = results.matches
    .filter((m) => (m.score ?? 0) >= SCORE_THRESHOLD)
    .map((m) => ({
      documentName: (m.metadata?.documentName as string) ?? "Unknown",
      chunkIndex: (m.metadata?.chunkIndex as number) ?? 0,
      text: (m.metadata?.text as string) ?? "",
      score: m.score ?? 0,
    }));

  // 4. Build context from retrieved chunks
  const context = citations
    .map(
      (c, i) =>
        `[Source ${i + 1}: ${c.documentName}, Section ${c.chunkIndex + 1}]\n${c.text}`
    )
    .join("\n\n");

  // 5. Generate answer with Llama 3.3
  const systemPrompt = `You are SupportWise, an AI customer support assistant. Your job is to answer questions accurately based ONLY on the provided documentation context.

Rules:
- Answer based strictly on the provided context. If the context doesn't contain enough information, say so clearly.
- Reference sources by their [Source N] tags when making claims.
- Be concise, helpful, and professional.
- If the question is unrelated to the available documentation, politely redirect the user.
- Format responses clearly with short paragraphs.`;

  const userPrompt = context
    ? `Context from support documentation:\n\n${context}\n\n---\n\nCustomer question: ${question}`
    : `No relevant documentation was found for this question.\n\nCustomer question: ${question}`;

  const response = await env.AI.run(
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    {
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 1024,
      temperature: 0.3,
    }
  );

  return {
    answer:
      response.response ??
      "I'm sorry, I couldn't generate an answer. Please try rephrasing your question.",
    citations,
  };
}
