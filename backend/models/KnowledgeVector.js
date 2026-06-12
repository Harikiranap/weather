import mongoose from 'mongoose';

const knowledgeVectorSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  chunkIndex: { type: Number, required: true },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true }, // Gemini embedding vector
  metadata: {
    section: { type: String, default: "" },
    category: { type: String, default: "" }
  },
  createdAt: { type: Date, default: Date.now }
});

// Create index for simple lookup or Atlas search fields
knowledgeVectorSchema.index({ fileName: 1, chunkIndex: 1 });

const KnowledgeVector = mongoose.model('KnowledgeVector', knowledgeVectorSchema, 'weather_knowledge_vectors');
export default KnowledgeVector;
