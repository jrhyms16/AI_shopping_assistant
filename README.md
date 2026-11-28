# AI Shopping Assistant

A chat app where shoppers describe what they want in plain language ("gift under $200") and get answers based on a product catalogue. Replies stream in word by word.

It works without any AI key in demo mode. When you add a key on the server, the same app uses a real language model.

**Live demo:** add your Vercel link here
**Source:** add your GitHub link here

## Features

- Chat interface with streaming replies and suggested questions
- Retrieval step that picks matching products and reads budgets such as "under $200"
- Serverless function that calls the AI API, so the key never reaches the browser
- Demo mode when no backend or key is available
- Loading, error and interrupted-reply handling

## Tech

React 18, TypeScript, Vite, Vercel serverless function, Anthropic Messages API (streaming)

## How it works

1. `src/lib/retrieve.ts` scores catalogue products against the question and keeps the best five within budget.
2. `src/lib/chatClient.ts` sends the conversation and those products to `/api/chat` and reads the response as a stream.
3. `api/chat.js` adds the products to the system prompt, calls the AI API with streaming on, and forwards only the text pieces.
4. `src/App.tsx` appends each chunk to the last message as it arrives.

Giving the model only the retrieved products keeps answers based on real data and limits made-up items.

## Run locally

```bash
npm install
npm run dev
```

This runs in demo mode. To try the real model locally, install the Vercel CLI and run `vercel dev` with `ANTHROPIC_API_KEY` set in a `.env.local` file.

## Deploy on Vercel

1. Push to GitHub and import the repository in Vercel.
2. Add the environment variable `ANTHROPIC_API_KEY` in Project Settings.
3. Optional: add `ANTHROPIC_MODEL` to choose a model.
4. Deploy. Never commit your key to GitHub.

## Ideas to extend

- Use embeddings and a vector search instead of keyword scoring
- Add product images and an add-to-cart button in the chat
- Rate limit the endpoint and add basic abuse protection
- Add tests for `retrieve.ts` and `parseBudget`
