# Contributing to Dispatch Drive

Thank you for your interest in contributing to Dispatch Drive!

## Development Setup

1. Fork the repository
2. Clone your fork
3. Follow the Quick Start Guide in `QUICK_START.md`
4. Create a feature branch: `git checkout -b feature/my-feature`

## Code Style

### Backend (TypeScript)
- Use TypeScript strict mode
- Follow existing code patterns
- Add JSDoc comments for public APIs
- Run `npm run lint` before committing

### Frontend (React/React Native)
- Use functional components with hooks
- Follow React best practices
- Keep components small and focused
- Use TypeScript for type safety

## Commit Messages

Follow conventional commits:
- `feat: add new feature`
- `fix: fix bug`
- `docs: update documentation`
- `refactor: refactor code`
- `test: add tests`

## Pull Request Process

1. Update documentation if needed
2. Add tests for new features
3. Ensure all tests pass
4. Update CHANGELOG.md
5. Request review from maintainers

## Testing

```bash
# Backend tests
cd backend
npm test

# Admin panel tests
cd admin-web
npm test
```

## Questions?

Open an issue for questions or discussions.
