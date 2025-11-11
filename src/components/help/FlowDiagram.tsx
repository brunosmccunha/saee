import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

interface FlowDiagramProps {
  title: string;
  description: string;
  mermaidCode: string;
}

export const FlowDiagram: React.FC<FlowDiagramProps> = ({ 
  title, 
  description, 
  mermaidCode 
}) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-background/50 border rounded-lg p-6 overflow-x-auto">
          <div dangerouslySetInnerHTML={{ 
            __html: `<lov-mermaid>${mermaidCode}</lov-mermaid>` 
          }} />
        </div>
      </CardContent>
    </Card>
  );
};
