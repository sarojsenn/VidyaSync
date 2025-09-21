# Contributing to VidyaSync

Thank you for considering contributing to VidyaSync! This document outlines the guidelines for contributing to the project.

## Code of Conduct

By participating in this project, you agree to abide by its terms.

## How Can I Contribute?

### Reporting Bugs

- Check if the bug has already been reported
- Use the bug report template
- Include as many details as possible

### Suggesting Features

- Check if the feature has already been suggested
- Use the feature request template
- Explain why this feature would be useful to most VidyaSync users

### Pull Requests

1. Fork the repository
2. Create a new branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## Development Setup

1. Clone your fork of the repository
2. Install dependencies with `npm install`
3. For the Python biometric system:
   - Navigate to `Bimetric/Bio_Metric/`
   - Install Python requirements with `pip install -r requirements.txt`
   - Run the setup script: Windows (`install.bat`) or macOS/Linux (`./install.sh`)
4. Start the development server with `npm run dev`

## Project Structure

- `/src` - React frontend code
- `/server` - Express backend code
- `/Bimetric` - OpenCV facial recognition system

## Style Guidelines

### JavaScript/React

- Use ES6+ features
- Follow the existing code style
- Include JSDoc comments for functions

### Python

- Follow PEP 8 style guide
- Include docstrings for functions and classes

## Testing

- Write tests for new features
- Ensure existing tests pass before submitting a PR

## Documentation

- Update README.md with details of changes to the interface
- Update docstrings/comments if behavior or return values change

## Questions?

Feel free to contact the project maintainers if you have any questions.