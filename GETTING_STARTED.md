# Getting Started with Due Diligence Questionnaire Agent

Welcome! This guide gets you up and running in 5 minutes.

## Quick Start (5 minutes)

### 1. Start the Dev Server
```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`

### 2. Open in Browser
Visit [http://localhost:3000](http://localhost:3000)

You should see:
- Header: "Due Diligence Agent"
- Three tabs: Overview, Questions, Answers
- Upload interface ready

### 3. Create Test Files

Create a file called `test_documents.txt`:

```
FUND PROSPECTUS

Section 1: Organization
The fund is managed by a professional team with 20+ years of experience.
Our governance includes quarterly board meetings and annual audits.

Section 2: Strategy  
We invest in early-stage technology companies with significant market potential.
Our investment horizon is 7-10 years with a target return of 3-5x.
Portfolio companies receive $100k-$2M per round.

Section 3: Fees
Management fee: 2% of committed capital annually
Carried interest: 20% of profits above preferred return
Minimum investment: $250,000

Section 4: Risk Management
All investments undergo rigorous due diligence before commitment.
We diversify across 15-20 companies per fund.
Quarterly monitoring includes financial metrics and operational updates.
```

Create another file called `test_questionnaire.txt`:

```
1. What is the organizational structure of the fund?
2. How many years of investment experience does the team have?
3. What is the fund's investment strategy?
4. What is the target return and investment horizon?
5. What are the management fees?
6. What is the carry/performance fee arrangement?
7. How are operational risks managed?
8. What is the typical portfolio company count?
```

### 4. Upload Documents

1. Click the upload area
2. Select both test files
3. Click "Upload 2 File(s)"
4. See success message: "✓ Uploaded 2 document(s), Questionnaire parsed: 8 questions"

### 5. Generate Answers

1. Click **Questions** tab
2. See all 8 questions listed
3. Click **"Generate All Answers"** button
4. Wait 2-3 seconds
5. Auto-switch to **Answers** tab
6. Click questions to see generated answers with citations

### 6. Review Answers

For each answer you'll see:
- **Answer text** (AI-generated based on documents)
- **Confidence score** (High/Medium/Low %)
- **Citations** with source documents and relevance %

Done! You've completed the full demo workflow.

## Understanding the System

### What Just Happened

**Step 1: Upload**
- Documents extracted to text
- Content split into 500-char chunks
- Chunks indexed for fast searching
- Questionnaire automatically detected and parsed
- Project state: EMPTY → ALL_DOCS

**Step 2: Questions**
- Questions extracted from questionnaire
- Organized by number
- Ready for answering

**Step 3: Generate**
- For each question:
  - Search document index for relevant chunks
  - Score chunks for relevance
  - Generate answer text
  - Extract citations (references to source chunks)
  - Compute confidence score (60-95%)
- All answers stored and displayed

**Step 4: Review**
- View answers with citations
- Check confidence levels
- See source documents

## Key Concepts

### State Machine

```
START (EMPTY - no documents)
  ↓
Upload documents
  ↓
State: ALL_DOCS (documents indexed, ready for answers)
  ↓
Generate answers
  ↓
State: ALL_DOCS (answers current)
  ↓
Upload more documents
  ↓
State: OUTDATED (new docs added, answers may be incomplete)
  ↓
Generate answers again
  ↓
State: ALL_DOCS (back to current)
```

**Why it matters**: The system knows when answers are outdated. You won't accidentally use incomplete answers.

### Confidence Score

Each answer has a confidence score (60-95%):
- **80+**: High confidence (multiple good sources)
- **60-79**: Medium confidence (adequate sources)
- **<60**: Low confidence (minimal sources)

Based on:
- Number of relevant document chunks (more = higher confidence)
- Length of answer text (longer = more complete)
- Quality of citations

### Citations

Every answer includes citations showing:
- **Source document** (filename)
- **Text excerpt** (150 character preview)
- **Relevance score** (0-100% match)

This makes answers auditable - you can verify claims by checking sources.

## Project Structure

### Frontend
- **app/page.tsx** - Main UI with three tabs (Overview, Questions, Answers)
- **components/** - React components for upload, questions, answers

### Backend
- **app/api/upload** - Document upload endpoint
- **app/api/generate-answers** - Answer generation endpoint  
- **app/api/project** - Project status endpoint

### Core System
- **lib/document-store.ts** - Document indexing
- **lib/questionnaire-parser.ts** - Question extraction
- **lib/ai-service.ts** - Answer generation
- **lib/project-manager.ts** - State management
- **lib/types.ts** - TypeScript definitions

## Next Steps

### To Understand Better

1. **Quick overview** (5 min): README.md
2. **System design** (15 min): ARCHITECTURE.md
3. **How features work** (15 min): FUNCTIONAL_DESIGN.md
4. **Demo walkthrough** (10 min): DEMO_WALKTHROUGH.md
5. **Testing guide** (20 min): TESTING_EVALUATION.md

### To Experiment

Try these with the demo:

1. **Upload different documents**
   - Update test files with different content
   - See how answer quality changes

2. **Review state transitions**
   - Check Project Status on Overview tab
   - Upload new document and watch state change to OUTDATED
   - Generate answers again and watch state change back to ALL_DOCS

3. **Check citation accuracy**
   - Read an answer and its citations
   - Look back at source document
   - Verify the citation matches

4. **Test answer quality**
   - Does the answer address the question?
   - Do citations support the answer?
   - Is the confidence score reasonable?

5. **Reset and start over**
   - Click Reset button in Project Status
   - Confirm the clear
   - Start fresh with new documents

## Common Questions

### Q: How are answers generated?
A: Template-based synthesis (for demo). The system searches the index for relevant chunks, builds an answer from templates, and cites the sources. Production would use Claude or another LLM.

### Q: How does it find relevant documents?
A: BM25 text search - counts matching keywords. Production would use semantic embeddings (pgvector, Pinecone) for better results.

### Q: Why does it matter when state becomes OUTDATED?
A: Because it signals that answers may be incomplete. If new documents added, existing answers don't include information from those docs. The system helps you know when to regenerate.

### Q: Where is data stored?
A: In-memory (RAM) for this demo. Data is lost when server restarts. Production would use PostgreSQL.

### Q: Can multiple people use this?
A: No, this demo has a single project. Production would have user authentication and per-user projects.

### Q: How do I run tests?
A: See TESTING_EVALUATION.md for test examples and checklist. Tests aren't automated yet - they're provided as examples.

## Troubleshooting

### App won't load
- Make sure dev server is running: `npm run dev`
- Check http://localhost:3000 is open
- Check browser console for errors (F12)

### Upload fails
- Check file format (PDF or TXT only)
- File must be readable text
- Check browser console for error details

### No answers generated
- Make sure documents are uploaded first
- Make sure state is ALL_DOCS
- Check browser console for errors
- Try uploading simpler test files

### State doesn't change
- State transitions happen automatically
- EMPTY → ALL_DOCS when you upload documents
- ALL_DOCS → OUTDATED when you upload more documents after generating answers
- Check Project Status card to see current state

## Getting Help

### Documentation Files
- **README.md** - Quick start and usage guide
- **ARCHITECTURE.md** - System design and technical details (461 lines)
- **FUNCTIONAL_DESIGN.md** - Features and user workflows (506 lines)
- **TESTING_EVALUATION.md** - Testing and evaluation guide (622 lines)
- **DEMO_WALKTHROUGH.md** - Step-by-step demo script (481 lines)
- **PROJECT_SUMMARY.md** - Overview of what was built

### Code Navigation
1. Start with `app/page.tsx` to see the UI
2. Check `lib/project-manager.ts` to understand state machine
3. Read `lib/document-store.ts` to understand indexing
4. Review `app/api/generate-answers/route.ts` to see answer generation

### Console Logs
- Open browser DevTools (F12)
- Check Console tab for debug messages
- Log messages start with `[v0]` for easy filtering

## What's Next

### To Use in Production
1. Replace template-based answers with real LLM (Anthropic Claude)
2. Add PostgreSQL database for persistence
3. Add user authentication
4. Deploy to Vercel

### To Improve Quality
1. Add semantic search with embeddings
2. Implement answer fact-checking
3. Add answer versioning
4. Enable answer feedback and retraining

### To Extend Features
1. Custom questionnaire templates
2. Export to PDF/Excel
3. Collaboration and sharing
4. Audit logging
5. Monitoring and analytics

---

## Quick Reference

| Task | How To |
|------|--------|
| Start app | `npm run dev` then open http://localhost:3000 |
| Upload documents | Click upload area, select files, click Upload |
| View questions | Click "Questions" tab |
| Generate answers | Click "Generate All Answers" button |
| Review answers | Click "Answers" tab, click questions |
| Check project state | Look at "Project Status" card on Overview |
| Reset everything | Click Reset button and confirm |
| Read docs | See documentation files in root directory |
| Debug issues | Open browser console (F12) |

---

**Ready to go!** Click the upload area and try it out.

For detailed information, see the documentation files in the project root.
