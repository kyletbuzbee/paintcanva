# Canva × Paint Hybrid Application - Setup Guide

## Quick Start

### Prerequisites
- Node.js 18+ 
- Bun package manager
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd canva-paint-hybrid
```

2. **Install dependencies**
```bash
bun install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI Models (optional for local development)
NEXT_PUBLIC_U2NET_MODEL_URL=/models/u2net.onnx
NEXT_PUBLIC_CLIP_MODEL_URL=/models/clip.onnx

# External APIs (optional)
NEXT_PUBLIC_UNSPLASH_ACCESS_KEY=your_unsplash_key
NEXT_PUBLIC_PEXELS_API_KEY=your_pexels_key
```

4. **Start development server**
```bash
bun dev
```

5. **Open your browser**
Visit `http://localhost:3000` to see the application.

## Development

### Available Scripts

- `bun dev` - Start development server
- `bun build` - Build for production
- `bun start` - Start production server
- `bun lint` - Run ESLint
- `bun typecheck` - Run TypeScript type checking

### Project Structure

```
src/
├── app/                    # Next.js App Router
├── components/            # Reusable UI components
├── lib/                   # Business logic and utilities
├── hooks/                 # Custom React hooks
├── store/                 # State management (Zustand)
├── services/              # API services
├── types/                 # TypeScript definitions
└── styles/               # Global styles
```

### Adding New Features

1. **Create components in `src/components/`**
2. **Add state management in `src/store/`**
3. **Create services in `src/services/`**
4. **Add type definitions in `src/types/`**
5. **Update the main editor in `src/app/editor/page.tsx`**

### AI Model Setup

For AI features to work, you need ONNX models:

1. **Download models**:
   - U2Net for background removal
   - CLIP for image understanding
   - Style transfer models

2. **Place models in `public/models/`**:
```
public/models/
├── u2net.onnx
├── clip.onnx
└── style-transfer.onnx
```

3. **Update model URLs in `.env.local`**

### Database Setup

1. **Create Supabase project**
2. **Set up tables** (SQL provided in implementation plan)
3. **Configure environment variables**
4. **Enable real-time features for collaboration**

### Testing

```bash
# Run tests (when test suite is added)
bun test

# Run specific test
bun test --testNamePattern="canvas"
```

## Deployment

### Vercel (Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Connect to Vercel**
   - Import your GitHub repository
   - Set environment variables
   - Deploy

3. **Environment variables on Vercel**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

### Docker

```bash
# Build image
docker build -t canva-paint-hybrid .

# Run container
docker run -p 3000:3000 canva-paint-hybrid
```

## Troubleshooting

### Common Issues

1. **Fabric.js canvas not rendering**:
   - Check canvas container has proper dimensions
   - Ensure canvas element is properly mounted

2. **AI models not loading**:
   - Verify model files are in `public/models/`
   - Check CORS settings if loading from external URLs

3. **Collaboration not working**:
   - Ensure WebRTC is supported in browser
   - Check network connectivity

4. **TypeScript errors**:
   - Run `bun typecheck` to identify issues
   - Ensure all dependencies are properly installed

### Performance Optimization

1. **Canvas Performance**:
   - Use virtualization for large numbers of objects
   - Implement object culling for off-screen elements
   - Optimize image loading and caching

2. **AI Model Performance**:
   - Use model streaming for large models
   - Implement caching for model predictions
   - Consider Web Workers for heavy computations

3. **Collaboration Performance**:
   - Implement throttling for frequent updates
   - Use efficient data structures for state synchronization
   - Optimize network usage

## Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature-name`
3. **Make changes and commit**: `git commit -m 'Add feature'`
4. **Push to branch**: `git push origin feature-name`
5. **Submit a pull request**

### Code Style

- Use TypeScript for type safety
- Follow ESLint configuration
- Use functional components
- Implement proper error handling
- Add JSDoc comments for complex functions

### Testing Guidelines

- Write unit tests for business logic
- Add integration tests for API endpoints
- Test canvas operations thoroughly
- Verify AI feature accuracy
- Test collaboration features

## Support

- **Documentation**: Check `IMPLEMENTATION_PLAN.md` for detailed technical documentation
- **Issues**: Report bugs and feature requests on GitHub
- **Community**: Join our Discord for discussions and support

## License

This project is licensed under the MIT License - see the LICENSE file for details.