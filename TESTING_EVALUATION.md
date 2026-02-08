# Due Diligence Questionnaire Agent - Testing & Evaluation

## 1. Testing Plan

### 1.1 Unit Tests (Per Component)

#### DocumentStore Tests

```javascript
describe('DocumentStore', () => {
  test('addDocument stores and retrieves document', () => {
    const doc = store.addDocument('test.txt', 'content');
    expect(store.getDocument(doc.id)).toEqual(doc);
  });

  test('creates chunks for document content', () => {
    const doc = store.addDocument('test.txt', 'word '.repeat(100));
    const chunks = store.getAllChunks();
    expect(chunks.length).toBeGreaterThan(0);
  });

  test('searchChunks returns relevant results', () => {
    store.addDocument('test.txt', 'apple orange banana fruit');
    const results = store.searchChunks('apple fruit');
    expect(results.length).toBeGreaterThan(0);
  });

  test('hashContent generates consistent hashes', () => {
    const hash1 = store.hashContent('test content');
    const hash2 = store.hashContent('test content');
    expect(hash1).toBe(hash2);
  });

  test('searchChunks returns topK results', () => {
    const results = store.searchChunks('query', 5);
    expect(results.length).toBeLessThanOrEqual(5);
  });

  test('getAllDocuments returns all documents', () => {
    store.addDocument('doc1.txt', 'content1');
    store.addDocument('doc2.txt', 'content2');
    expect(store.getAllDocuments().length).toBe(2);
  });
});
```

#### QuestionnaireParser Tests

```javascript
describe('QuestionnaireParser', () => {
  test('parseQuestionnaire extracts questions', () => {
    const content = '1. What is this?\n2. What is that?';
    const result = parser.parseQuestionnaire(content);
    expect(result.questions.length).toBeGreaterThan(0);
  });

  test('returns default questions if none found', () => {
    const result = parser.parseQuestionnaire('no questions here');
    expect(result.questions.length).toBe(8); // default count
  });

  test('isValidQuestionnaire detects questionnaires', () => {
    expect(parser.isValidQuestionnaire('1. Question?')).toBe(true);
    expect(parser.isValidQuestionnaire('random text')).toBe(false);
  });

  test('preserves question numbering', () => {
    const content = '1. First?\n2. Second?\n3. Third?';
    const result = parser.parseQuestionnaire(content);
    expect(result.questions[0].questionNumber).toBe('1');
  });

  test('groups questions by section', () => {
    const content = 'Section A\n1. Q1?\n\nSection B\n2. Q2?';
    const result = parser.parseQuestionnaire(content);
    expect(result.questions.some(q => q.sectionTitle)).toBe(true);
  });
});
```

#### AIService Tests

```javascript
describe('AIService', () => {
  test('generateAnswer creates valid answer object', async () => {
    const chunks = [{ id: '1', content: 'test content', documentId: 'doc1', chunkIndex: 0 }];
    const answer = await service.generateAnswer('q1', 'test question', chunks);
    expect(answer.questionId).toBe('q1');
    expect(answer.answerText.length).toBeGreaterThan(0);
    expect(answer.confidenceScore).toBeGreaterThanOrEqual(0);
    expect(answer.confidenceScore).toBeLessThanOrEqual(100);
  });

  test('scoreChunksForQuestion returns scored chunks', () => {
    const chunks = [
      { content: 'matching content here', chunkIndex: 0 },
      { content: 'other content', chunkIndex: 1 },
    ];
    const scored = service.scoreChunksForQuestion(chunks, 'matching');
    expect(scored[0].content).toContain('matching');
  });

  test('validateAnswer detects low-quality answers', () => {
    const badAnswer = {
      questionId: 'q1',
      answerText: 'no',
      citations: [],
      confidenceScore: 30,
      generatedAt: new Date(),
    };
    const validation = service.validateAnswer(badAnswer);
    expect(validation.isValid).toBe(false);
    expect(validation.issues.length).toBeGreaterThan(0);
  });

  test('answer confidence score is within bounds', async () => {
    for (let i = 0; i < 10; i++) {
      const chunks = [{ id: i.toString(), content: 'x', documentId: 'doc', chunkIndex: 0 }];
      const answer = await service.generateAnswer('q', 'test', chunks);
      expect(answer.confidenceScore).toBeGreaterThanOrEqual(60);
      expect(answer.confidenceScore).toBeLessThanOrEqual(95);
    }
  });
});
```

#### ProjectManager Tests

```javascript
describe('ProjectManager', () => {
  test('initializes with EMPTY state', () => {
    const manager = new ProjectManager();
    expect(manager.getProject().state).toBe(ProjectState.EMPTY);
  });

  test('transitions EMPTY → ALL_DOCS when adding documents', () => {
    const doc = { id: '1', name: 'test', content: 'x', hash: 'h', ingestedAt: new Date() };
    manager.addDocuments([doc]);
    expect(manager.getProject().state).toBe(ProjectState.ALL_DOCS);
  });

  test('transitions ALL_DOCS → OUTDATED when adding docs after answers', () => {
    const doc = { id: '1', name: 'test', content: 'x', hash: 'h', ingestedAt: new Date() };
    manager.addDocuments([doc]);
    const answer = { questionId: 'q1', answerText: 'a', citations: [], confidenceScore: 80, generatedAt: new Date() };
    manager.addAnswer(answer);
    manager.addDocuments([doc]);
    expect(manager.getProject().state).toBe(ProjectState.OUTDATED);
  });

  test('tracks state change history', () => {
    const doc = { id: '1', name: 'test', content: 'x', hash: 'h', ingestedAt: new Date() };
    manager.addDocuments([doc]);
    const history = manager.getStateChangeHistory();
    expect(history.length).toBeGreaterThan(0);
  });

  test('reset clears all project data', () => {
    const doc = { id: '1', name: 'test', content: 'x', hash: 'h', ingestedAt: new Date() };
    manager.addDocuments([doc]);
    manager.reset();
    expect(manager.getProject().state).toBe(ProjectState.EMPTY);
    expect(manager.getProject().documents.length).toBe(0);
  });
});
```

### 1.2 Integration Tests

#### Document Upload → Index → Search Flow

```javascript
describe('Document Upload Flow', () => {
  test('upload documents and search them', () => {
    // 1. Upload
    const doc = documentStore.addDocument('test.txt', 'investment strategy fund focus');
    
    // 2. Index created
    expect(documentStore.getIndex(doc.id)).toBeDefined();
    
    // 3. Search works
    const results = documentStore.searchChunks('investment fund');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].documentId).toBe(doc.id);
  });

  test('multiple documents are independently searchable', () => {
    const doc1 = documentStore.addDocument('fund.txt', 'investment strategy');
    const doc2 = documentStore.addDocument('legal.txt', 'terms and conditions');
    
    const results1 = documentStore.searchChunks('investment');
    const results2 = documentStore.searchChunks('terms');
    
    expect(results1.some(r => r.documentId === doc1.id)).toBe(true);
    expect(results2.some(r => r.documentId === doc2.id)).toBe(true);
  });
});
```

#### Question Parsing → Answer Generation Flow

```javascript
describe('Question to Answer Flow', () => {
  test('parse questions and generate answers', async () => {
    // 1. Add document
    const doc = documentStore.addDocument('fund.txt', 'investment strategy is long-term value');
    
    // 2. Parse questions
    const content = '1. What is the investment strategy?\n2. How long is commitment?';
    const questionnaire = parser.parseQuestionnaire(content);
    projectManager.setQuestionnaire(questionnaire);
    
    // 3. Generate answer for first question
    const chunks = documentStore.searchChunks(questionnaire.questions[0].questionText);
    const answer = await aiService.generateAnswer(
      questionnaire.questions[0].id,
      questionnaire.questions[0].questionText,
      chunks
    );
    
    // 4. Verify answer
    expect(answer.answerText.length).toBeGreaterThan(0);
    expect(answer.citations.length).toBeGreaterThan(0);
    expect(answer.citations[0].documentId).toBe(doc.id);
  });
});
```

#### State Transition Flow

```javascript
describe('State Transitions', () => {
  test('EMPTY → ALL_DOCS → OUTDATED flow', () => {
    const doc = { id: '1', name: 'test', content: 'x', hash: 'h', ingestedAt: new Date() };
    
    // Initial state
    expect(projectManager.getProject().state).toBe(ProjectState.EMPTY);
    
    // Add documents
    projectManager.addDocuments([doc]);
    expect(projectManager.getProject().state).toBe(ProjectState.ALL_DOCS);
    
    // Add answer
    const answer = { questionId: 'q1', answerText: 'a', citations: [], confidenceScore: 80, generatedAt: new Date() };
    projectManager.addAnswer(answer);
    
    // Add more documents
    projectManager.addDocuments([doc]);
    expect(projectManager.getProject().state).toBe(ProjectState.OUTDATED);
    
    // Check history
    const history = projectManager.getStateChangeHistory();
    expect(history.length).toBe(2);
  });
});
```

### 1.3 E2E Tests (API + UI)

#### Upload and Generate Answers

```javascript
describe('E2E: Complete Flow', () => {
  test('upload PDFs, parse questions, generate answers', async () => {
    // 1. Create form data with test files
    const formData = new FormData();
    formData.append('files', new File(['test content'], 'doc1.txt'));
    formData.append('files', new File(['1. Test question?'], 'questionnaire.txt'));
    
    // 2. Upload
    const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
    expect(uploadRes.status).toBe(200);
    const uploadData = await uploadRes.json();
    expect(uploadData.uploadedCount).toBe(2);
    expect(uploadData.questionnaire.parsed).toBe(true);
    
    // 3. Generate answers
    const genRes = await fetch('/api/generate-answers', { method: 'POST' });
    expect(genRes.status).toBe(200);
    const genData = await genRes.json();
    expect(genData.answerCount).toBeGreaterThan(0);
    expect(Object.keys(genData.answers).length).toBeGreaterThan(0);
    
    // 4. Check project state
    const projectRes = await fetch('/api/project');
    const projectData = await projectRes.json();
    expect(projectData.project.state).toBe('ALL_DOCS');
  });

  test('project state transitions on new document upload', async () => {
    // 1. Upload initial documents and generate answers
    const form1 = new FormData();
    form1.append('files', new File(['content'], 'doc1.txt'));
    await fetch('/api/upload', { method: 'POST', body: form1 });
    await fetch('/api/generate-answers', { method: 'POST' });
    
    // Check initial state
    let project = await fetch('/api/project');
    let data = await project.json();
    expect(data.project.state).toBe('ALL_DOCS');
    
    // 2. Upload new document
    const form2 = new FormData();
    form2.append('files', new File(['new content'], 'doc2.txt'));
    await fetch('/api/upload', { method: 'POST', body: form2 });
    
    // Check state transitioned to OUTDATED
    project = await fetch('/api/project');
    data = await project.json();
    expect(data.project.state).toBe('OUTDATED');
  });
});
```

## 2. QA Smoke Test Checklist

### Pre-Test Setup
- [ ] Dev server running (npm run dev)
- [ ] Browser at localhost:3000
- [ ] DevTools console open (check for errors)
- [ ] Test files ready in `/data` folder

### Smoke Test Steps

#### 1. Initial Load
- [ ] App loads without errors
- [ ] Title: "Due Diligence Agent"
- [ ] Three tabs visible: Overview, Questions, Answers
- [ ] "Overview" tab active by default
- [ ] Project Status shows state = EMPTY
- [ ] Document count = 0, Questions = 0, Answers = 0

#### 2. Document Upload
- [ ] Click upload area
- [ ] File browser opens
- [ ] Select 2-3 test PDF files (or create .txt files)
- [ ] Files appear in "Selected files" list
- [ ] Click "Upload X File(s)" button
- [ ] Loading indicator shows briefly
- [ ] Success message appears: "✓ Uploaded X document(s)"
- [ ] Project status updates: Document count increases
- [ ] (If questionnaire uploaded) "✓ Questionnaire parsed: X questions"

#### 3. Questions Display
- [ ] Click "Questions" tab
- [ ] Left side shows questionnaire list
- [ ] Questions numbered Q1, Q2, etc.
- [ ] Click each question - highlights in blue
- [ ] Right side shows "Select a question" placeholder
- [ ] Can scroll through all questions
- [ ] Section grouping visible (if applicable)

#### 4. Answer Generation
- [ ] Ensure "All documents" status visible
- [ ] Click "Generate All Answers" button
- [ ] Button shows loading state: "Generating Answers..."
- [ ] Button is disabled during generation
- [ ] After 2-3 seconds, answers appear
- [ ] Tab automatically switches to "Answers"
- [ ] No console errors

#### 5. Answer Display
- [ ] Question text visible at top
- [ ] Answer text is readable, multiple sentences
- [ ] Confidence badge shows: High/Medium/Low with %
- [ ] Citations section shows ≥1 citations
- [ ] Each citation has:
  - [ ] Document name
  - [ ] Excerpt (150 chars of text)
  - [ ] Relevance % score
- [ ] Timestamp shows generation date/time
- [ ] Click different questions - different answers shown

#### 6. Project Status
- [ ] State shows "Ready - All documents indexed"
- [ ] Document count correct
- [ ] Question count correct
- [ ] Answer count correct
- [ ] Timestamps updated
- [ ] State history shows transitions

#### 7. Advanced: Add New Document
- [ ] With existing answers, click "Overview" tab
- [ ] Click upload again, add new PDF
- [ ] Upload succeeds
- [ ] Project Status state changes to "Outdated - New documents added"
- [ ] Click "Generate All Answers" again
- [ ] Answers regenerate with new documents included
- [ ] State back to "Ready - All documents indexed"

#### 8. Reset Project
- [ ] Click "Reset" button in Project Status
- [ ] Confirmation dialog appears
- [ ] Click "Cancel" - nothing happens
- [ ] Click "Reset" again, then "OK"
- [ ] All data cleared
- [ ] State back to EMPTY
- [ ] Document count = 0
- [ ] Upload area ready for new files

### Expected Behaviors

| Action | Expected Result |
|--------|-----------------|
| Upload 0 files | Error message "Please select at least one file" |
| Upload invalid file | File skipped, others processed |
| Upload PDF without questions | Default 8 questions parsed |
| Generate answers with 0 documents | Error "No documents indexed" |
| Search with no matching chunks | Answer generated without citations, low confidence |
| Click question, no answer | Placeholder "Select a question and click Generate" |
| Generate answers twice | Second generation overwrites first |
| Reset during generation | Generation aborted, clean state |

## 3. Evaluation Metrics

### 3.1 Answer Quality Evaluation

**Citation Accuracy**: For 10 test questions
```
Metric: % of citations that actually appear in cited document
Target: ≥ 95% (5 out of 10 should be accurate)
Measurement: Manual review of generated answers
```

**Answer Relevance**: For 10 test questions
```
Metric: % of answers that address the question
Target: ≥ 80% (8 out of 10 should be relevant)
Measurement: Manual review by domain expert
Scale: 1-5 (very poor, poor, neutral, good, excellent)
```

**Confidence Score Calibration**: Generate 20 answers
```
Metric: Average confidence score correlation with quality
Target: High-confidence answers should be better quality
Method: Calculate correlation between confidence and manual quality rating
Expected: r > 0.6
```

### 3.2 System Correctness Evaluation

**State Transitions**: 5 test scenarios
```
Scenario 1: EMPTY → ALL_DOCS
  Expected: State changes when documents added
  Status: [PASS/FAIL]

Scenario 2: ALL_DOCS → OUTDATED
  Expected: State changes when documents added after answers
  Status: [PASS/FAIL]

Scenario 3: OUTDATED → ALL_DOCS
  Expected: State changes when answers regenerated
  Status: [PASS/FAIL]

Scenario 4: Reset clears data
  Expected: All data cleared, state EMPTY
  Status: [PASS/FAIL]

Scenario 5: State history recorded
  Expected: All transitions logged with timestamps
  Status: [PASS/FAIL]
```

**Document Indexing**: 5 test documents
```
Metric: All documents searchable, chunks created
Document 1: 5KB PDF → expected 10-15 chunks
Document 2: 2KB TXT → expected 4-6 chunks
Document 3: 10KB PDF → expected 20-25 chunks
Expected: ≥95% chunk coverage (no missed content)
```

**Question Extraction**: 3 test questionnaires
```
Questionnaire 1: Properly formatted ILPA (42 questions)
  Expected: ≥80% questions extracted correctly
  
Questionnaire 2: Unformatted text document
  Expected: Default 8 questions provided
  
Questionnaire 3: Mixed format PDF
  Expected: ≥60% questions extracted
```

### 3.3 Performance Metrics

**Upload Performance**: Upload 10MB of documents
```
Time to index: < 5 seconds
Memory used: < 100MB
```

**Answer Generation**: Generate 50 answers
```
Time per answer: < 500ms
Total time: < 25 seconds
Consistency: All answers generated successfully
```

**Search Performance**: 100 queries
```
Time per search: < 100ms
Recall: Top 5 results are relevant to query
```

### 3.4 Data Integrity Checks

**No Data Loss**:
- [ ] Documents persisted after indexing
- [ ] Questions preserved after parsing
- [ ] Answers preserved after generation
- [ ] Citations contain original document references

**Data Consistency**:
- [ ] Answer count = Number of questions with answers
- [ ] Document count = Number of uploaded documents
- [ ] Chunk count = Sum of chunks across all documents
- [ ] State matches data availability

**Error Recovery**:
- [ ] Failed upload doesn't corrupt project
- [ ] Failed answer generation doesn't clear previous answers
- [ ] Reset completes without errors
- [ ] No orphaned data in system

## 4. Evaluation Report Template

```
# Due Diligence Agent - Evaluation Report

Date: [DATE]
Evaluator: [NAME]
Test Dataset: [PDF FILES USED]

## Summary
- Documents uploaded: X
- Questions parsed: Y
- Answers generated: Z
- State transitions: N
- Critical issues: 0

## Test Results

### Smoke Tests
- [x] UI loads
- [x] Upload works
- [x] Questions display
- [x] Answer generation completes
- [x] State transitions correct
- [x] Reset works

### Answer Quality
- Citation accuracy: X%
- Answer relevance: Y%
- Confidence calibration: [GOOD/FAIR/POOR]
- Most common issue: [ISSUE]

### System Correctness
- All state transitions: [PASS/FAIL]
- Data integrity: [PASS/FAIL]
- Error handling: [PASS/FAIL]

## Issues Found
1. [ISSUE] - Severity: [LOW/MEDIUM/HIGH]
2. [ISSUE] - Severity: [LOW/MEDIUM/HIGH]

## Recommendations
1. [RECOMMENDATION]
2. [RECOMMENDATION]

## Conclusion
Overall system correctness: [PASS/FAIL]
Ready for production: [YES/NO]
```

## 5. Dataset Testing Plan

### Sample Test Data

**documents/ilpa_dd_questionnaire_v1.2.pdf**
- 42 questions across 8 sections
- Common reference for testing question extraction
- Tests regex parsing on formatted PDF

**documents/fund_prospectus.pdf**
- ~50 pages of fund information
- Tests document chunking and indexing
- References investment strategy, fees, team, risks

**documents/lp_agreements.pdf**
- ~30 pages of legal terms
- Tests search relevance (legal vs investment questions)
- Should not match investment-focused questions strongly

### Test Scenarios

**Scenario A: Basic Flow**
1. Upload all 3 documents
2. Expected: 42 questions parsed, 3 docs indexed
3. Generate answers
4. Verify: Each answer has ≥1 citation
5. Check state: ALL_DOCS

**Scenario B: Questionnaire Detection**
1. Upload documents without explicit questionnaire mark
2. Expected: First document detected as questionnaire
3. Verify: 42 questions or fallback to 8

**Scenario C: Citation Accuracy**
1. Generate answers for strategy/fee/risk questions
2. Manually verify citations are relevant
3. Measure: % of correctly cited answers

**Scenario D: State Transitions**
1. Upload docs → State ALL_DOCS
2. Generate answers
3. Upload new document → State OUTDATED
4. Generate answers again → State ALL_DOCS
5. Verify: 3 state changes logged with correct reasons
