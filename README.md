# Canva × Paint Hybrid Editor

A revolutionary web application that combines the drag-and-drop template flexibility of Canva with the pixel-level raster editing precision of Microsoft Paint.

## 🚀 Features

### 🧠 AI-First Editing Layer
- **Auto-detect objects** and convert them to editable layers
- **Smart intent-based editing** ("make this more vibrant," "align these evenly")
- **AI brush** that switches between pixel, vector, and pattern modes automatically

### 🧩 Modular Workspace Profiles
- **Designer Mode**: Canva-like templates and drag-and-drop
- **Artist Mode**: Paint-like pixel precision
- **Brand Mode**: Locked brand kits and reusable components
- **Developer Mode**: Export to SVG, CSS, JSON design tokens

### ⚡ Real-Time Collaboration
- **Multi-cursor editing** with live user presence
- **Comment threads** and annotation tools
- **Version history** with visual diffs

### 🎛️ Procedural Tools
- **Pattern generator** for geometric and organic patterns
- **Texture generator** with noise-based algorithms
- **Color harmony engine** using color theory
- **Layout generator** with responsive design suggestions

### 🗂️ Asset Intelligence
- **Auto-tagging** using CLIP model for image understanding
- **Similar asset suggestions** based on visual similarity
- **Smart font/color matching** for design consistency
- **Auto-organized folders** with intelligent categorization

### 🔌 Plugin Ecosystem
- **Custom brushes** and tool extensions
- **Custom templates** and asset libraries
- **AI models** and export formats
- **Automation scripts** for repetitive tasks

### 📱 Cross-Device Continuity
- **Desktop to mobile** seamless experience
- **Offline editing** with cloud sync
- **Cloud rendering** for heavy computational tasks

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **React**: 19.1.0
- **Canvas Engine**: Fabric.js (vector) + Pixi.js (raster)
- **State Management**: Zustand
- **Database**: Supabase (free tier)
- **AI**: ONNX models in-browser
- **Collaboration**: Yjs (CRDT)
- **Styling**: Tailwind CSS v4
- **Package Manager**: Bun

## 📦 Installation

### Prerequisites
- Node.js 18+
- Bun package manager
- Git

### Quick Start

1. **Clone and install**
```bash
git clone <repository-url>
cd canva-paint-hybrid
bun install
```

2. **Environment setup**
```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

3. **Start development**
```bash
bun dev
```

4. **Open browser**
Visit `http://localhost:3000`

For detailed setup instructions, see [SETUP.md](./SETUP.md).

## 🎨 Usage

### Basic Editing
1. **Select tools** from the left toolbar
2. **Edit properties** in the right sidebar
3. **Manage layers** in the bottom panel
4. **Switch workspace modes** for different workflows

### AI Features
1. **Object Detection**: Automatically detect and convert objects to layers
2. **Background Removal**: Remove backgrounds with AI precision
3. **Style Transfer**: Apply artistic styles to your creations
4. **Smart Suggestions**: Get layout and color recommendations

### Collaboration
1. **Start collaboration** from the collaboration panel
2. **Share room link** with team members
3. **See live cursors** and edits from collaborators
4. **Comment and annotate** on specific elements

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/            # Reusable UI components
├── lib/                   # Business logic and utilities
├── hooks/                 # Custom React hooks
├── store/                 # State management (Zustand)
├── services/              # API services and integrations
├── canvas/                # Canvas engine and tools
├── ai/                    # AI features and models
├── collaboration/         # Real-time collaboration
├── plugins/               # Plugin system
└── assets/                # Static assets
```

## 🔧 Development

### Available Scripts
- `bun dev` - Start development server
- `bun build` - Build for production
- `bun start` - Start production server
- `bun lint` - Run ESLint
- `bun typecheck` - Run TypeScript type checking

### Adding Features
1. Create components in `src/components/`
2. Add state management in `src/store/`
3. Create services in `src/services/`
4. Add type definitions in `src/types/`
5. Update the main editor in `src/app/editor/page.tsx`

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy

### Docker
```bash
docker build -t canva-paint-hybrid .
docker run -p 3000:3000 canva-paint-hybrid
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make changes and commit: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📚 Documentation

- **[Implementation Plan](IMPLEMENTATION_PLAN.md)** - Complete technical documentation
- **[Setup Guide](SETUP.md)** - Development and deployment setup
- **[API Documentation](docs/api.md)** - API reference and examples

## 🐛 Issues

If you encounter any problems, please [file an issue](https://github.com/your-repo/canva-paint-hybrid/issues) with a detailed description.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Fabric.js** - Canvas library for vector editing
- **Pixi.js** - GPU-accelerated graphics
- **Yjs** - Real-time collaboration
- **ONNX.js** - AI model inference
- **Supabase** - Backend services
- **Tailwind CSS** - Styling framework

## 📞 Support

- **Documentation**: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
- **Issues**: [GitHub Issues](https://github.com/your-repo/canva-paint-hybrid/issues)
- **Community**: [Discord](https://discord.gg/your-invite)

---

**Built with ❤️ by the Canva × Paint Hybrid Team**

Join us in revolutionizing visual creation for everyone!