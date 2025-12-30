import React from 'react';
import { Button } from '../UI/Button';
import { LayoutDashboard, Shapes, Type, Upload, Minus, Circle, Square } from 'lucide-react';
import { useCanvasStore } from '@/lib/store/canvasStore';

const tabs = [
  { name: 'Templates', icon: LayoutDashboard },
  { name: 'Elements', icon: Shapes },
  { name: 'Text', icon: Type },
  { name: 'Uploads', icon: Upload },
];

const ElementsContent = () => {
  const { addLayer } = useCanvasStore();

  return (
    <div className="grid grid-cols-2 gap-4">
      <Button variant="outline" onClick={() => addLayer({ type: 'rect' })}>
        <Square className="w-8 h-8" strokeWidth={1.5} />
      </Button>
      <Button variant="outline" onClick={() => addLayer({ type: 'circle' })}>
        <Circle className="w-8 h-8" strokeWidth={1.5} />
      </Button>
      <Button variant="outline" onClick={() => addLayer({ type: 'line', stroke: '#000', strokeWidth: 2 })}>
        <Minus className="w-8 h-8" strokeWidth={1.5} />
      </Button>
      <Button variant="outline" onClick={() => addLayer({ type: 'text', text: 'Hello', fontSize: 24, fill: '#000' })}>
        <Type className="w-8 h-8" strokeWidth={1.5} />
      </Button>
    </div>
  );
};

export const AssetPanel: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState('Elements');

  const renderContent = () => {
    switch (activeTab) {
      case 'Elements':
        return <ElementsContent />;
      default:
        return <p>Content for {activeTab}</p>;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900">
      <div className="flex-shrink-0 p-2">
        {tabs.map((tab) => (
          <Button
            key={tab.name}
            variant={activeTab === tab.name ? 'secondary' : 'ghost'}
            onClick={() => setActiveTab(tab.name)}
            className="w-full justify-start mb-1"
          >
            <tab.icon className="w-5 h-5 mr-3" strokeWidth={1.5} />
            {tab.name}
          </Button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {renderContent()}
      </div>
    </div>
  );
};
