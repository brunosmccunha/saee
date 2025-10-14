import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface ProfileTabProps {
  currentUser: any;
  loading: boolean;
  usersLoading: boolean;
  onSave: (profileData: { name: string }) => Promise<void>;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ 
  currentUser, 
  loading, 
  usersLoading, 
  onSave 
}) => {
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    type: currentUser?.type || '',
    identifier: currentUser?.identifier || ''
  });

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name,
        email: currentUser.email,
        type: currentUser.type,
        identifier: currentUser.identifier
      });
    }
  }, [currentUser]);

  const handleSave = () => {
    onSave({ name: profileForm.name });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informações do Perfil</CardTitle>
        <CardDescription>
          Suas informações pessoais e profissionais.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nome Completo</Label>
            <Input 
              id="name" 
              value={profileForm.name}
              onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
              placeholder="Seu nome completo" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              value={profileForm.email}
              disabled 
              placeholder="Seu email" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Usuário</Label>
            <Input 
              id="type" 
              value={profileForm.type}
              disabled
              placeholder="Tipo de usuário" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="identifier">Matrícula/CPF</Label>
            <Input 
              id="identifier" 
              value={profileForm.identifier}
              disabled
              placeholder="Seu identificador" 
            />
          </div>
        </div>
        
        <div className="pt-4">
          <Button 
            className="bg-brasil-green hover:bg-brasil-green/90" 
            onClick={handleSave}
            disabled={loading || usersLoading}
          >
            {(loading || usersLoading) ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
