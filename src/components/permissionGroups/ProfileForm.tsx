
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Profile, Group } from '@/types/permissionGroups';

interface ProfileFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (name: string, groupId: string, profileType: 'student' | 'staff' | 'guardian') => Promise<boolean>;
  profile?: Profile | null;
  groups: Group[];
}

const ProfileForm: React.FC<ProfileFormProps> = ({ 
  open, 
  onOpenChange, 
  onSubmit, 
  profile = null,
  groups 
}) => {
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [profileType, setProfileType] = useState<'student' | 'staff' | 'guardian'>('staff');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setGroupId(profile.group_id);
      setProfileType(profile.profile_type || 'staff');
    } else {
      setName('');
      setGroupId('');
      setProfileType('staff');
    }
  }, [profile, open]);

  const handleSubmit = async () => {
    if (!name.trim() || !groupId) return;
    
    setIsSubmitting(true);
    const success = await onSubmit(name, groupId, profileType);
    if (success) {
      setName('');
      setGroupId('');
      setProfileType('staff');
      onOpenChange(false);
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{profile ? 'Editar Perfil' : 'Adicionar Perfil'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Perfil *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite o nome do perfil"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="group">Grupo *</Label>
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger id="group">
                <SelectValue placeholder="Selecione o grupo" />
              </SelectTrigger>
              <SelectContent>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profileType">Tipo de Perfil *</Label>
            <Select value={profileType} onValueChange={(value: 'student' | 'staff' | 'guardian') => setProfileType(value)}>
              <SelectTrigger id="profileType">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="staff">Servidores (Docente/TAE)</SelectItem>
                <SelectItem value="student">Estudantes</SelectItem>
                <SelectItem value="guardian">Responsáveis</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button 
            className="bg-brasil-green hover:bg-brasil-green/90"
            onClick={handleSubmit}
            disabled={isSubmitting || !name.trim() || !groupId}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileForm;
