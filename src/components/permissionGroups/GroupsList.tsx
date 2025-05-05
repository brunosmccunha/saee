
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Group } from '@/types/permissionGroups';

interface GroupsListProps {
  groups: Group[];
  selectedGroup: Group | null;
  loading: boolean;
  onSelectGroup: (group: Group) => void;
}

const GroupsList: React.FC<GroupsListProps> = ({ 
  groups, 
  selectedGroup, 
  loading, 
  onSelectGroup 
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
            <Button
              key={group.id}
              variant={selectedGroup?.id === group.id ? "default" : "outline"}
              className={`w-full justify-start ${selectedGroup?.id === group.id ? "bg-brasil-green hover:bg-brasil-green/90" : ""}`}
              onClick={() => onSelectGroup(group)}
            >
              {group.name}
            </Button>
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
