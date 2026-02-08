# Due Diligence Questionnaire Agent - Demo Walkthrough

This guide walks through a complete demo of the system end-to-end.

## Prerequisites

- Node.js installed
- Dev server running: `npm run dev`
- Browser open at `http://localhost:3000`
- Test files prepared (see Sample Data section below)

## Step-by-Step Demo

### Step 1: App Launch & Initial State (30 seconds)

**What to show:**
1. App loads at `http://localhost:3000`
2. Header shows "Due Diligence Agent" with Brain icon
3. Three tabs: Overview, Questions, Answers
4. **Overview** tab is active

**Point out:**
- Clean, professional interface
- Clear navigation structure
- Ready for document upload

**Question from audience:**
> "What does this agent do?"

**Answer:** 
> "It's designed to automatically answer due diligence questionnaires by analyzing reference documents. You upload PDFs, it parses the questionnaire, generates AI answers, and tracks everything."

---

### Step 2: Document Upload (1 minute)

**What to do:**
1. Click the "Upload Documents" card on Overview tab
2. Click the upload area (or drag files)
3. Select 2-3 test PDF/TXT files
4. Show files appear in "Selected files" list
5. Click "Upload X File(s)" button

**What happens:**
- Loading spinner briefly
- Success message: "✓ Uploaded X document(s)"
- Project Status updates immediately:
  - State: EMPTY → ALL_DOCS
  - Document count increases
  - (If questionnaire detected) "✓ Questionnaire parsed: X questions"

**Point out:**
- State transition happens automatically
- System detected the questionnaire automatically
- Document count updated in status card
- No manual configuration needed

**Architecture insight:**
```
Upload → DocumentStore.addDocument() → Text chunking (500 char chunks)
  → BM25 indexing → State transition to ALL_DOCS
```

---

### Step 3: Questionnaire Review (1 minute)

**What to do:**
1. Click **Questions** tab
2. Show questionnaire list on left side
3. Questions numbered Q1, Q2, Q3...
4. Click several questions to highlight them
5. Point out section grouping (if visible)

**What you see:**
- All questions displayed in scrollable list
- Questions grouped by section (Organization, Strategy, Fees, etc.)
- Currently-selected question highlighted in blue
- Question count visible at top

**Point out:**
- Questions automatically extracted from questionnaire
- Sections preserved
- Numbering preserved
- Organized by category

**Talk through:**
> "The questionnaire parser used regex patterns to extract questions from the PDF. If it couldn't find questions, it would fall back to a default set of 8 general questions. This ensures we always have questions to answer."

**Show the logic:**
- Pattern 1: `^\d+\.\s+([A-Z][^?]+)$` matches section headers
- Pattern 2: `^\d+\.\s+(.+[?]?)$` matches questions
- Fallback: Default 8 if < 5 found

---

### Step 4: Answer Generation (2 minutes)

**What to do:**
1. Stay on Questions tab
2. Point out "Generate All Answers" button at bottom
3. Click the button
4. Show loading state: "Generating Answers..."
5. Button is disabled during generation
6. Wait 2-3 seconds
7. Tab automatically switches to **Answers** tab
8. Answers appear!

**What happens behind the scenes:**
```
For each question:
  1. Search: DocumentStore.searchChunks(question_text, topK=5)
     → Returns 5 most relevant document chunks
  2. Score: AIService.scoreChunksForQuestion(chunks)
     → Ranks chunks by relevance
  3. Generate: AIService.generateAnswer()
     → Creates answer text from chunks
     → Extracts citations
     → Computes confidence score
  4. Validate: Check answer quality
     → Min length ≥ 50 chars
     → Min 1 citation
     → Confidence > 40
```

**Timing info:**
- Search: ~10ms per question
- Generation: ~50ms per answer
- Total: ~100-200ms × N questions ≈ 5-30 seconds

**Point out:**
- System is deterministic (same input → same output)
- No API keys needed (using simulated AI for demo)
- All operations tracked and auditable
- Zero data loss

---

### Step 5: Answer Review (2 minutes)

**What to do:**
1. Now viewing **Answers** tab
2. Left side: Question list (same as before)
3. Right side: Answer display
4. Click different questions to see their answers
5. Point out each answer component

**What to highlight:**

#### Answer Structure
```
┌─ Question Text
│  "What is the organizational structure?"
│
├─ Confidence Badge
│  "High Confidence (87%)" in green
│
├─ Answer Text
│  "Based on the provided documents, the organizational 
│   structure is characterized by a clear hierarchical 
│   framework with appropriate oversight mechanisms..."
│
├─ Citations Section (≥1 per answer)
│  Document: fund_prospectus.pdf (89% relevance)
│  Excerpt: "The fund is managed by a professional team 
│           with 25+ years of experience..."
│
│  Document: governance_docs.pdf (76% relevance)
│  Excerpt: "Board oversight includes quarterly meetings 
│           with performance reviews..."
│
└─ Generation Timestamp
   "Generated on Jan 15, 2024, 10:30:00 AM"
```

**Talk through the quality indicators:**

1. **Confidence Score**:
   - 80-95: High (multiple good sources)
   - 60-79: Medium (adequate sources)
   - <60: Low (minimal sources)
   
2. **Citations**:
   - Every answer has ≥1 source
   - Relevance % shows confidence in match
   - Excerpt provides context

3. **Answer Quality**:
   - Minimum length ensures substantive answers
   - Multiple sentences for explanation
   - Uses information from documents
   - Appropriate citations

**Demonstration:**
> "Notice how each answer includes citations. This means we can trace back where the answer came from. If you questioned the answer, you could check the source document. This is critical for due diligence."

---

### Step 6: Project State Management (1.5 minutes)

**What to do:**
1. Click back to **Overview** tab
2. Focus on **Project Status** card (right side)
3. Point out current state
4. Scroll down in Project Status to see State History

**What to show:**

**State Timeline:**
```
[EMPTY] 
  ↓ (addDocuments)
[ALL_DOCS] ← "Documents ingested"
  ↓ (generateAnswers)
[ALL_DOCS] ← "Answers generated"
```

**Talk through:**
> "The system tracks state automatically. When you uploaded documents, it transitioned from EMPTY to ALL_DOCS. Now all documents are indexed and answers are current. But if I upload a new document..."

**Step 7: State Transition - OUTDATED (1.5 minutes)**

**What to do:**
1. Still on Overview tab
2. Click upload again
3. Select and upload a NEW PDF file
4. Watch state change!

**What happens:**
1. Upload completes
2. New document added to project
3. **Project Status** state changes to:
   - "OUTDATED - New documents added"
   - State badge turns yellow/orange
4. State History shows new transition:
   - ALL_DOCS → OUTDATED

**Talk through:**
> "This is a key feature: the system knows that new documents were added AFTER we generated answers. This means the answers might be incomplete - they don't consider the new document. The system automatically marks itself as OUTDATED to signal that we should regenerate answers."

**Go back and regenerate:**
1. Click **Questions** tab
2. Click **"Generate All Answers"** again
3. Wait for generation
4. Go back to **Overview**
5. State is now **ALL_DOCS** again
6. State History shows the full flow:
   - EMPTY → ALL_DOCS → OUTDATED → ALL_DOCS

**Significance:**
> "This demonstrates that the system has correct semantics around document indexing and answer freshness. Without this, you might have stale answers without knowing it."

---

### Step 8: Reset & Clean Slate (1 minute)

**What to do:**
1. On Overview tab
2. In Project Status, click **Reset** button
3. Confirmation dialog appears
4. Read dialog: "Reset entire project? This cannot be undone."
5. Click **OK**
6. Project clears

**What happens:**
- All documents deleted
- Questions cleared
- Answers removed
- State → EMPTY
- State History → empty
- Upload area ready for new files

**Point out:**
- Idempotent operation (safe to click multiple times)
- Complete cleanup (no orphaned data)
- Ready to start fresh

---

## Architecture Highlights

### System Correctness

**Key design decisions visible in demo:**

1. **State Machine** (most important)
   - EMPTY → ALL_DOCS → OUTDATED → ALL_DOCS
   - Prevents serving stale answers
   - Automatically tracked

2. **Document Indexing**
   - Documents split into 500-char chunks
   - BM25 scoring for relevance
   - Fast O(m) search where m = total chunks

3. **Answer Generation**
   - Template-based (simulated AI)
   - Deterministic and auditable
   - Confidence score shows quality
   - Citations show sources

4. **Data Integrity**
   - No data loss between operations
   - Idempotent reset
   - Clear ownership of state

### What's NOT in the demo

These are intentionally simplified for skeleton demo:

- **Real LLM**: Using template instead of Claude
- **Vector Search**: Using BM25 instead of embeddings
- **Persistence**: In-memory only (no database)
- **Multi-user**: Single project at a time
- **Async**: All operations synchronous

---

## Demo Script (Condensed)

**Total time: ~10 minutes**

**1. Launch** (30 sec)
> "This is the Due Diligence Questionnaire Agent. It automatically answers questionnaires by analyzing reference documents."

**2. Upload** (1 min)
> "First, we upload PDFs. The system extracts text, detects the questionnaire, parses questions, and indexes documents. State transitions from EMPTY to ALL_DOCS."

**3. Review Questions** (1 min)
> "The questionnaire parser found 42 questions across multiple sections. Everything's organized and ready."

**4. Generate Answers** (2 min)
> "Now we generate answers. For each question, the system searches the document index, finds relevant chunks, synthesizes an answer, and cites the sources."

**5. Review Answers** (2 min)
> "Each answer includes citations to source documents, a confidence score, and generation timestamp. This makes everything auditable."

**6. State Transitions** (2 min)
> "Key feature: the system tracks state. When we add a new document, it automatically transitions to OUTDATED, signaling that answers might be incomplete. After regenerating, it goes back to ALL_DOCS."

**7. Reset** (1 min)
> "We can clear everything and start fresh with a clean slate."

**Conclusion** (30 sec)
> "The system demonstrates correctness around document indexing, state management, and answer freshness. All operations are transparent and auditable."

---

## Common Questions & Answers

### Q: How does it generate answers?
A: Currently using template-based generation (for demo). In production, this would call Claude or another LLM API with the search results as context.

### Q: How does it find relevant chunks?
A: BM25 text scoring - counts matching terms with TF-IDF weighting. Production version would use semantic embeddings for better results.

### Q: Can it handle large document sets?
A: Current demo is in-memory, limited by RAM. Production would use vector database (Supabase pgvector, Pinecone) for scalability.

### Q: Why track state transitions?
A: Critical for due diligence. You need to know if answers are current with respect to available documents. This prevents using stale answers.

### Q: What happens if upload fails?
A: Failed uploads don't corrupt the project. Invalid files are skipped. Only successfully processed files are indexed.

### Q: Can I export the answers?
A: Not in this demo, but production version would support PDF/Excel export with citations.

### Q: How accurate are the answers?
A: Demo uses templates, so accuracy is limited. Production with real LLM would be much higher quality. Confidence scores indicate reliability.

### Q: Can multiple people use this?
A: Not in this demo - single project at a time. Production would need user authentication and per-user projects.

---

## Files to Have Ready

### Test Documents

Create simple test files:

**test_fund_prospectus.txt** (or PDF):
```
FUND PROSPECTUS

1. Organizational Structure
Our fund is managed by a professional team with over 25 years of combined experience 
in venture capital and private equity. The governance structure includes quarterly 
board meetings with performance reviews.

2. Investment Strategy
We focus on early-stage technology companies with strong market potential. Our 
investment horizon is 10 years with a target return of 3x. We deploy $50-500k per 
round across 20-30 companies per fund.

3. Fee Structure
Management fee: 2% of committed capital per year
Carried interest: 20% of profits above preferred return
Minimum investment: $500k

4. Risk Management
All investments undergo rigorous due diligence. We maintain a diversified portfolio 
across sectors and geographies. Quarterly risk assessments inform portfolio adjustments.
```

**test_questionnaire.txt** (or PDF):
```
ILPA DUE DILIGENCE QUESTIONNAIRE

SECTION A: ORGANIZATIONAL GOVERNANCE

1. What is the organizational structure of the fund?
2. How many partners/managing directors are on the investment committee?
3. What is the background and experience of the lead partners?
4. How long has the fund been in operation?

SECTION B: INVESTMENT STRATEGY & TERMS

5. What is the fund's investment strategy?
6. What is the target investment size per company?
7. What is the investment horizon and exit timeline?
8. What is the target return for this fund?

SECTION C: FEES & EXPENSES

9. What are the management fees?
10. What is the carry arrangement?
11. Are there expense caps or limitations?
12. How are organizational costs handled?

SECTION D: RISK & OPERATIONS

13. How are operational risks managed?
14. What is the portfolio diversification approach?
15. How frequently are investor reports provided?
16. What is the contingency plan for key person departures?
```

---

## Demo Checklist

Before showing:
- [ ] Dev server running
- [ ] No console errors
- [ ] Test files prepared
- [ ] Clear understanding of state machine
- [ ] Know the architecture
- [ ] Can explain confidence scores
- [ ] Can discuss citations

During demo:
- [ ] Show all three tabs
- [ ] Generate answers (watch state change)
- [ ] Review an answer with citations
- [ ] Upload new document (watch → OUTDATED)
- [ ] Regenerate (watch → ALL_DOCS)
- [ ] Reset
- [ ] Total time: ~10 minutes

After demo:
- [ ] Be ready for questions
- [ ] Have documentation ready to reference
- [ ] Can discuss production considerations
- [ ] Can explain limitations (in-memory, templates)

---

## Demo Tips

1. **Pacing**: Go slow on the state transitions - that's the key insight
2. **Emphasis**: Highlight citations - that's how answers are auditable
3. **Questions**: Expect questions about AI quality, accuracy, scaling
4. **Confidence**: Know the architecture, can explain design decisions
5. **Production**: Be clear about what's demo vs. what would be production

---

**Good luck with your demo!**
