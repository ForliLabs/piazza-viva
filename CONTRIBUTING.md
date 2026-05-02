# Contributing to PiazzaViva

Grazie per il tuo interesse nel contribuire a PiazzaViva! 🎉

## Development Setup

```bash
# Clone the repo
git clone https://github.com/forli/piazza-viva.git
cd piazza-viva

# Install dependencies
npm ci

# Generate Prisma client
npx prisma generate

# Create local database
npx prisma db push

# Seed with sample data
npx tsx prisma/seed.ts

# Start dev server
npm run dev
```

## Code Style

- **TypeScript**: Strict mode, no `any` types
- **React**: Server Components by default, `"use client"` only when needed
- **Styling**: Tailwind CSS with `cn()` utility (clsx + tailwind-merge)
- **Naming**: Italian for user-facing text, English for code
- **API Routes**: Return `Response.json()`, always handle errors
- **Lib Modules**: Pure business logic, import `prisma` from `@/lib/db`

## Testing

```bash
# Run unit tests
npm run test:run

# Run with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Type check
npm run typecheck
```

### Test Requirements
- All new lib modules must have unit tests
- Tests go in `tests/unit/` matching the module name
- Use Vitest `describe`/`it`/`expect` pattern
- Mock database calls when testing pure logic

## Pull Request Process

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes with tests
3. Run `npm run test:run && npm run lint && npm run typecheck`
4. Open a PR with a clear description
5. Wait for CI to pass

## Architecture Decisions

- **Database**: Prisma with LibSQL adapter for SQLite (dev) and Turso (prod) compatibility
- **Auth**: Session-based with httpOnly cookies, PBKDF2 password hashing
- **Payments**: Stripe Connect Express for marketplace model
- **i18n**: Italian-first, English secondary. Translation files in `src/lib/i18n/`
- **Security**: Rate limiting in middleware, input validation via `src/lib/validation.ts`

## Project Structure

See [README.md](./README.md) for the full project structure.

## Questions?

Open an issue or reach out to the maintainers.
