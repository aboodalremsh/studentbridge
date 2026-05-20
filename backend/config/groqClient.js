/**
 * config/groqClient.js — Shared GROQ AI Client
 *
 * GROQ is a fast AI inference platform. It exposes an API that is
 * fully compatible with the OpenAI SDK, so we can use the official
 * 'openai' npm package and just point its baseURL at GROQ.
 *
 * Centralising the client here means:
 *   - All controllers import from one place
 *   - The model name is changed in ONE location if needed
 *   - The API key is loaded once and shared
 *
 * Exports:
 *   groq       — the OpenAI-compatible client pointed at GROQ's API
 *   GROQ_MODEL — the model string used in every AI chat.completions call
 */
require('dotenv').config();

const OpenAI = require('openai');

/* Warn at startup if the API key is missing — AI features will silently
   fail without it, so it is better to surface the problem early. */
if (!process.env.GROQ_API_KEY) {
  console.error('⚠️  [groqClient] GROQ_API_KEY is missing from .env — AI features will not work!');
}

/**
 * groq — OpenAI SDK instance configured for GROQ.
 *
 * apiKey   : loaded from .env → GROQ_API_KEY
 * baseURL  : overrides the default OpenAI endpoint with GROQ's URL
 *            so the same SDK methods (chat.completions.create) work
 *            against GROQ's Llama models instead of OpenAI's GPT models.
 */
const groq = new OpenAI({
  apiKey : process.env.GROQ_API_KEY || '',
  baseURL: 'https://api.groq.com/openai/v1',
});

/**
 * GROQ_MODEL — the Llama model to use for all completions.
 *
 * 'llama-3.1-8b-instant' is fast and free-tier friendly.
 * Change this string here to upgrade to a larger/different model
 * without touching any controller code.
 */
const GROQ_MODEL = 'llama-3.1-8b-instant';

module.exports = { groq, GROQ_MODEL };
