import React, { useState, memo } from 'react';
import { HierarchyNode } from '@/types/hierarchy';
import { NodeBadges } from './NodeBadges';
import { QuickActions } from './QuickActions';
import { ChevronRight, ChevronDown, FolderTree, Calendar, Sun, Moon, Sunset, BookOpen, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TreeNodeProps {
  node: HierarchyNode;
  level?: number;
  nodeIndex?: number;
  onNodeClick?: (node: HierarchyNode) => void;
}

const TreeNodeComponent: React.FC<TreeNodeProps> = ({ node, level = 0, nodeIndex = 0, onNodeClick }) => {
  // Iniciar expandido apenas o primeiro período do nível 0
  const [isExpanded, setIsExpanded] = useState(level === 0 && node.type === 'period' && nodeIndex === 0);

  const getIcon = () => {
    switch (node.type) {
      case 'period':
        return <Calendar className="h-4 w-4 text-blue-600" />;
      case 'shift':
        const shift = node.metadata.shift;
        if (shift === 'Matutino') return <Sun className="h-4 w-4 text-yellow-600" />;
        if (shift === 'Vespertino') return <Sunset className="h-4 w-4 text-orange-600" />;
        return <Moon className="h-4 w-4 text-indigo-600" />;
      case 'discipline':
        return <BookOpen className="h-4 w-4 text-purple-600" />;
      case 'teacher':
        return <User className="h-4 w-4 text-gray-600" />;
      default:
        return null;
    }
  };

  const getCountLabel = () => {
    switch (node.type) {
      case 'period':
        return 'disciplinas';
      case 'shift':
        return 'docentes';
      case 'discipline':
        return 'docentes';
      default:
        return '';
    }
  };

  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="w-full">
      <div
        className={`flex items-center gap-2 p-2 rounded-md hover:bg-accent transition-colors ${
          level > 0 ? 'ml-' + (level * 4) : ''
        }`}
        style={{ paddingLeft: `${level * 1.5}rem` }}
      >
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        ) : (
          <div className="w-6" />
        )}

        <div className="flex items-center gap-2 flex-1 min-w-0">
          {getIcon()}
          <span className="font-medium truncate">
            {node.label}
            {node.metadata.role && (
              <span className="text-sm text-muted-foreground ml-2">- {node.metadata.role}</span>
            )}
            {node.metadata.email && (
              <span className="text-xs text-muted-foreground ml-2">{node.metadata.email}</span>
            )}
          </span>
        </div>

        {node.type !== 'teacher' && (
          <NodeBadges
            active={node.active}
            count={node.metadata.count}
            countLabel={getCountLabel()}
            hasWarning={node.type === 'discipline' && node.metadata.count === 0}
            warningLabel="Sem docentes"
          />
        )}

        {node.actions && node.actions.length > 0 && (
          <QuickActions
            onAdd={node.actions.find(a => a.type === 'add')?.onClick}
            onEdit={node.actions.find(a => a.type === 'edit')?.onClick}
            onDelete={node.actions.find(a => a.type === 'delete')?.onClick}
            onToggle={node.actions.find(a => a.type === 'toggle')?.onClick}
            onManage={node.actions.find(a => a.type === 'manage')?.onClick}
            active={node.active}
            compact={node.type === 'teacher'}
            addLabel={node.actions.find(a => a.type === 'add')?.label}
          />
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="mt-1">
          {node.children!.map((child, idx) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              nodeIndex={idx}
              onNodeClick={onNodeClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Memoizar para evitar re-renders desnecessários
export const TreeNode = memo(TreeNodeComponent);
