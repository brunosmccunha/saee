
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Group } from '@/types/permissionGroups';
import { Trash } from 'lucide-react';

interface GroupsListProps {
  groups: Group[];
  selectedGroup: Group | null;
  loading: boolean;
  onSelectGroup: (group: Group) => void;
  onDeleteGroup: (group: Group) => void;
}

const GroupsList: React.FC<GroupsListProps> = ({ 
  groups, 
  selectedGroup, 
  loading, 
  onSelectGroup,
  onDeleteGroup
}) => {
  return (
    <Card className="md:col-span-3">
      <CardHeader>
        <CardTitle>Grupos</CardTitle>
        <CardDescription>Selecione um grupo para gerenciar seus perfis</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {groups.map(group => (
            <div key={group.id} className="flex items-center space-x-2">
              <Button
                variant={selectedGroup?.id === group.id ? "default" : "outline"}
                className={`w-full justify-start ${selectedGroup?.id === group.id ? "bg-brasil-green hover:bg-brasil-green/90" : ""}`}
                onClick={() => onSelectGroup(group)}
              >
                {group.name}
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => onDeleteGroup(group)}
                title="Excluir grupo"
              >
                <Trash className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          {groups.length === 0 && !loading && (
            <p className="text-center text-muted-foreground py-4">
              Nenhum grupo encontrado
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default GroupsList;
