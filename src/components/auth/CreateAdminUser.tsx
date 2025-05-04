
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const adminEmail = 'admin@pei.sistema.gov.br';
const adminPassword = 'Admin@123456';
const adminName = 'Administrador do Sistema';

const CreateAdminUser: React.FC = () => {
  const { createAdminUser } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateAdmin = async () => {
    setIsCreating(true);
    setError(null);
    try {
      const success = await createAdminUser(adminEmail, adminPassword, adminName);
      if (success) {
        setIsCreated(true);
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao criar usuário administrador');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Criar Usuário Administrador</CardTitle>
      </CardHeader>
      <CardContent>
        {isCreated ? (
          <div className="space-y-4">
            <p className="text-green-600 font-medium">Usuário administrador criado com sucesso!</p>
            <div className="bg-gray-50 p-4 rounded-md space-y-2">
              <p><strong>Email:</strong> {adminEmail}</p>
              <p><strong>Senha:</strong> {adminPassword}</p>
              <p><strong>Nome:</strong> {adminName}</p>
            </div>
            <p className="text-sm text-gray-500">
              Utilize estas credenciais para fazer login no sistema.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p>
              Clique no botão abaixo para criar um usuário administrador padrão para o sistema.
            </p>
            {error && (
              <p className="text-red-500">{error}</p>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter>
        {!isCreated && (
          <Button 
            onClick={handleCreateAdmin} 
            disabled={isCreating}
            className="w-full bg-brasil-green hover:bg-brasil-green/90"
          >
            {isCreating ? 'Criando...' : 'Criar Usuário Administrador'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default CreateAdminUser;
