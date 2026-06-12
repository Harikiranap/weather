import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const rawKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '';
const apiKeys = rawKeys.split(',').map(k => k.trim()).filter(k => k.length > 0);

let currentKeyIndex = 0;

/**
 * Executes a Gemini API action with automatic fallback to the next key on failure.
 * @param {Function} action - A function that takes a generative model and returns a Promise.
 * @param {string} modelName - The Gemini model to use.
 * @returns {Promise<any>}
 */
export async function executeWithFallback(action, modelName = "gemini-flash-latest") {
  if (apiKeys.length === 0) {
    console.warn('[Gemini Service] No API keys configured in GEMINI_API_KEYS.');
    return null; // Equivalent to how it was handled before when key was missing
  }

  let attempts = 0;
  
  while (attempts < apiKeys.length) {
    try {
      const currentKey = apiKeys[currentKeyIndex];
      const genAI = new GoogleGenerativeAI(currentKey);
      const model = genAI.getGenerativeModel({ model: modelName, generationConfig: { responseMimeType: "application/json" } });
      
      return await action(model);
    } catch (error) {
      console.warn(`[Gemini Service] Error with key at index ${currentKeyIndex} (Attempt ${attempts + 1}/${apiKeys.length}):`, error.message);
      
      // Rotate to the next key
      currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
      attempts++;
    }
  }

  throw new Error(`[Gemini Service] All ${apiKeys.length} configured API keys failed or exhausted their quota.`);
}

/**
 * Retrieves an embedding using the fallback logic.
 * @param {string} text - The text to embed.
 * @returns {Promise<Array<number>>}
 */
export async function getEmbeddingWithFallback(text) {
  if (apiKeys.length === 0) {
    console.warn('[Embedding Warning] GEMINI_API_KEYS not set. Generating mock vector.');
    return Array.from({ length: 768 }, () => Math.random() - 0.5);
  }

  let attempts = 0;
  while (attempts < apiKeys.length) {
    try {
      const currentKey = apiKeys[currentKeyIndex];
      const genAI = new GoogleGenerativeAI(currentKey);
      const model = genAI.getGenerativeModel({ model: "gemini-embedding-2" });
      
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.warn(`[Gemini Service] Embedding error with key at index ${currentKeyIndex} (Attempt ${attempts + 1}/${apiKeys.length}):`, error.message);
      currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
      attempts++;
    }
  }

  throw new Error(`[Gemini Service] All ${apiKeys.length} API keys failed to generate embedding.`);
}
