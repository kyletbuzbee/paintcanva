// Keyboard Shortcuts and Accessibility Manager

export interface KeyboardShortcut {
  key: string;
  modifiers: ('ctrl' | 'shift' | 'alt')[];
  description: string;
  action: () => void;
  category: 'navigation' | 'editing' | 'tools' | 'view';
}

class KeyboardManager {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();
  private isListening: boolean = false;

  constructor() {
    this.initializeDefaultShortcuts();
    this.setupEventListeners();
  }

  private initializeDefaultShortcuts() {
    // Navigation Shortcuts
    this.addShortcut({
      key: 'z',
      modifiers: ['ctrl'],
      description: 'Undo',
      action: () => this.handleUndo(),
      category: 'navigation'
    });

    this.addShortcut({
      key: 'y',
      modifiers: ['ctrl'],
      description: 'Redo',
      action: () => this.handleRedo(),
      category: 'navigation'
    });

    this.addShortcut({
      key: 'z',
      modifiers: ['ctrl', 'shift'],
      description: 'Redo',
      action: () => this.handleRedo(),
      category: 'navigation'
    });

    // Editing Shortcuts
    this.addShortcut({
      key: 'c',
      modifiers: ['ctrl'],
      description: 'Copy',
      action: () => this.handleCopy(),
      category: 'editing'
    });

    this.addShortcut({
      key: 'v',
      modifiers: ['ctrl'],
      description: 'Paste',
      action: () => this.handlePaste(),
      category: 'editing'
    });

    this.addShortcut({
      key: 'x',
      modifiers: ['ctrl'],
      description: 'Cut',
      action: () => this.handleCut(),
      category: 'editing'
    });

    this.addShortcut({
      key: 'a',
      modifiers: ['ctrl'],
      description: 'Select All',
      action: () => this.handleSelectAll(),
      category: 'editing'
    });

    this.addShortcut({
      key: 'Delete',
      modifiers: [],
      description: 'Delete Selected',
      action: () => this.handleDelete(),
      category: 'editing'
    });

    this.addShortcut({
      key: 'Backspace',
      modifiers: [],
      description: 'Delete Selected',
      action: () => this.handleDelete(),
      category: 'editing'
    });

    // Tool Shortcuts
    this.addShortcut({
      key: 'v',
      modifiers: [],
      description: 'Select Tool',
      action: () => this.handleToolSwitch('select'),
      category: 'tools'
    });

    this.addShortcut({
      key: 'b',
      modifiers: [],
      description: 'Brush Tool',
      action: () => this.handleToolSwitch('brush'),
      category: 'tools'
    });

    this.addShortcut({
      key: 'e',
      modifiers: [],
      description: 'Eraser Tool',
      action: () => this.handleToolSwitch('eraser'),
      category: 'tools'
    });

    this.addShortcut({
      key: 't',
      modifiers: [],
      description: 'Text Tool',
      action: () => this.handleToolSwitch('text'),
      category: 'tools'
    });

    this.addShortcut({
      key: 'r',
      modifiers: [],
      description: 'Rectangle Tool',
      action: () => this.handleToolSwitch('rectangle'),
      category: 'tools'
    });

    this.addShortcut({
      key: 'o',
      modifiers: [],
      description: 'Circle Tool',
      action: () => this.handleToolSwitch('circle'),
      category: 'tools'
    });

    // View Shortcuts
    this.addShortcut({
      key: '+',
      modifiers: ['ctrl'],
      description: 'Zoom In',
      action: () => this.handleZoom(1.1),
      category: 'view'
    });

    this.addShortcut({
      key: '-',
      modifiers: ['ctrl'],
      description: 'Zoom Out',
      action: () => this.handleZoom(0.9),
      category: 'view'
    });

    this.addShortcut({
      key: '0',
      modifiers: ['ctrl'],
      description: 'Reset Zoom',
      action: () => this.handleZoom(1),
      category: 'view'
    });

    this.addShortcut({
      key: 'f',
      modifiers: ['ctrl'],
      description: 'Fit to Screen',
      action: () => this.handleFitToScreen(),
      category: 'view'
    });
  }

  private setupEventListeners() {
    document.addEventListener('keydown', (e) => {
      if (this.isInputFocused(e)) return;
      
      const shortcutKey = this.generateShortcutKey(e);
      const shortcut = this.shortcuts.get(shortcutKey);
      
      if (shortcut) {
        e.preventDefault();
        e.stopPropagation();
        shortcut.action();
      }
    });
  }

  private isInputFocused(e: KeyboardEvent): boolean {
    const target = e.target as HTMLElement;
    const tagName = target.tagName.toLowerCase();
    const focusableInputs = ['input', 'textarea', 'select', 'button'];
    
    return focusableInputs.includes(tagName) || 
           target.isContentEditable ||
           target.getAttribute('role') === 'textbox';
  }

  private generateShortcutKey(e: KeyboardEvent): string {
    const modifiers = [];
    if (e.ctrlKey) modifiers.push('ctrl');
    if (e.shiftKey) modifiers.push('shift');
    if (e.altKey) modifiers.push('alt');
    
    return `${modifiers.join('+')}-${e.key.toLowerCase()}`;
  }

  addShortcut(shortcut: KeyboardShortcut) {
    const key = this.generateShortcutKeyFromDefinition(shortcut);
    this.shortcuts.set(key, shortcut);
  }

  removeShortcut(key: string, modifiers: string[]) {
    const shortcutKey = `${modifiers.join('+')}-${key.toLowerCase()}`;
    this.shortcuts.delete(shortcutKey);
  }

  getAllShortcuts(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  getShortcutsByCategory(category: string): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values()).filter(s => s.category === category);
  }

  // Action Handlers
  private handleUndo() {
    // Import here to avoid circular dependencies
    import('@/lib/store/canvasStore').then(({ useCanvasStore }) => {
      useCanvasStore.getState().undo();
    });
  }

  private handleRedo() {
    import('@/lib/store/canvasStore').then(({ useCanvasStore }) => {
      useCanvasStore.getState().redo();
    });
  }

  private handleCopy() {
    import('@/lib/store/canvasStore').then(({ useCanvasStore }) => {
      const { selectedLayerId } = useCanvasStore.getState();
      if (selectedLayerId) {
        useCanvasStore.getState().duplicateLayer(selectedLayerId);
      }
    });
  }

  private handlePaste() {
    // Implementation for paste functionality
    console.log('Paste action triggered');
  }

  private handleCut() {
    import('@/lib/store/canvasStore').then(({ useCanvasStore }) => {
      const { selectedLayerId } = useCanvasStore.getState();
      if (selectedLayerId) {
        useCanvasStore.getState().deleteLayer(selectedLayerId);
      }
    });
  }

  private handleSelectAll() {
    // Implementation for select all
    console.log('Select all action triggered');
  }

  private handleDelete() {
    import('@/lib/store/canvasStore').then(({ useCanvasStore }) => {
      const { selectedLayerId } = useCanvasStore.getState();
      if (selectedLayerId) {
        useCanvasStore.getState().deleteLayer(selectedLayerId);
      }
    });
  }

  private handleToolSwitch(tool: string) {
    import('@/lib/store/canvasStore').then(({ useCanvasStore }) => {
      useCanvasStore.getState().setCurrentTool(tool);
    });
  }

  private handleZoom(scale: number) {
    // Implementation for zoom functionality
    console.log(`Zoom ${scale}`);
  }

  private handleFitToScreen() {
    // Implementation for fit to screen
    console.log('Fit to screen action triggered');
  }

  private generateShortcutKeyFromDefinition(shortcut: KeyboardShortcut): string {
    const modifiers = shortcut.modifiers.join('+');
    return `${modifiers}-${shortcut.key.toLowerCase()}`;
  }

  // Accessibility Features
  enableHighContrastMode() {
    document.body.classList.add('high-contrast');
  }

  disableHighContrastMode() {
    document.body.classList.remove('high-contrast');
  }

  enableReducedMotion() {
    document.body.classList.add('reduced-motion');
  }

  disableReducedMotion() {
    document.body.classList.remove('reduced-motion');
  }

  // Screen Reader Support
  announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
    const announcer = document.getElementById('screen-reader-announcer');
    if (!announcer) {
      const element = document.createElement('div');
      element.id = 'screen-reader-announcer';
      element.setAttribute('aria-live', priority);
      element.setAttribute('aria-atomic', 'true');
      element.className = 'sr-only';
      document.body.appendChild(element);
    }

    const announcerElement = document.getElementById('screen-reader-announcer');
    if (announcerElement) {
      announcerElement.textContent = message;
      // Clear after a short delay
      setTimeout(() => {
        if (announcerElement) announcerElement.textContent = '';
      }, 1000);
    }
  }

  // Focus Management
  trapFocus(container: HTMLElement) {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    return () => container.removeEventListener('keydown', handleKeyDown);
  }
}

// Export singleton instance
export const keyboardManager = new KeyboardManager();

// Export for direct use
export default KeyboardManager;