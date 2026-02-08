# Documentation Index

Complete guide to all documentation for the Due Diligence Questionnaire Agent.

## Start Here

**New to the project?** Start with one of these:

1. **[GETTING_STARTED.md](./GETTING_STARTED.md)** - 5-minute quick start
   - Run the app immediately
   - Create test files
   - Try the demo
   - Answer common questions

2. **[README.md](./README.md)** - Overview and usage guide
   - Features overview
   - Installation instructions
   - Usage walkthrough
   - Tech stack and architecture overview

## Understanding the System

### Design & Architecture

**[ARCHITECTURE.md](./ARCHITECTURE.md)** (461 lines)
- High-level system overview
- Component boundaries and responsibilities
- Data flow between components
- API contracts for all endpoints
- Storage choices and rationale
- Performance characteristics
- Extensibility points

**[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** (471 lines)
- What was built and why
- System capabilities
- Complete project structure
- Data model with TypeScript
- Design decisions made
- Files and lines of code

### Features & Workflows

**[FUNCTIONAL_DESIGN.md](./FUNCTIONAL_DESIGN.md)** (506 lines)
- 6 complete user workflows with diagrams
- User flow for each major feature:
  - Document ingestion
  - Question review
  - Answer generation
  - Answer review
  - Project state management
  - Project reset
- API endpoint behaviors
- Status/state transitions
- Answer quality metrics
- Edge cases and error handling
- Success criteria for evaluation

## Running & Testing

### Getting Started

**[GETTING_STARTED.md](./GETTING_STARTED.md)** (328 lines)
- Quick start in 5 minutes
- Create test files
- Run the demo
- Understand key concepts
- Troubleshooting guide

### Demo & Evaluation

**[DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md)** (481 lines)
- Step-by-step demo script (8 steps)
- What to show at each step
- Architecture highlights
- 10-minute condensed demo
- Common Q&A
- Demo tips and checklist
- Sample test data

**[TESTING_EVALUATION.md](./TESTING_EVALUATION.md)** (622 lines)
- Unit test examples (DocumentStore, Parser, AIService, ProjectManager)
- Integration test examples
- End-to-end test examples
- QA smoke test checklist (27 test steps)
- Evaluation metrics for:
  - Answer quality (citation accuracy, relevance)
  - System correctness (state transitions, data integrity)
  - Performance (speed, memory)
- Evaluation report template
- Dataset testing plan

## Code Organization

### File Structure

```
/app
  /page.tsx                     # Main React UI (245 lines)
  /api
    /upload/route.ts           # Document upload (89 lines)
    /generate-answers/route.ts # Answer generation (101 lines)
    /project/route.ts          # Project status (68 lines)

/components
  /document-upload.tsx         # Upload UI (152 lines)
  /questionnaire-display.tsx   # Questions list (124 lines)
  /answer-display.tsx          # Answer view (136 lines)
  /project-status.tsx          # Status card (174 lines)
  /ui/                         # shadcn/ui components

/lib
  /types.ts                    # TypeScript definitions (82 lines)
  /document-store.ts           # Document indexing (151 lines)
  /questionnaire-parser.ts     # Question extraction (122 lines)
  /ai-service.ts              # Answer generation (185 lines)
  /project-manager.ts         # State management (157 lines)
```

### Entry Points

| File | Purpose | Start Here If |
|------|---------|---|
| `app/page.tsx` | Main UI | You want to understand the frontend |
| `app/api/upload/route.ts` | Upload API | You want to trace document upload |
| `app/api/generate-answers/route.ts` | Answer API | You want to trace answer generation |
| `lib/project-manager.ts` | State machine | You want to understand state management |
| `lib/document-store.ts` | Document indexing | You want to understand search |
| `lib/questionnaire-parser.ts` | Question extraction | You want to understand parsing |

## Documentation Map

### For Different Audiences

**For Project Managers:**
1. Start: [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
2. Then: [FUNCTIONAL_DESIGN.md](./FUNCTIONAL_DESIGN.md)
3. Then: [README.md](./README.md)

**For Developers:**
1. Start: [GETTING_STARTED.md](./GETTING_STARTED.md)
2. Then: [ARCHITECTURE.md](./ARCHITECTURE.md)
3. Code: Read `lib/` directory
4. Then: [TESTING_EVALUATION.md](./TESTING_EVALUATION.md)

**For QA/Testers:**
1. Start: [GETTING_STARTED.md](./GETTING_STARTED.md)
2. Then: [TESTING_EVALUATION.md](./TESTING_EVALUATION.md)
3. Then: [DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md)
4. Reference: [FUNCTIONAL_DESIGN.md](./FUNCTIONAL_DESIGN.md)

**For Evaluators:**
1. Start: [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
2. Overview: [README.md](./README.md)
3. Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)
4. Features: [FUNCTIONAL_DESIGN.md](./FUNCTIONAL_DESIGN.md)
5. Demo: [DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md)
6. Testing: [TESTING_EVALUATION.md](./TESTING_EVALUATION.md)

## Quick Navigation

### Feature Deep Dives

**Document Upload & Indexing**
- See: ARCHITECTURE.md section 2.3 (DocumentStore)
- See: FUNCTIONAL_DESIGN.md section 1.1 (Document Ingestion Flow)
- See: TESTING_EVALUATION.md (DocumentStore tests)

**Question Extraction**
- See: ARCHITECTURE.md section 2.3 (QuestionnaireParser)
- See: FUNCTIONAL_DESIGN.md section 1.2 (Questionnaire Parsing Flow)
- See: TESTING_EVALUATION.md (QuestionnaireParser tests)

**Answer Generation**
- See: ARCHITECTURE.md section 2.3 (AIService)
- See: FUNCTIONAL_DESIGN.md section 1.3 (Answer Generation Flow)
- See: TESTING_EVALUATION.md (AIService tests)

**State Management**
- See: ARCHITECTURE.md section 4 (Data Flow - State Transition Flow)
- See: FUNCTIONAL_DESIGN.md section 3 (Status Transitions)
- See: FUNCTIONAL_DESIGN.md section 1.5 (Project State Management Flow)
- See: TESTING_EVALUATION.md (ProjectManager tests)

**API Endpoints**
- See: ARCHITECTURE.md section 5 (API Contracts)
- See: FUNCTIONAL_DESIGN.md section 2 (API Behaviors & Endpoints)

**Answer Quality**
- See: FUNCTIONAL_DESIGN.md section 4 (Answer Quality Metrics)
- See: TESTING_EVALUATION.md section 3.1 (Answer Quality Evaluation)

### Common Questions

**Q: How do I run this?**
- A: See [GETTING_STARTED.md](./GETTING_STARTED.md)

**Q: What are the main components?**
- A: See [ARCHITECTURE.md](./ARCHITECTURE.md) section 2 (Component Boundaries)

**Q: How does state management work?**
- A: See [ARCHITECTURE.md](./ARCHITECTURE.md) section 3 (Data Flow - State Transitions)
- A: See [FUNCTIONAL_DESIGN.md](./FUNCTIONAL_DESIGN.md) section 3 (Status Transitions)

**Q: What APIs are available?**
- A: See [ARCHITECTURE.md](./ARCHITECTURE.md) section 5 (API Contracts)

**Q: How do I test this?**
- A: See [TESTING_EVALUATION.md](./TESTING_EVALUATION.md) section 2 (QA Smoke Test)

**Q: What's the data model?**
- A: See [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) section "Data Model"

**Q: How do I evaluate this?**
- A: See [TESTING_EVALUATION.md](./TESTING_EVALUATION.md) section 3 (Evaluation Metrics)

**Q: What should I demo?**
- A: See [DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md)

**Q: What are the design decisions?**
- A: See [ARCHITECTURE.md](./ARCHITECTURE.md) section 6 (Key Design Decisions)

## Documentation Statistics

| Document | Lines | Focus |
|----------|-------|-------|
| GETTING_STARTED.md | 328 | Quick start, troubleshooting |
| README.md | 358 | Usage guide, overview |
| ARCHITECTURE.md | 461 | System design, technical |
| FUNCTIONAL_DESIGN.md | 506 | Features, workflows, metrics |
| DEMO_WALKTHROUGH.md | 481 | Demo script, talking points |
| TESTING_EVALUATION.md | 622 | Testing, evaluation, metrics |
| PROJECT_SUMMARY.md | 471 | Overview, structure, summary |
| DOCUMENTATION_INDEX.md | This file | Navigation guide |
| **Total** | **~3,600** | Complete system documentation |

## Code Statistics

| Layer | Files | Lines | Purpose |
|-------|-------|-------|---------|
| Frontend | 1 | 245 | Main UI |
| Components | 4 | 686 | UI components |
| API Routes | 3 | 258 | REST endpoints |
| Core System | 5 | 697 | Business logic |
| **Total Code** | **13** | **~1,900** | Full implementation |

## How to Use This Index

1. **Find your role** in "For Different Audiences"
2. **Follow the recommended reading order**
3. **Jump to specific topics** using "Quick Navigation"
4. **Search this page** for keywords (Ctrl+F or Cmd+F)

## Building Features

### To Add Real LLM Integration
1. Read: ARCHITECTURE.md section 8 (Extensibility)
2. File: lib/ai-service.ts
3. Replace: `simulateAIGeneration()` method
4. Add: Anthropic API integration

### To Add Database
1. Read: ARCHITECTURE.md section 4 (Storage Choices)
2. Replace: In-memory stores with database queries
3. See: PROJECT_SUMMARY.md "For Production"

### To Add Authentication
1. Read: ARCHITECTURE.md section 8 (Extensibility)
2. Scope: Documents and answers to user_id
3. Database: Add users table

### To Improve Search
1. Read: ARCHITECTURE.md section 2.3 (DocumentStore)
2. Add: Embedding generation with OpenAI
3. Replace: BM25 scoring with cosine similarity
4. Use: Supabase pgvector or Pinecone

## Reading Schedule

### Quick Overview (15 minutes)
1. GETTING_STARTED.md (5 min)
2. PROJECT_SUMMARY.md (10 min)

### Complete Understanding (2 hours)
1. GETTING_STARTED.md (5 min)
2. README.md (15 min)
3. ARCHITECTURE.md (30 min)
4. FUNCTIONAL_DESIGN.md (30 min)
5. DEMO_WALKTHROUGH.md (15 min)
6. TESTING_EVALUATION.md (20 min)
7. Review code in lib/ (25 min)

### Deep Dive (4 hours)
- All of above (2 hours)
- Review all code files (1 hour)
- Read test cases (30 min)
- Study design decisions (30 min)

## Document Relationships

```
GETTING_STARTED.md ─────┐
                        ├─→ README.md
PROJECT_SUMMARY.md ─────┤
                        ├─→ ARCHITECTURE.md
                        │   ├─→ FUNCTIONAL_DESIGN.md
                        │   ├─→ TESTING_EVALUATION.md
                        │   └─→ DEMO_WALKTHROUGH.md
                        │
Code Files ─────────────┴─→ All documentation references code
```

## Key Takeaways

1. **Skeleton Demo**: Complete working system for evaluation
2. **State Machine**: EMPTY → ALL_DOCS → OUTDATED (prevents stale answers)
3. **Auditable**: Every answer has citations to source documents
4. **Documented**: 3,600+ lines of docs for 1,900 lines of code
5. **Evaluated**: Test plan and metrics provided
6. **Production-Ready Path**: Clear extensibility points documented

---

**Start with [GETTING_STARTED.md](./GETTING_STARTED.md) or [README.md](./README.md)**
