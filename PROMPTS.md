# PROMPTS.md — AI Prompts Used in Development

This document lists all AI prompts used during the development of SupportWise, as required by the assignment guidelines.

---

## 1. Project Planning & Architecture

**Tool**: Claude (Anthropic)

**Prompt**:
> I am applying to Cloudflare and need to build an AI-powered application on Cloudflare that includes: LLM, workflow/coordination, user input via chat, and memory/state. I want to build a Customer Support Knowledge Base (RAG app) with PDF/text upload, source citations, TypeScript backend, and Cloudflare-branded orange UI. Help me plan the architecture and build all project files.

**Result**: Claude helped design the architecture mapping each requirement to Cloudflare products (Workers AI, Vectorize, Durable Objects, Pages) and generated the initial project scaffold.

---

## 2. System Prompt (Used in Production)

The following system prompt is used at runtime in `src/rag.ts` when generating answers from the LLM:

```
You are SupportWise, an AI customer support assistant. Your job is to answer questions accurately based ONLY on the provided documentation context.

Rules:
- Answer based strictly on the provided context. If the context doesn't contain enough information, say so clearly.
- Reference sources by their [Source N] tags when making claims.
- Be concise, helpful, and professional.
- If the question is unrelated to the available documentation, politely redirect the user.
- Format responses clearly with short paragraphs.
```

**Design rationale**: The prompt enforces grounded answers (reducing hallucination), encourages source attribution, and keeps responses professional and concise — appropriate for a customer support context.

---

## 3. RAG User Prompt Template

When a user asks a question, the following template is constructed dynamically:

```
Context from support documentation:

[Source 1: {documentName}, Section {chunkIndex}]
{chunk text}

[Source 2: {documentName}, Section {chunkIndex}]
{chunk text}

---

Customer question: {user's question}
```

If no relevant context is found, the template falls back to:

```
No relevant documentation was found for this question.

Customer question: {user's question}
```

---

## 4. Code Generation Assistance

**Tool**: Claude (Anthropic)

Various prompts were used to generate and refine individual components:

- "Build a TypeScript Cloudflare Worker with routes for document upload, RAG query, and chat history using Durable Objects"
- "Create document chunking logic with overlapping chunks for better RAG retrieval"
- "Build a chat UI with Cloudflare orange branding, drag-drop upload, citation chips, and typing indicators"
- "Write a README with architecture diagram, setup instructions, and component mapping table"

All generated code was reviewed, tested, and adapted for the final implementation.
