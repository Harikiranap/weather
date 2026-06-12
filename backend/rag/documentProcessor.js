import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Loads text from a PDF file
 * @param {string} filePath 
 * @returns {Promise<string>}
 */
export async function loadPDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

/**
 * Loads text from a DOCX file
 * @param {string} filePath 
 * @returns {Promise<string>}
 */
export async function loadDOCX(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const result = await mammoth.extractRawText({ buffer: dataBuffer });
  return result.value;
}

/**
 * Splits text into overlapping chunks
 * @param {string} text 
 * @param {number} chunkSize 
 * @param {number} chunkOverlap 
 * @returns {Array<string>}
 */
export function chunkText(text, chunkSize = 800, chunkOverlap = 150) {
  if (!text) return [];
  
  // Clean text spacing
  const cleanedText = text.replace(/\s+/g, ' ').trim();
  const chunks = [];
  let startIndex = 0;

  while (startIndex < cleanedText.length) {
    let endIndex = startIndex + chunkSize;
    
    // Adjust window to avoid cutting a word if possible
    if (endIndex < cleanedText.length) {
      const lastSpace = cleanedText.lastIndexOf(' ', endIndex);
      if (lastSpace > startIndex + (chunkSize * 0.75)) {
        endIndex = lastSpace;
      }
    }
    
    chunks.push(cleanedText.substring(startIndex, endIndex).trim());
    startIndex = endIndex - chunkOverlap;
    
    // Prevent infinite loop if index isn't advancing
    if (chunkOverlap >= chunkSize || startIndex <= 0) {
      startIndex = endIndex;
    }
  }

  return chunks.filter(c => c.length > 50); // Filter out tiny trailing noise chunks
}

/**
 * Process a document file and return metadata chunks
 * @param {string} filePath 
 * @returns {Promise<Array<{ text: string, fileName: string, chunkIndex: number }>>}
 */
export async function processDocument(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let text = '';
  const fileName = path.basename(filePath);

  if (ext === '.pdf') {
    text = await loadPDF(filePath);
  } else if (ext === '.docx') {
    text = await loadDOCX(filePath);
  } else {
    throw new Error(`Unsupported file format: ${ext}`);
  }

  const chunks = chunkText(text);
  return chunks.map((chunk, index) => ({
    text: chunk,
    fileName,
    chunkIndex: index
  }));
}
