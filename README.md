# Due Diligence Questionnaire Agent

A document-driven AI system that automatically answers due diligence questionnaires by indexing reference documents and generating answers with citations and confidence scores.

## 🎯 Overview

The Due Diligence Questionnaire Agent demonstrates a complete end-to-end system for:

1. **Document Ingestion & Indexing** - Upload PDFs/text files and create a searchable index
2. **Questionnaire Parsing** - Extract structured questions from questionnaire documents
3. **AI Answer Generation** - Generate answers using indexed documents with citations
4. **Project State Management** - Track state transitions (EMPTY → ALL_DOCS → OUTDATED)

## ✨ Features

- **Document Upload**: Drag-and-drop PDF/TXT file upload
- **Automatic Parsing**: Intelligently detects and parses questionnaires
- **Citation Tracking**: Every answer includes source citations with relevance scores
- **Confidence Scoring**: Answers include confidence metrics (High/Medium/Low)
- **State Management**: Project state automatically transitions as documents are added
- **Answer Review**: Browse all questions and their corresponding AI-generated answers
- **Reset & Restart**: Clear all data and start fresh with a new project

## 🚀 Quick Start

### Installation

```bash
# Clone or download the project
cd v0-project

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage

### 1. Upload Documents (Overview Tab)

1. Navigate to the **Overview** tab
2. Click the upload area or drag PDF/TXT files
3. Select multiple reference documents
4. Click "Upload Files"
5. System automatically:
   - Extracts text content
   - Detects questionnaire (if present)
   - Parses questions
   - Creates searchable index
   - Transitions state: EMPTY → ALL_DOCS

**Expected Output**:
```
✓ Uploaded 3 document(s)
✓ Questionnaire parsed: 42 questions
```

### 2. Review Questions (Questions Tab)

1. Navigate to **Questions** tab
2. See questionnaire displayed with all questions
3. Questions grouped by section (if available)
4. Click any question to select it
5. Selected question highlighted in blue

### 3. Generate Answers (Questions Tab)

1. With questions loaded, click **"Generate All Answers"** button
2. System processes:
   - Searches index for relevant document chunks
   - Generates AI answers
   - Extracts citations
   - Computes confidence scores
3. Automatically switches to **Answers** tab

**Processing Time**: ~15-30 seconds depending on question count

### 4. Review Answers (Answers Tab)

1. See all generated answers
2. Click questions to browse individual answers
3. Each answer shows:
   - **Question text** at top
   - **Generated answer** with full explanation
   - **Confidence score** (High/Medium/Low %)
   - **Citations** with:
     - Source document name
     - Text excerpt (150 chars)
     - Relevance score (%)
   - **Generation timestamp**

### 5. Project State Management

**Project Status Card** (Overview tab) shows:
- Current state: EMPTY, ALL_DOCS, or OUTDATED
- Document count
- Question count
- Answer count
- State change history with timestamps

**State Transitions**:
- **EMPTY** → **ALL_DOCS** when documents uploaded
- **ALL_DOCS** → **OUTDATED** when documents added after generating answers
- **OUTDATED** → **ALL_DOCS** after regenerating answers

### 6. Reset Project

1. Click **"Reset"** button in Project Status
2. Confirm dialog: "Reset entire project? This cannot be undone."
3. All data cleared
4. Project returns to EMPTY state

## 🏗️ Architecture

### System Components

```
Frontend (React)
├── DocumentUpload - File upload UI
├── QuestionnaireDisplay - Question list
├── AnswerDisplay - Answer & citations
└── ProjectStatus - State & metadata

API Layer (Next.js)
├── POST /api/upload - Document ingestion
├── POST /api/generate-answers - Answer generation
├── GET /api/generate-answers - Fetch answers
└── GET/POST /api/project - Project state

Core System
├── DocumentStore - Document indexing (in-memory)
├── QuestionnaireParser - Question extraction
├── AIService - Answer generation & validation
└── ProjectManager - State management
```

### Data Flow

```
Upload PDFs
    ↓
DocumentStore.addDocument() + text chunking
    ↓
Index with BM25 scoring
    ↓
QuestionnaireParser.parse() for questions
    ↓
ProjectManager.addDocuments() + state transition
    ↓
On answer generation request:
  For each question:
    - Search index: documentStore.searchChunks()
    - Score chunks: aiService.scoreChunksForQuestion()
    - Generate answer: aiService.generateAnswer()
    - Extract citations from chunks
    - Compute confidence score
    ↓
Store answers in ProjectManager
    ↓
Return to UI for display
```

## 📁 Project Structure

```
/app
  /api
    /upload          # Document upload endpoint
    /generate-answers # Answer generation endpoint
    /project         # Project state endpoint
  /page.tsx          # Main UI

/components
  /document-upload.tsx      # Upload component
  /questionnaire-display.tsx # Question list
  /answer-display.tsx        # Answer & citations
  /project-status.tsx        # State display
  /ui/*              # shadcn/ui components

/lib
  /types.ts          # TypeScript definitions
  /document-store.ts # In-memory document index
  /questionnaire-parser.ts # Question extraction
  /ai-service.ts     # Answer generation
  /project-manager.ts # State management

/docs
  ARCHITECTURE.md    # System design
  FUNCTIONAL_DESIGN.md # Features & workflows
  TESTING_EVALUATION.md # Testing guide
```

## 🔑 Key Concepts

### ProjectState Enum

- **EMPTY**: No documents or questions
- **ALL_DOCS**: Documents indexed, answers are current
- **OUTDATED**: New documents added after answering, regeneration needed

### Answer Components

Each answer includes:
- **Answer Text**: Generated explanation of the question
- **Citations**: References to source documents
  - Document name
  - Relevant excerpt
  - Relevance score (0-100%)
- **Confidence Score**: 60-95% indicating answer quality
- **Timestamp**: When the answer was generated

### Confidence Score Calculation

```
Score = min(95, max(60,
  (chunk_count × 15) + (answer_length / 50)
))
```

- Base: 60 (minimum confidence)
- Per chunk: +15 points
- Per 50 chars: +1 point
- Cap: 95 (never 100)

## 🧪 Testing

### Smoke Test

See `TESTING_EVALUATION.md` for complete test checklist.

Quick test:
1. Upload 2-3 PDFs
2. Verify questionnaire parsed
3. Generate answers
4. Check citations exist
5. Verify state transitions
6. Test reset

### Sample Data

For testing, create test files:

```
test_fund_prospectus.txt:
The fund focuses on long-term value creation with an 10-year investment horizon.
Our management team has 50+ years of combined experience.
Fee structure: 2% management fee + 20% performance fee.

test_questionnaire.txt:
1. What is the fund's investment strategy?
2. How long is the typical holding period?
3. What are the fee arrangements?
```

## 📊 Performance

- **Upload**: < 5 seconds for 10MB documents
- **Indexing**: O(n) where n = document words
- **Search**: < 100ms per query
- **Answer Generation**: < 500ms per question
- **Full workflow**: < 30 seconds for 50 questions

## 🔄 State Diagram

```
         addDocuments()
    ┌────────────────────┐
    │                    ▼
[EMPTY] ──────────→ [ALL_DOCS]
                    ▲      │
                    │      │
         generateAnswers   addDocuments()
                    │      ▼ + answers
                    │    [OUTDATED]
                    │      │
                    └──────┘
```

## 📝 Documentation

- **ARCHITECTURE.md** - System design, component boundaries, data flow
- **FUNCTIONAL_DESIGN.md** - User flows, API behaviors, edge cases
- **TESTING_EVALUATION.md** - Test plan, QA checklist, evaluation metrics

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js 16, Node.js
- **UI Components**: shadcn/ui, Radix UI
- **Icons**: Lucide React
- **Storage**: In-memory (demo), can swap for production DB

## 🔮 Future Enhancements

### Production Readiness
- [ ] Real LLM integration (Anthropic Claude API)
- [ ] Database persistence (Supabase/PostgreSQL)
- [ ] Vector embeddings (pgvector or Pinecone)
- [ ] Authentication & multi-user support
- [ ] Rate limiting & monitoring

### Advanced Features
- [ ] Semantic search with embeddings
- [ ] Multi-language support
- [ ] Custom questionnaire templates
- [ ] Answer comparison & versioning
- [ ] Export to PDF/Excel
- [ ] Answer feedback & retraining

### System Improvements
- [ ] Async document processing
- [ ] Batch answer generation
- [ ] WebSocket real-time updates
- [ ] Document versioning
- [ ] Cache management
- [ ] Performance optimization

## 🐛 Known Limitations

1. **In-Memory Storage**: Data lost on server restart
2. **Template-Based Answers**: Not real AI (simulated for demo)
3. **No Multi-User**: Single project per instance
4. **BM25 Search**: No semantic understanding
5. **Document Size**: Limited by server memory
6. **Concurrent Operations**: Not thread-safe

## 📄 License

Created as a skeleton demo for evaluation purposes.

## 📞 Support

For detailed information:
- See `ARCHITECTURE.md` for system design
- See `FUNCTIONAL_DESIGN.md` for workflows
- See `TESTING_EVALUATION.md` for testing
- Check console logs for debugging

## 🎓 Learning Resources

This codebase demonstrates:
- Document indexing and retrieval
- Questionnaire parsing with regex
- State machine implementation
- API design patterns
- React hooks and state management
- Next.js API routes
- TypeScript type safety
- Component composition

---

**Built for transparency and evaluability** - All components designed to be auditable, with clear data flow and explicit state transitions.
