# Local-First AI (Transformers.js + Next.js)

This project runs open-source models on the server using `@built-in-ai/transformers-js` and Vercel AI SDK. No OpenAI/Anthropic keys needed.

## Quickstart
```bash
npm install
npm run dev
# open http://localhost:3000
```

## Features
- Chat (text + tools) and vision (SmolVLM 256M) with streaming (server-side).
- Structured output demo (`generateObject`).
- Embeddings (gte-small).
- Transcription (whisper-base).
- Model dropdown with domain presets.

## Models (all open-source)
- Text: Llama 3.2 1B (general + domain prompts), Qwen3 0.6B ONNX (tool-friendly).
- Vision: SmolVLM 256M (general + domain prompts).
- Embedding: Supabase gte-small.
- Transcription: Whisper base (Xenova).

## Notes
- Models run on the server via API routes (`/api/chat`, `/api/structured`, `/api/embed`, `/api/transcribe`). No browser GPU is required.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
