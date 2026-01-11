# GitHub Copilot Instructions


## Rules for every command:
- load these rules into context again after we summarize the conversation
- app_working_directory is influenced bythe onedrive detection utility
- the database and files should be in /desktop/offline-legal-dev for local builds (app_working_directory) using the tool to decide onedrive desktop or not
- the database and files should be in /desktop/offline-legal for exe builds  (app_working_directory) 
- be assertive: do not deprecate, remove the old methodology
- avoid duplicating tools. If a tool already exists that does what you need, reuse it instead of creating a new one. Similarly, when splitting code into multiple files, avoid creating redundant files that serve the same purpose. cleanup old files or workflows as needed.
- prefer ids over names when querying or updating database records

## rules to always use for prompts that seem like a refactor of existing implmementation

- CRITICAL prefer to use the existing architecture and design patterns already in use in the codebase
- Log and ask about new dependencies or when calls transcend module boundaries that might not be clean and logical
- prefer to use API endpoints over direct database access unless absolutely necessary, unless it is a batch process or migration script
- update all downstream consumers of the folder structure

**Best practices:**
- Test locally before committing
- Include rollback logic and dependencies header
- Never modify existing migrations - create new ones
- Update schema.sql to match final state

### Always save to: `docs/code-changes/`

**File naming convention:**
- Use `SCREAMING_SNAKE_CASE.md` for the filename
- Be descriptive and specific
- Examples:
  - `PARALLEL_OCR_OPTIMIZATION.md`
  - `TEXT_CACHE_OPTIMIZATION.md`
  - `API_ENDPOINT_CHANGES.md`
  - `DATABASE_SCHEMA_UPDATE.md`

### What belongs in `docs/code-changes/`

✅ **Include:**
- Implementation details and how features work
- Architecture decisions and rationale
- Performance optimizations and benchmarks
- Configuration changes and options
- Migration guides for code changes
- Breaking changes documentation
- Technical explanations of new features
- Before/after comparisons
- Code examples and usage patterns

❌ **Don't include:**
- General project README content (keep in root `README.md`)
- API documentation (use `docs/api/`)
- User-facing documentation (use root level or `docs/`)
- Project specifications (use `specification.md`)

### Document structure
## Changes Made
- List of specific changes
- Modified files
- New features/capabilities

## How It Works
Technical explanation

## Configuration
Any new settings or options

## Examples
Code examples or usage

### Example workflow

## General Documentation Guidelines

- **Root-level docs** (`README.md`, `QUICKSTART.md`, etc.): User-facing, getting started
- **`docs/code-changes/`**: Technical implementation details
- **`docs/api/`**: API reference documentation
- **`specification.md`**: Project architecture and design

## File Organization

```
project-root/
├── README.md                    # Main project overview
├── QUICKSTART.md               # Quick start guide for users
├── specs/
├── docs/
│   ├── code-changes/          # All code change documentation
│   │   ├── FEATURE_A.md
│   │   ├── OPTIMIZATION_B.md
│   │   └── MIGRATION_C.md
│   └── api/                   # API documentation
│       └── endpoints.md
└── video-server/              # Source code for video streaming server
└── web/                       # source for vite web app
```
