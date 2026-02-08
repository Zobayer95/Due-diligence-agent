# Due Diligence Questionnaire Agent - Architecture Design

## 1. System Overview

The Due Diligence Questionnaire Agent is a document-driven AI system that:
- Ingests and indexes multiple PDF/text documents
- Parses a questionnaire into structured questions
- Generates AI-powered answers with citations to source documents
- Manages project state transitions (EMPTY → ALL_DOCS → OUTDATED)

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│  ┌──────────────────┬──────────────────┬───────────────────┐
│  │ Document Upload  │ Questionnaire    │ Answer Display    │
│  │                  │ Display          │ & Citations       │
│  └──────────────────┴──────────────────┴───────────────────┘
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                  API Layer (Next.js)                        │
│  ┌──────────────┬──────────────┬────────────┬──────────────┐
│  │ /upload      │ /generate    │ /project   │ /validate    │
│  │              │ -answers     │            │              │
│  └──────────────┴──────────────┴────────────┴──────────────┘
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              Core System (In-Memory)                         │
│  ┌──────────────┬──────────────┬────────────┬──────────────┐
│  │ Document     │ Questionnaire│ AI Service │ Project      │
│  │ Store        │ Parser       │            │ Manager      │
│  └──────────────┴──────────────┴────────────┴──────────────┘
└──────────────────────────────────────────────────────────────┘
```

## 2. Component Boundaries

### 2.1 Frontend Layer (`/components`)

**DocumentUpload** (`document-upload.tsx`)
- File selection and upload UI
- Drag-and-drop support
- Real-time upload progress and error handling
- Success confirmation with document metadata

**QuestionnaireDisplay** (`questionnaire-display.tsx`)
- Renders questions in a scrollable list
- Groups questions by section/category
- Question selection and highlighting
- Displays question metadata (number, section)

**AnswerDisplay** (`answer-display.tsx`)
- Shows AI-generated answer text
- Displays citations with relevance scores
- Shows confidence metric
- Includes generation timestamp
- Citation preview with document source

**ProjectStatus** (`project-status.tsx`)
- Current project state visualization
- Document/question/answer count statistics
- State history timeline
- Project reset functionality
- Last update timestamps

### 2.2 Backend API Layer (`/app/api`)

**POST /api/upload**
- Accepts multipart/form-data with PDF/text files
- Returns: `{ uploadedCount, documents, questionnaire, project }`
- Validates file types
- Extracts text from documents
- Auto-detects questionnaire

**POST /api/generate-answers**
- Generates AI answers for all questions
- Returns: `{ answerCount, answers, metadata, state }`
- Uses document index for citation retrieval
- Computes confidence scores

**GET /api/generate-answers**
- Fetches existing answers
- Returns: `{ answerCount, answers, metadata }`

**GET /api/project**
- Returns full project state
- Includes documents, questionnaire, answers
- Returns: `{ project, metadata, storeStats, stateHistory }`

**POST /api/project**
- Action-based mutations
- Supports: `{ action: "reset" }`

### 2.3 Core System Layer (`/lib`)

#### DocumentStore (`document-store.ts`)
**Purpose**: In-memory vector/text index for documents

**Key Methods**:
```typescript
addDocument(name: string, content: string) → Document
searchChunks(query: string, topK: number) → TextChunk[]
getDocument(documentId: string) → Document | undefined
getAllDocuments() → Document[]
getStats() → { documentCount, chunkCount, indexedDocuments }
```

**Data Flow**:
1. Document content split into 500-char chunks
2. Chunks indexed with BM25-style scoring
3. Search retrieves top K relevant chunks for a query

#### QuestionnaireParser (`questionnaire-parser.ts`)
**Purpose**: Extract structured questions from questionnaire documents

**Key Methods**:
```typescript
parseQuestionnaire(content: string) → QuestionnaireParsed
isValidQuestionnaire(content: string) → boolean
extractSection(content: string, sectionTitle: string) → string
```

**Parsing Strategy**:
- Regex-based pattern matching for section headers and questions
- Fallback to default question set if parsing fails
- Preserves section relationships and question numbering

#### AIService (`ai-service.ts`)
**Purpose**: Generate answers and citations for questions

**Key Methods**:
```typescript
generateAnswer(questionId, questionText, relevantChunks) → Answer
scoreChunksForQuestion(chunks, questionText) → TextChunk[]
validateAnswer(answer) → { isValid, score, issues }
generateAnswersBatch(questions, chunks) → Record<string, Answer>
```

**Answer Generation Pipeline**:
1. Search index for relevant chunks using question text
2. Score chunks for relevance to question
3. Template-based answer synthesis (simulates Claude)
4. Extract citations from source chunks
5. Compute confidence score based on chunk quality/quantity
6. Validate answer quality

#### ProjectManager (`project-manager.ts`)
**Purpose**: Manage project state and state transitions

**Key Methods**:
```typescript
getProject() → Project
addDocuments(documents: Document[]) → void
setQuestionnaire(questionnaire: QuestionnaireParsed) → void
addAnswer(answer: Answer) → void
transitionState(newState, reason) → void
getMetadata() → SystemMetadata
getStateChangeHistory() → StateChangeEntry[]
```

**State Transitions**:
- `EMPTY` → `ALL_DOCS` when documents added
- `ALL_DOCS` → `OUTDATED` when new docs added after answers generated
- Tracks state change history with timestamps and reasons

#### Types (`types.ts`)
**Core Data Structures**:
- `Document`: Raw document metadata and content
- `TextChunk`: Indexed text segments for search
- `Question`: Parsed questionnaire question
- `Answer`: AI-generated answer with citations
- `Citation`: Reference to source document chunk
- `Project`: Complete project state container
- `ProjectState`: Enum (EMPTY, ALL_DOCS, OUTDATED)

## 3. Data Flow

### 3.1 Document Ingestion Flow

```
User uploads PDF/TXT files
        ↓
POST /api/upload (FormData)
        ↓
DocumentStore.addDocument() for each file
        ↓
Text chunking (500 char chunks)
        ↓
BM25 indexing of chunks
        ↓
ProjectManager.addDocuments()
        ↓
State: EMPTY → ALL_DOCS
        ↓
Return: { uploadedCount, questionnaire parsed?, project summary }
```

### 3.2 Questionnaire Parsing Flow

```
Document content detected as questionnaire
        ↓
QuestionnaireParser.parseQuestionnaire()
        ↓
Regex pattern matching:
  - Section headers: "^\d+\.\s+([A-Z][^?]+)$"
  - Questions: "^\d+\.\s+(.+[?]?)$"
        ↓
Fallback to default questions if < 5 found
        ↓
ProjectManager.setQuestionnaire()
        ↓
Store: { questions[], totalQuestions, questionMapping }
```

### 3.3 Answer Generation Flow

```
POST /api/generate-answers
        ↓
For each question:
  ├─ DocumentStore.searchChunks(question_text)
  ├─ AIService.scoreChunksForQuestion()
  ├─ AIService.generateAnswer()
  │   ├─ Template-based synthesis
  │   ├─ Extract top K citations
  │   └─ Compute confidence score
  └─ Validate answer quality
        ↓
ProjectManager.setAnswers()
        ↓
State remains: ALL_DOCS (or → OUTDATED if new docs)
        ↓
Return: { answerCount, answers[], validation details }
```

### 3.4 State Transition Flow

```
Project State Machine:

EMPTY
  ↓ (addDocuments)
  └─→ ALL_DOCS
      ├─ (addDocuments + answers exist)
      │  └─→ OUTDATED
      └─ (addDocuments, no answers yet)
         └─→ ALL_DOCS
```

## 4. Storage Choices & Rationale

### In-Memory Storage (Current Demo)

**DocumentStore**:
- Map<documentId, Document> for raw documents
- Map<string, TextChunk> for indexed chunks
- Map<documentId, IndexedDocument> for document indexes

**Rationale**:
- Fast indexing and retrieval (O(1) lookup)
- Suitable for demo/skeleton implementation
- Easy debugging and state inspection
- No external dependencies required

**Limitations**:
- Data lost on server restart
- Not suitable for production
- No persistence across sessions

### Production Considerations

For production deployment, swap in:
- **Supabase** with pgvector for semantic search
- **Pinecone** for vector indexing
- **Elasticsearch** for full-text search
- **PostgreSQL** with partitioning for large document sets

## 5. API Contracts

### Upload Endpoint

**Request**:
```
POST /api/upload
Content-Type: multipart/form-data
files[]: File[] (PDF or TXT)
```

**Response** (200 OK):
```json
{
  "success": true,
  "uploadedCount": 3,
  "documents": [
    { "id": "uuid", "name": "fund_docs.pdf", "size": 12540 },
    ...
  ],
  "questionnaire": { "parsed": true, "questionCount": 42 },
  "project": {
    "state": "ALL_DOCS",
    "documentCount": 3,
    "documents": [ { "id", "name" } ]
  }
}
```

### Generate Answers Endpoint

**Request**:
```
POST /api/generate-answers
```

**Response** (200 OK):
```json
{
  "success": true,
  "answerCount": 42,
  "answers": {
    "question-id": {
      "questionId": "question-id",
      "answerText": "...",
      "citations": [
        {
          "documentId": "doc-id",
          "documentName": "fund_docs.pdf",
          "chunkId": "chunk-id",
          "excerpt": "...",
          "relevanceScore": 0.89
        }
      ],
      "confidenceScore": 82,
      "generatedAt": "2024-01-15T10:30:00Z"
    }
  },
  "metadata": {
    "projectId": "project-id",
    "state": "ALL_DOCS",
    "documentCount": 3,
    "questionCount": 42,
    "answerCount": 42,
    "lastStateChange": "2024-01-15T10:25:00Z",
    "lastStateChangeReason": "Documents ingested"
  }
}
```

### Project Status Endpoint

**GET /api/project** (200 OK):
```json
{
  "project": { /* full project state */ },
  "metadata": { /* system metadata */ },
  "stateHistory": [ /* state changes */ ],
  "storeStats": { "documentCount": 3, "chunkCount": 156, "indexedDocuments": 3 }
}
```

**POST /api/project** (action: "reset"):
```json
{ "success": true, "message": "Project reset" }
```

## 6. Key Design Decisions

### 1. **Stateless API with In-Memory State**
- ✅ Faster iteration and debugging
- ✅ No database dependency for demo
- ❌ Not suitable for multi-instance deployment
- ❌ Data loss on restart

### 2. **Template-Based Answer Generation (vs Real LLM)**
- ✅ Deterministic and auditable
- ✅ No API key required for demo
- ✅ Fast response times
- ❌ Lower answer quality than real AI
- **Production**: Swap with Anthropic API call

### 3. **Document Chunking (500 chars)**
- ✅ Captures semantic units
- ✅ Manageable chunk size
- ❌ May split mid-sentence
- **Alternative**: Sentence-level or sliding window

### 4. **BM25 Scoring for Retrieval**
- ✅ Simple and effective
- ✅ Works without embeddings
- ❌ No semantic understanding
- **Enhancement**: Add semantic embeddings (pgvector, Pinecone)

### 5. **State Transitions Tracked in Memory**
- ✅ Easy to inspect and debug
- ✅ Clear audit trail
- ❌ Lost on restart
- **Production**: Persist to database

## 7. Edge Cases & Error Handling

### Document Upload
- **Empty file**: Silently skipped
- **Invalid format**: Logged, not processed
- **Duplicate document**: Overwrites previous

### Questionnaire Parsing
- **No questions found**: Falls back to default 8 questions
- **Malformed PDF**: Text extraction still attempted
- **Non-questionnaire document**: Parser detects and flags

### Answer Generation
- **No documents indexed**: Returns 400 error
- **Relevance search fails**: Generates answer without citations (low confidence)
- **Invalid question**: Generates generic answer

### State Transitions
- **State stays EMPTY if no docs**: No transition triggered
- **Duplicate document add**: No state change (idempotent)
- **Reset during generation**: Clean state, no partial data

## 8. Extensibility Points

### To Add Real LLM Integration
1. Replace `AIService.simulateAIGeneration()` with API call
2. Add API key management to environment
3. Implement retry/backoff logic
4. Add token counting and rate limiting

### To Add Vector Search
1. Add embedding generation to `DocumentStore`
2. Replace BM25 with cosine similarity scoring
3. Integrate Supabase pgvector or Pinecone

### To Add Persistence
1. Add database schema (PostgreSQL)
2. Replace in-memory stores with database queries
3. Implement data migration scripts
4. Add transaction support for state changes

### To Add Multi-User Support
1. Add user authentication (Auth.js)
2. Scope projects to user_id
3. Add sharing/permissions model
4. Implement audit logging

## 9. Performance Considerations

- **Document indexing**: O(n) where n = document words
- **Search**: O(m) where m = total chunks (linear scan)
- **Answer generation**: O(q × k) where q = questions, k = top_k chunks
- **State transitions**: O(1) in-memory updates

### Optimization Opportunities
- Add TFIDF pre-computation for faster search
- Implement approximate nearest neighbor (ANN) search
- Cache answer generation results
- Batch question processing
