# Due Diligence Questionnaire Agent - Functional Design

## 1. User Flows

### 1.1 Document Ingestion Flow

```
START
  ↓
User navigates to app (see "Overview" tab)
  ↓
Click "Upload Documents" card
  ↓
Select PDF/TXT files (drag-drop or browse)
  ↓
Review selected files list
  ↓
Click "Upload" button
  ↓
API processes files:
  - Extract text content
  - Add to document store
  - Detect questionnaire (if present)
  - Parse questions (if questionnaire found)
  - Update project state
  ↓
Display success message:
  ✓ Uploaded X documents
  ✓ Questionnaire parsed: Y questions
  ↓
Project State Transitions:
  EMPTY → ALL_DOCS
  
SUCCESS: Documents indexed, ready for answers
```

### 1.2 Question Review Flow

```
START (after documents uploaded)
  ↓
Navigate to "Questions" tab
  ↓
See questionnaire displayed:
  - Grouped by section (if available)
  - Shows Q1, Q2, Q3, etc.
  - Each question clickable
  ↓
Click on a question to select it
  ↓
Selected question highlighted in blue
  ↓
Answer area shows placeholder
  ↓
Can scroll through all questions
  ↓
Review complete
  
SUCCESS: Questions understood, ready for generation
```

### 1.3 Answer Generation Flow

```
START (questions loaded)
  ↓
Click "Generate All Answers" button
  ↓
Loading state:
  - Button disabled
  - Spinner shows "Generating Answers..."
  ↓
Backend processes:
  For each question:
    1. Search index for relevant document chunks
    2. Score chunks for relevance
    3. Generate answer using template
    4. Extract citations from chunks
    5. Compute confidence score (0-100)
    6. Validate answer quality
  ↓
Answers stored in project state
  ↓
Display success
  ↓
Auto-switch to "Answers" tab
  
SUCCESS: All answers generated with citations
```

### 1.4 Answer Review Flow

```
START (answers generated)
  ↓
View "Answers" tab (auto-switched)
  ↓
Left panel shows question list (scrollable)
  ↓
Right panel shows selected answer:
  - Question text
  - Generated answer (full text)
  - Confidence score (High/Medium/Low %)
  - Citations list with:
    * Source document name
    * Excerpt from document (150 chars)
    * Relevance score (%)
  ↓
Click different question to see its answer
  ↓
Review all answers
  ↓
Can see generation timestamp
  
SUCCESS: Answers reviewed with confidence and citations
```

### 1.5 Project State Management Flow

```
START (project created)
  ↓
State = EMPTY
  ├─ No documents
  ├─ No questions
  ├─ No answers
  ↓
Upload documents
  ↓
State → ALL_DOCS
  ├─ Documents indexed
  ├─ Questions parsed (if questionnaire found)
  ├─ Ready for answer generation
  ├─ Answers are current
  ↓
Generate answers (optional)
  ↓
State = ALL_DOCS (answers are current)
  ↓
Upload MORE documents
  ↓
State → OUTDATED
  ├─ New documents added after indexing
  ├─ Existing answers may be incomplete
  ├─ Signal to regenerate answers
  ↓
User can regenerate answers
  ↓
State → ALL_DOCS again
  
KEY: State transitions are automatically managed
```

### 1.6 Project Reset Flow

```
START (project has data)
  ↓
Click "Reset" button in Project Status
  ↓
Confirmation dialog:
  "Reset entire project? This cannot be undone."
  
User clicks "Cancel"
  ↓ (back to project)
  
User clicks "OK"
  ↓
Clear project state:
  - Remove all documents
  - Clear questionnaire
  - Remove all answers
  - Clear document index
  ↓
State → EMPTY
  ↓
UI refreshes to initial state
  
SUCCESS: Fresh start for new project
```

## 2. API Behaviors & Endpoints

### 2.1 POST /api/upload

**Behavior**:
1. Receive multipart/form-data with file array
2. For each file:
   - Validate file type (PDF or TXT)
   - Extract text content (basic conversion for PDFs)
   - Create Document with metadata (id, hash, ingestedAt)
   - Add to DocumentStore
3. Detect questionnaire:
   - Check if any file name contains "questionnaire"
   - OR check if content matches questionnaire patterns
   - Use first matching document as questionnaire
4. Parse questionnaire:
   - Extract questions using regex patterns
   - Group by sections if available
   - Fall back to default questions if < 5 found
5. Update ProjectManager:
   - Add documents to project
   - Trigger state transition (EMPTY → ALL_DOCS)
   - Set questionnaire if found
6. Return success response with metadata

**Input Validation**:
- File type: only PDF and TXT allowed
- Max files per upload: unlimited (demo)
- Max file size: 10MB per file (demo)

**Error Scenarios**:
- No files provided → 400 Bad Request
- Invalid file type → Silently skipped, others processed
- Upload failure → 500 Server Error

### 2.2 POST /api/generate-answers

**Behavior**:
1. Validate project state:
   - Questionnaire loaded? (else 400)
   - Documents indexed? (else 400)
2. For each question:
   - **Search**: DocumentStore.searchChunks(question_text, topK=5)
   - **Score**: AIService.scoreChunksForQuestion(chunks)
   - **Generate**: AIService.generateAnswer(question, scored_chunks)
   - **Validate**: Check answer quality (min 50 chars, ≥1 citation, confidence > 40)
3. Store answers:
   - ProjectManager.setAnswers(all_answers)
   - Record generation timestamp
4. Compile results:
   - Count successful answers
   - Include answer details (length, citations, confidence)
   - Include validation results per answer
5. Return detailed response

**Output Structure**:
```javascript
{
  success: boolean,
  answerCount: number,
  answers: Record<questionId, Answer>,
  answerDetails: [
    {
      questionId: string,
      questionText: string,
      answerLength: number,
      citationCount: number,
      confidenceScore: number,
      validation: { isValid, score, issues }
    }
  ],
  metadata: SystemMetadata
}
```

**Error Scenarios**:
- No questionnaire → 400 "No questionnaire loaded"
- No documents → 400 "No documents indexed"
- Generation error → 500 "Failed to generate answers"

### 2.3 GET /api/generate-answers

**Behavior**:
1. Fetch current project answers from memory
2. Return answers with metadata

**Use Case**:
- Frontend checks for existing answers without regenerating
- Allows progressive loading of answers

### 2.4 GET /api/project

**Behavior**:
1. Return comprehensive project state:
   - All documents with metadata
   - Questionnaire with full question list
   - All generated answers (if any)
   - Project metadata (state, counts, timestamps)
   - Store statistics
   - State change history
2. Format for frontend consumption

**Response Size**:
- Small for empty project
- Large when many documents/answers (optimization: paginate)

### 2.5 POST /api/project (action: "reset")

**Behavior**:
1. Validate action parameter
2. Clear all state:
   - DocumentStore.clear()
   - ProjectManager.reset()
3. Return to EMPTY state
4. Return success confirmation

**Idempotency**:
- Safe to call multiple times
- Returns success regardless

## 3. Status Transitions

### State Diagram

```
                   addDocuments()
            ┌──────────────────────┐
            │                      ▼
        [EMPTY]  ─────────→  [ALL_DOCS]
                             ▲      │
                             │      │
                    generateAnswers  addDocuments()
                             │      ▼ + answers exist
                             │    [OUTDATED]
                             │      │
                             │      │
                             └──────┘
                           generateAnswers()
```

### Transition Rules

| From | To | Trigger | Reason |
|------|----|---------|----|
| EMPTY | ALL_DOCS | addDocuments() | First documents ingested |
| ALL_DOCS | ALL_DOCS | addDocuments() | More docs added, no answers yet |
| ALL_DOCS | OUTDATED | addDocuments() + answers exist | New docs added after answering |
| OUTDATED | ALL_DOCS | generateAnswers() | Answers regenerated |

### State Semantics

**EMPTY**:
- ❌ No documents
- ❌ No questions
- ❌ No answers
- Action: Upload documents

**ALL_DOCS**:
- ✓ Documents indexed
- ✓ Questions available
- ✓ Answers up-to-date (if generated)
- Actions: Generate answers, add more docs, reset

**OUTDATED**:
- ✓ Documents indexed
- ✓ Questions available
- ❌ Answers incomplete (missing new docs)
- Actions: Regenerate answers, add more docs, reset

## 4. Answer Quality Metrics

### Confidence Score (0-100)

**Calculation**:
```javascript
confidenceScore = min(95, max(60, 
  (chunkCount * 15) + (contentLength / 50)
))
```

**Components**:
- Base: 60 (minimum)
- Per chunk: +15 points (up to 5 chunks = 75 base)
- Content length: +1 for every 50 characters
- Cap: 95 (never 100, shows uncertainty)

**Interpretation**:
- 80-100: **High** - Strong source material, multiple citations
- 60-79: **Medium** - Adequate sources, reasonable confidence
- <60: **Low** - Minimal sources, use with caution

### Citation Accuracy

**Citation Requirements**:
- Minimum 1 citation per answer
- Citations extracted from search results
- Relevance score computed per chunk
- Excerpt showing context (150 chars)

**Quality Checks**:
- ✓ Citation text actually appears in source
- ✓ Relevance score reflects search ranking
- ✓ Excerpt is readable and contextual

### Answer Validation

**Validation Score**:
```
- Answer length ≥ 50 chars: +40 points
- ≥ 1 citation: +30 points
- Confidence ≥ 40: +30 points
Total: up to 100 points
Valid: score ≥ 60
```

**Issues Flagged**:
- "No citations provided" (score -30)
- "Answer text is too short" (score -20)
- "Low confidence score" (score -15)

## 5. Edge Cases & Failures

### Document Upload Edge Cases

| Case | Behavior |
|------|----------|
| Empty PDF file | Extracted as empty string, still added |
| Corrupted PDF | Text extraction fails, logged but not fatal |
| Non-PDF with .pdf extension | Treated as text file |
| Duplicate document (same name) | Overwrites previous |
| Very large file (>10MB) | Processed but may be slow |
| File with no text | Added to index, returns 0 chunks |

### Questionnaire Parsing Edge Cases

| Case | Behavior |
|------|----------|
| Document with no questions | Falls back to default 8 questions |
| Malformed questions | Best-effort parsing, imperfect results |
| Missing section headers | Questions still extracted, no grouping |
| Mixed numbering styles | Regex adapts to common patterns |
| Non-English text | Parsing still attempted (may fail) |

### Answer Generation Edge Cases

| Case | Behavior |
|------|----------|
| Question with no matching chunks | Answer generated without citations (low confidence) |
| All chunks have low relevance | Answer still generated with low-quality citations |
| Search returns duplicate results | Duplicates filtered before citation |
| Question longer than index content | Search still attempted, may return empty results |
| Concurrent answer generation | Not supported in-memory (would need locking) |

### State Transition Edge Cases

| Case | Behavior |
|------|----------|
| Reset during answer generation | Generation aborted, state cleared |
| Upload while generating | Queued or rejected (no queue implemented) |
| Manual state mutation | Not allowed, only via API actions |
| Browser refresh during upload | Upload lost, restart required |

## 6. Success Criteria & Evaluation

### Functional Completeness

- [x] Document upload and text extraction
- [x] Questionnaire parsing to structured questions
- [x] Document indexing for retrieval
- [x] Answer generation with citations
- [x] Confidence score computation
- [x] Project state management
- [x] State transition tracking
- [x] Full API implementation

### Data Flow Correctness

- [x] Documents → Index → Search Results
- [x] Questions → Search Queries → Chunks
- [x] Chunks → Answer + Citations
- [x] State → Metadata → Frontend

### Demo Evaluation Checklist

**Setup**:
- [ ] Load app at localhost:3000
- [ ] See empty project (EMPTY state)
- [ ] Upload document set button visible

**Document Ingestion**:
- [ ] Upload 2-3 reference documents
- [ ] See "Uploaded X documents" success message
- [ ] Project state changes EMPTY → ALL_DOCS
- [ ] Document count updated in status

**Questionnaire Parsing**:
- [ ] If questionnaire file uploaded, see "Parsed X questions"
- [ ] Questions appear in "Questions" tab
- [ ] Questions grouped by section (if available)
- [ ] Q1, Q2 numbering visible

**Answer Generation**:
- [ ] Click "Generate All Answers"
- [ ] See loading spinner
- [ ] Answers appear in answer display
- [ ] Each answer has citations

**Answer Quality**:
- [ ] Confidence scores range 60-95
- [ ] Citations show document source names
- [ ] Excerpts are readable (150 chars)
- [ ] Relevance scores visible (%)

**State Management**:
- [ ] Project status shows ALL_DOCS
- [ ] State history shows transitions
- [ ] Add new document → state becomes OUTDATED
- [ ] Regenerate answers → state back to ALL_DOCS

**Reset**:
- [ ] Click Reset button
- [ ] Confirm dialog appears
- [ ] Project state clears
- [ ] UI returns to initial state
