# Contributing to Canva × Paint Hybrid Editor

Thank you for considering contributing to our project! This document provides guidelines and instructions for contributing.

## 🤝 How to Contribute

### 1. Before You Start

- **Read this document** thoroughly
- **Check existing issues** to avoid duplicates
- **Discuss major changes** in issues before implementing

### 2. Development Setup

Follow the [Setup Guide](SETUP.md) to get your development environment ready.

### 3. Code Style

We use the following tools for code quality:

- **ESLint** for JavaScript/TypeScript linting
- **Prettier** for code formatting
- **TypeScript** for type safety

Run these commands to ensure your code meets our standards:

```bash
bun lint          # Run ESLint
bun typecheck     # Run TypeScript checks
bun format        # Format code with Prettier (if configured)
```

### 4. Git Workflow

1. **Fork** the repository
2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make changes** and commit:
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```
4. **Push** to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Create a Pull Request** with a clear description

### 5. Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>: <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat: add AI-powered background removal
fix: resolve canvas rendering performance issue
docs: update API documentation
```

## 🚀 Submitting Changes

### Pull Request Guidelines

1. **Clear title** that describes the change
2. **Detailed description** of what the PR does
3. **Related issues** (if any) referenced
4. **Screenshots** for UI changes
5. **Test plan** for significant changes

### Review Process

- **Code review** by maintainers
- **CI/CD checks** must pass
- **Tests** should be included for new features
- **Documentation** updates for user-facing changes

## 📝 Development Guidelines

### Code Organization

- **Components**: `src/components/`
- **Business Logic**: `src/lib/`
- **State Management**: `src/store/`
- **API Services**: `src/services/`
- **Type Definitions**: `src/types/`

### Component Guidelines

1. **Use functional components** with hooks
2. **TypeScript** for all new components
3. **Props interfaces** should be well-defined
4. **Error boundaries** for error-prone components
5. **Accessibility** considerations (ARIA labels, keyboard navigation)

### State Management

- Use **Zustand** for global state
- Keep state minimal and focused
- Use selectors to optimize re-renders
- Document state structure and actions

### API Integration

- Use **Supabase** for database operations
- Implement proper error handling
- Use TypeScript interfaces for API responses
- Add loading and error states

### Testing

- **Unit tests** for business logic
- **Integration tests** for API endpoints
- **E2E tests** for critical user flows
- Use **Jest** and **React Testing Library**

## 🎨 Design Guidelines

### UI/UX Principles

1. **Consistency**: Follow existing design patterns
2. **Accessibility**: WCAG 2.1 AA compliance
3. **Performance**: Optimize for fast rendering
4. **Responsiveness**: Mobile-first approach

### Color and Typography

- Use **Tailwind CSS** utility classes
- Follow the existing color scheme
- Maintain consistent spacing and typography

## 🐛 Bug Reports

### Before Reporting a Bug

1. **Check existing issues**
2. **Update to latest version**
3. **Try to reproduce** in a minimal environment

### Bug Report Template

```markdown
**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment info**
- OS: [e.g. macOS, Windows, Linux]
- Browser: [e.g. chrome, safari]
- Version: [e.g. 22]

**Additional context**
Add any other context about the problem here.
```

## 🚀 Feature Requests

### Before Requesting a Feature

1. **Search existing issues** and discussions
2. **Check the roadmap** in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
3. **Consider if it fits** the project scope

### Feature Request Template

```markdown
**Is your feature request related to a problem? Please describe.**
A clear and concise description of what the problem is. Ex. I'm always frustrated when [...]

**Describe the solution you'd like**
A clear and concise description of what you want to happen.

**Describe alternatives you've considered**
A clear and concise description of any alternative solutions or features you've considered.

**Additional context**
Add any other context or screenshots about the feature request here.
```

## 📚 Documentation

### When to Update Documentation

- New features or APIs
- Breaking changes
- Configuration changes
- Migration guides

### Documentation Standards

- Use **Markdown** for documentation files
- Include **code examples** where appropriate
- Keep documentation **up-to-date** with code changes
- Use **clear and concise** language

## 🔒 Security

### Security Guidelines

- **Report security vulnerabilities** privately
- **Never commit** secrets or API keys
- **Use environment variables** for sensitive data
- **Follow secure coding practices**

### Security Reporting

To report a security vulnerability, please contact us directly at [security@canvapaint.com](mailto:security@canvapaint.com) instead of creating a public issue.

## 🤝 Code of Conduct

We are committed to providing a welcoming and inclusive environment for all contributors. Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## 🙏 Recognition

Contributors will be recognized in:
- **README.md** contributors section
- **Release notes** for significant contributions
- **Special recognition** for major features or bug fixes

## 📞 Questions?

- **General questions**: Create a [GitHub Discussion](https://github.com/your-repo/canva-paint-hybrid/discussions)
- **Bug reports**: [GitHub Issues](https://github.com/your-repo/canva-paint-hybrid/issues)
- **Feature requests**: [GitHub Issues](https://github.com/your-repo/canva-paint-hybrid/issues)
- **Community chat**: [Discord](https://discord.gg/your-invite)

Thank you for contributing to Canva × Paint Hybrid Editor! 🎉