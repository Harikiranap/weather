import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import KnowledgeVector from '../models/KnowledgeVector.js';
import { processDocument } from '../rag/documentProcessor.js';
import { getEmbedding } from '../rag/ragPipeline.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const workspaceDir = path.resolve(__dirname, '../..');
const kbDir = path.join(workspaceDir, 'knowledge-base');

const pdfPath = path.join(kbDir, 'Weather-Knowledge-Base.pdf');
const docxPath = path.join(kbDir, 'Weather-Knowledge-Base.docx');

async function seed() {
  await connectDB();
  
  console.log('[Knowledge Seeder] Starting vector database seed...');
  
  // Verify files exist
  if (!fs.existsSync(pdfPath) || !fs.existsSync(docxPath)) {
    console.error('[Knowledge Seeder Error] PDF/DOCX files missing. Run generateKnowledgeBase.js first.');
    process.exit(1);
  }

  try {
    // Drop old knowledge vectors
    const deletedCount = await KnowledgeVector.deleteMany({});
    console.log(`[Knowledge Seeder] Cleared ${deletedCount.deletedCount} existing knowledge vector records.`);

    // Process PDF
    console.log(`[Knowledge Seeder] Parsing PDF: ${pdfPath}`);
    const pdfChunks = await processDocument(pdfPath);
    console.log(`[Knowledge Seeder] PDF parsed into ${pdfChunks.length} chunks.`);

    // Process DOCX
    console.log(`[Knowledge Seeder] Parsing DOCX: ${docxPath}`);
    const docxChunks = await processDocument(docxPath);
    console.log(`[Knowledge Seeder] DOCX parsed into ${docxChunks.length} chunks.`);

    // Combine chunks
    const allChunks = [...pdfChunks, ...docxChunks];
    console.log(`[Knowledge Seeder] Total unique chunks to index: ${allChunks.length}`);

    // Embed and insert in batches
    let successCount = 0;
    for (let i = 0; i < allChunks.length; i++) {
      const chunk = allChunks[i];
      console.log(`[Knowledge Seeder] Embedding chunk ${i + 1}/${allChunks.length} (from ${chunk.fileName})`);
      
      try {
        const embedding = await getEmbedding(chunk.text);
        
        await KnowledgeVector.create({
          fileName: chunk.fileName,
          chunkIndex: chunk.chunkIndex,
          text: chunk.text,
          embedding,
          metadata: {
            category: chunk.fileName.includes('pdf') ? 'technical_pdf' : 'administrative_docx'
          }
        });
        
        successCount++;
        // Add a minor delay to prevent aggressive rate limiting
        await new Promise(resolve => setTimeout(resolve, 300));
      } catch (err) {
        console.error(`[Knowledge Seeder Error] Failed to embed chunk ${i + 1}:`, err.message);
      }
    }

    console.log(`[Knowledge Seeder] Successfully indexed ${successCount}/${allChunks.length} knowledge chunks.`);
    mongoose.connection.close();
    console.log('[Knowledge Seeder] Database connection closed.');
  } catch (error) {
    console.error('[Knowledge Seeder Error] Seed failed:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

seed();
