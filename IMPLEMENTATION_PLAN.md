# Implementation Plan: PaintCanva Hybrid Editor

This document outlines the phased implementation plan for creating the Canva x Paint hybrid editor. It builds directly on the existing Next.js project structure, leveraging the pre-installed libraries and the established Zustand store.

## 1. Architecture Overview

- **Frontend:** Next.js with React & TypeScript
- **UI:** TailwindCSS with `lucide-react` icons
- **State Management:** Zustand (`useCanvasStore`)
- **Canvas Engine:** **Fabric.js** as the primary engine for its powerful object model, which supports both vector and raster elements. `Pixi.js` can be reserved for performance-intensive procedural tools or filters later.
- **Backend & DB:** Supabase for authentication, database (PostgreSQL), file storage, and real-time.
- **Collaboration:** Y.js integrated with Supabase Realtime for CRDT-based state synchronization.
- **AI:** A combination of in-browser libraries like `@imgly/background-removal` (already installed) and serverless functions for more intensive tasks using free-tier APIs.

---

## 2. Phased Implementation Roadmap

This roadmap is broken down into milestones, starting with the core functionality and progressively adding more advanced features.

### Milestone 1: Core Editor Implementation

The goal of this milestone is to create a functional, single-user editor by wiring up the existing UI components to the Fabric.js canvas engine and the Zustand store.

#### **Task 1.1: Implement `Canvas.tsx` (The Engine Room)**
1.  **Initialize Fabric.js:** In `Canvas.tsx`, use a `useRef` for the HTML canvas element and a `useRef` to hold the Fabric.js canvas instance. Initialize the Fabric canvas inside a `useEffect` hook that runs once.
2.  **Connect to Store:** Subscribe to changes in `useCanvasStore`.
3.  **Canvas-to-Store Sync:**
    - When objects are added, modified (moved, scaled, rotated), or removed on the Fabric canvas, update the `layers` array and `selectedLayerId` in the Zustand store. Use Fabric.js event listeners like `object:added`, `object:modified`, `selection:created`, `selection:updated`, and `selection:cleared`.
    - Generate unique IDs for each Fabric object to map them to the `Layer` objects in the store.
4.  **Store-to-Canvas Sync:**
    - Create a `useEffect` hook that listens for changes in the `layers` array in the store.
    - When `layers` change (e.g., from an undo/redo action, layer reordering), redraw the Fabric.js canvas to reflect the new state. This is the principle of "state as the source of truth."
5.  **Tool Implementation:**
    - Implement a listener for `currentTool` from the store.
    - If `currentTool` is `'brush'`, enable Fabric's free drawing mode (`canvas.isDrawingMode = true`).
    - If `currentTool` is a shape like `'rect'`, implement logic to handle mouse down/move/up events to draw the shape, add it to the canvas, and then update the store.
    - If `currentTool` is `'select'`, disable drawing mode (`canvas.isDrawingMode = false`).

#### **Task 1.2: Implement `Toolbar.tsx` (The Controls)**
1.  **Tool Selection:** Create buttons for each tool (`select`, `rect`, `circle`, `path`, `text`, `brush`).
2.  **State Update:** On button click, call the `setCurrentTool` action in `useCanvasStore`. Add visual feedback to show the currently active tool.

#### **Task 1.3: Implement `Properties.tsx` (The Inspector)**
1.  **Subscribe to Selection:** Get `selectedLayerId` and `layers` from the store.
2.  **Display Properties:** If a layer is selected, display its properties (fill color, stroke color, stroke width, opacity, etc.) in input fields. Use a library like `react-colorful` for color pickers.
3.  **Update Properties:** When an input is changed, call the `updateLayer` action in the store. This will trigger the "Store-to-Canvas Sync" in `Canvas.tsx`, which will update the corresponding Fabric.js object's properties.

#### **Task 1.4: Implement `Layers.tsx` (The Stack)**
1.  **Render Layers:** Map over the `layers` array from the store to display each layer's name, visibility, and a small thumbnail (which can be generated from the Fabric object).
2.  **Functionality:**
    - **Selection:** On click, call `setSelectedLayerId`.
    - **Visibility:** Add a toggle button (eye icon) that calls `updateLayer` to change the `visible` property.
    - **Delete:** Add a button to call `deleteLayer`.
    - **Reordering:** Implement drag-and-drop using `react-dnd` to reorder the `layers` array in the store.

### Milestone 2: Backend and Asset Integration

#### **Task 2.1: Project & Template Storage**
1.  **Supabase Setup:** Create a new Supabase project. Define a table for `projects` which stores the canvas JSON.
2.  **Save/Load:** Implement "Save" and "Load" functionality.
    - **Save:** Serialize the Fabric.js canvas to a JSON object (`canvas.toJSON()`) and save it to the Supabase `projects` table.
    - **Load:** Fetch the JSON from Supabase and load it into the Fabric.js canvas (`canvas.loadFromJSON()`). After loading, sync this state with the Zustand store.
3.  **Templates:** Create another table for `templates`. Store pre-made canvas JSON here. The UI will load these as starting points.

#### **Task 2.2: Asset Library**
1.  **Image Upload:** Use Supabase Storage to allow users to upload their own images.
2.  **External Assets:** Integrate with the Pexels or Unsplash API to fetch stock photos.
3.  **Asset Handling:** When an asset is dragged onto the canvas, create a new Fabric.js `Image` object and add it to the canvas, which will then update the store.

### Milestone 3: AI-Powered Features

#### **Task 3.1: Background Removal**
1.  **Integrate Library:** Use the already installed `@imgly/background-removal`.
2.  **Create UI:** Add a "Remove Background" button in the `Properties` panel when an image is selected.
3.  **Process Image:** On click, take the image data, process it with the library, and replace the original Fabric.js `Image` object's source with the new background-removed version.

#### **Task 3.2: AI Template & Layout Generation**
1.  **API Route:** Create a Next.js API route (`/api/generate-layout`).
2.  **LLM Call:** This route will call a free-tier LLM from Hugging Face or another provider, sending a prompt like "Create a layout for a concert flyer."
3.  **JSON Generation:** The LLM's task is to return a JSON structure that can be interpreted by the frontend to create a set of layers and objects.
4.  **Render Layout:** The frontend receives the JSON and uses it to populate the Zustand store, which in turn renders the initial template on the canvas.

### Milestone 4: Real-Time Collaboration

#### **Task 4.1: Integrate Y.js**
1.  **Shared State:** Define a Y.js document (`Y.Doc`) to hold the shared canvas state. The most important part will be a `Y.Array` to represent the layers.
2.  **Provider:** Use `y-webrtc` for peer-to-peer connection or, for more persistence, use Supabase Realtime as a custom provider to broadcast Y.js updates.
3.  **Sync Y.js and Zustand:**
    - When the Y.js shared state changes (from a remote user), update the local Zustand store.
    - When the local user makes a change (which updates the Zustand store), update the Y.js document. This requires careful handling to prevent infinite loops. A common pattern is to add a flag to store updates to indicate their origin (local or remote).

---
