import { Document, TextChunk, IndexedDocument } from './types';
import crypto from 'crypto';

// In-memory document store for this demo
class DocumentStore {
  private documents: Map<string, Document> = new Map();
  private indexes: Map<string, IndexedDocument> = new Map();
  private chunks: Map<string, TextChunk> = new Map();

  // Add a document and index its content
  addDocument(name: string, content: string): Document {
    const id = crypto.randomUUID();
    const hash = this.hashContent(content);

    const document: Document = {
      id,
      name,
      content,
      hash,
      ingestedAt: new Date(),
    };

    this.documents.set(id, document);

    // Index the document by creating chunks
    this.indexDocument(id, content);

    return document;
  }

  // Split document into chunks for indexing
  private indexDocument(documentId: string, content: string): void {
    const chunkSize = 500; // characters per chunk
    const chunks: TextChunk[] = [];
    const words = content.split(' ');
    let currentChunk = '';
    let chunkIndex = 0;

    for (const word of words) {
      if ((currentChunk + word).length > chunkSize && currentChunk.length > 0) {
        const chunkId = `${documentId}-chunk-${chunkIndex}`;
        chunks.push({
          id: chunkId,
          documentId,
          content: currentChunk.trim(),
          chunkIndex,
        });
        this.chunks.set(chunkId, chunks[chunks.length - 1]);
        currentChunk = '';
        chunkIndex++;
      }
      currentChunk += word + ' ';
    }

    if (currentChunk.trim().length > 0) {
      const chunkId = `${documentId}-chunk-${chunkIndex}`;
      chunks.push({
        id: chunkId,
        documentId,
        content: currentChunk.trim(),
        chunkIndex,
      });
      this.chunks.set(chunkId, chunks[chunks.length - 1]);
    }

    this.indexes.set(documentId, { documentId, chunks });
  }

  // Search chunks for relevant content
  searchChunks(query: string, topK: number = 5): TextChunk[] {
    const queryTokens = query.toLowerCase().split(/\s+/);
    const scoredChunks: Array<[TextChunk, number]> = [];

    for (const chunk of this.chunks.values()) {
      const chunkText = chunk.content.toLowerCase();
      let score = 0;

      // BM25-like scoring
      for (const token of queryTokens) {
        if (chunkText.includes(token)) {
          score += chunkText.split(token).length - 1;
        }
      }

      if (score > 0) {
        scoredChunks.push([chunk, score]);
      }
    }

    // Sort by score and return top K
    return scoredChunks
      .sort((a, b) => b[1] - a[1])
      .slice(0, topK)
      .map(([chunk]) => chunk);
  }

  // Get document by ID
  getDocument(documentId: string): Document | undefined {
    return this.documents.get(documentId);
  }

  // Get all documents
  getAllDocuments(): Document[] {
    return Array.from(this.documents.values());
  }

  // Get document count
  getDocumentCount(): number {
    return this.documents.size;
  }

  // Check if document exists
  hasDocument(documentId: string): boolean {
    return this.documents.has(documentId);
  }

  // Get index for a document
  getIndex(documentId: string): IndexedDocument | undefined {
    return this.indexes.get(documentId);
  }

  // Get all chunks
  getAllChunks(): TextChunk[] {
    return Array.from(this.chunks.values());
  }

  // Hash content for deduplication
  private hashContent(content: string): string {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  // Clear all data
  clear(): void {
    this.documents.clear();
    this.indexes.clear();
    this.chunks.clear();
  }

  // Get store statistics
  getStats() {
    return {
      documentCount: this.documents.size,
      chunkCount: this.chunks.size,
      indexedDocuments: this.indexes.size,
    };
  }
}

// Singleton instance
export const documentStore = new DocumentStore();
