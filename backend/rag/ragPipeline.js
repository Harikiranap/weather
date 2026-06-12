import { getEmbeddingWithFallback } from '../services/geminiService.js';
import KnowledgeVector from '../models/KnowledgeVector.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Calculates cosine similarity between two vectors
 * @param {Array<number>} vecA 
 * @param {Array<number>} vecB 
 * @returns {number}
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0.0 || normB === 0.0) return 0.0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Generates vector embedding for a given text
 * @param {string} text 
 * @returns {Promise<Array<number>>}
 */
export async function getEmbedding(text) {
  try {
    return await getEmbeddingWithFallback(text);
  } catch (error) {
    console.error('[Embedding Error] Failed to generate embedding:', error.message);
    throw error;
  }
}

/**
 * Retrieves the top K relevant chunks using vector similarity
 * @param {string} query 
 * @param {number} topK 
 * @returns {Promise<Array<{ text: string, score: number, fileName: string }>>}
 */
export async function retrieveRelevantContext(query, topK = 3) {
  try {
    console.log(`[RAG Retriever] Embedding query: "${query}"`);
    const queryVector = await getEmbedding(query);
    
    // Fetch all vectors from MongoDB
    const allDocs = await KnowledgeVector.find({}, { text: true, embedding: true, fileName: true, chunkIndex: true });
    
    if (allDocs.length === 0) {
      console.warn('[RAG Retriever Warning] No knowledge vectors found in database. Seed knowledge first.');
      return [];
    }

    console.log(`[RAG Retriever] Calculating similarity across ${allDocs.length} knowledge chunks`);
    const scoredDocs = allDocs.map(doc => {
      const score = cosineSimilarity(queryVector, doc.embedding);
      return {
        text: doc.text,
        score,
        fileName: doc.fileName,
        chunkIndex: doc.chunkIndex
      };
    });

    // Sort by descending score
    scoredDocs.sort((a, b) => b.score - a.score);
    
    const results = scoredDocs.slice(0, topK);
    console.log(`[RAG Retriever] Top match: "${results[0]?.text.substring(0, 60)}..." (Score: ${results[0]?.score.toFixed(4)})`);
    return results;
  } catch (error) {
    console.error('[RAG Retriever Error] Failed to retrieve context:', error.message);
    return [];
  }
}
