# Canva × Paint Hybrid Application

## Project Overview

This is a Next.js application that combines the drag-and-drop template flexibility of Canva with the pixel-level raster editing precision of Microsoft Paint. The application provides a hybrid editor that supports both vector and raster editing in a single canvas, with AI-powered features and real-time collaboration.

## Purpose & Goals

- **Hybrid Editing**: Seamlessly switch between vector (Canva-style) and raster (Paint-style) editing
- **AI-Powered Tools**: Intelligent object detection, auto-editing, and smart generators
- **Modular Workspaces**: Different modes for designers, artists, brands, and developers
- **Real-Time Collaboration**: Multi-cursor editing and version history
- **Free & Open Source**: Built entirely with free tools and libraries

## Key Features

### 🧠 AI-First Editing Layer
- Auto-detect objects and convert to editable layers
- Intent-based editing commands
- AI brush with automatic mode switching

### 🧩 Modular Workspace Profiles
- **Designer Mode**: Canva-like templates and drag-and-drop
- **Artist Mode**: Paint-like pixel precision
- **Brand Mode**: Locked brand kits and reusable components
- **Developer Mode**: Export to SVG, CSS, JSON design tokens

### ⚡ Real-Time Collaboration
- Multi-cursor editing
- Comment threads
- Version history with visual diffs

### 🎛️ Procedural Tools
- Pattern generator
- Texture generator
- Color harmony engine
- Layout generator

### 🗂️ Asset Intelligence
- Auto-tagging
- Similar asset suggestions
- Smart font/color matching
- Auto-organized folders

### 🔌 Plugin Ecosystem
- Custom brushes
- Custom templates
- AI models
- Exporters and automation scripts

### 📱 Cross-Device Continuity
- Desktop to mobile continuity
- Offline editing with sync
- Cloud rendering for heavy tasks

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **React**: 19.1.0
- **Styling**: Tailwind CSS v4
- **Canvas Engine**: Fabric.js (vector) + Pixi.js (raster)
- **State Management**: Zustand
- **Database**: Supabase (free tier)
- **AI**: ONNX models in-browser
- **Collaboration**: Yjs (CRDT)
- **Package Manager**: Bun

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/            # Reusable UI components
├── lib/                   # Business logic and utilities
├── hooks/                 # Custom React hooks
├── types/                 # TypeScript type definitions
├── store/                 # State management
├── services/              # API services and integrations
├── canvas/                # Canvas engine and tools
├── ai/                    # AI features and models
├── collaboration/         # Real-time collaboration
├── plugins/               # Plugin system
└── assets/                # Static assets

public/
├── assets/                # Images, icons, fonts
└── models/                # ONNX AI models
```

## Implementation Strategy

1. **Phase 1**: Core canvas engine with basic vector and raster tools
2. **Phase 2**: AI features and asset management
3. **Phase 3**: Collaboration and real-time features
4. **Phase 4**: Plugin system and advanced features
5. **Phase 5**: Cross-device sync and optimization

## Development Notes

- All dependencies are free and open source
- AI models run in-browser for privacy and cost efficiency
- Supabase provides free backend services
- Yjs enables real-time collaboration without server complexity
- Plugin system allows for extensibility without core changes

## Future Enhancements

- Mobile app versions
- Advanced AI features (text-to-image, style transfer)
- Integration with design systems
- Advanced animation tools
- 3D object support