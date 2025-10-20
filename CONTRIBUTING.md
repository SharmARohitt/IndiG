# Contributing to IndiG

Thank you for your interest in contributing to IndiG! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/indig/platform/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, browser, etc.)

### Suggesting Features

1. Check existing feature requests
2. Create a new issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Potential implementation approach
   - Any relevant mockups or examples

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/your-username/indig.git
   cd indig
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the coding standards below
   - Write tests for new features
   - Update documentation as needed

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add new feature description"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Provide clear description of changes
   - Reference any related issues
   - Ensure all tests pass
   - Request review from maintainers

## Development Setup

### Prerequisites
- Node.js >= 18.x
- MongoDB >= 6.0
- Clarinet >= 1.7.0

### Installation

```bash
# Install all dependencies
npm run install:all

# Setup environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start development servers
npm run dev
```

## Coding Standards

### JavaScript/TypeScript

- Use ES6+ features
- Follow Airbnb style guide
- Use meaningful variable names
- Add JSDoc comments for functions
- Keep functions small and focused

```javascript
/**
 * Generate cultural story for artwork
 * @param {Object} params - Story parameters
 * @param {string} params.tribe - Artist's tribe
 * @param {string} params.region - Geographic region
 * @returns {Promise<Object>} Generated story data
 */
async function generateCulturalStory({ tribe, region }) {
  // Implementation
}
```

### Clarity (Smart Contracts)

- Follow Clarity best practices
- Use descriptive function names
- Add comments for complex logic
- Include error codes with descriptions
- Write comprehensive tests

```clarity
;; Mint new artwork NFT
;; @param uri: IPFS metadata URI
;; @param tribe: Artist's indigenous tribe
;; @returns: Token ID on success
(define-public (mint-artwork (uri (string-ascii 256)) (tribe (string-ascii 64)))
  ;; Implementation
)
```

### React Components

- Use functional components with hooks
- Keep components small and reusable
- Use PropTypes or TypeScript for props
- Follow component file structure:

```jsx
// Imports
import { useState } from 'react';
import PropTypes from 'prop-types';

// Component
const MyComponent = ({ prop1, prop2 }) => {
  // Hooks
  const [state, setState] = useState(null);
  
  // Event handlers
  const handleClick = () => {
    // Logic
  };
  
  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

// PropTypes
MyComponent.propTypes = {
  prop1: PropTypes.string.isRequired,
  prop2: PropTypes.number,
};

export default MyComponent;
```

## Testing

### Smart Contract Tests

```bash
cd contracts
clarinet test
```

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### E2E Tests

```bash
npm run test:e2e
```

## Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(nft): add dynamic evolution system
fix(api): resolve IPFS upload timeout
docs(readme): update installation instructions
```

## Documentation

- Update README.md for user-facing changes
- Update ARCHITECTURE.md for system changes
- Add JSDoc/comments for complex code
- Include examples in documentation

## Review Process

1. **Automated Checks**
   - Linting passes
   - Tests pass
   - Build succeeds

2. **Code Review**
   - At least one maintainer approval
   - Address all review comments
   - Ensure CI/CD passes

3. **Merge**
   - Squash and merge for clean history
   - Delete feature branch after merge

## Community

- **Discord**: Join our [Discord server](https://discord.gg/indig)
- **Twitter**: Follow [@IndiGArt](https://twitter.com/indigart)
- **Email**: hello@indig.art

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Eligible for INDG token rewards (for significant contributions)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to:
- Open a discussion on GitHub
- Ask in Discord
- Email the maintainers

Thank you for contributing to IndiG! 🎨✨
