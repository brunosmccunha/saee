
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Settings, Users, Trash } from 'lucide-react';
import { Profile } from '@/types/permissionGroups';

interface ProfilesTabProps {
  profiles: Profile[];
  selectedProfile: Profile | null;
  loading: boolean;
  onSelectProfile: (profile: Profile) => void;
  onConfigurePermissions: (profile: Profile) => void;
  onDeleteProfile: (profile: Profile) => void;
}

const ProfilesTab: React.FC<ProfilesTabProps> = ({ 
  profiles, 
  selectedProfile, 
  loading, 
  onSelectProfile,
  onConfigurePermissions,
  onDeleteProfile
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {profiles.map(profile => (
          <Card key={profile.id} className={`cursor-pointer transition-colors ${selectedProfile?.id === profile.id ? 'border-brasil-green' : ''}`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium">{profile.name}</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteProfile(profile);
                  }}
                  title="Excluir perfil"
                >
                  <Trash className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => onSelectProfile(profile)}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Ver Usuários
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => onConfigurePermissions(profile)}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Configurar Permissões
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {profiles.length === 0 && !loading && (
        <p className="text-center text-muted-foreground py-4">
          Nenhum perfil encontrado neste grupo
        </p>
      )}
    </div>
  );
};

export default ProfilesTab;
