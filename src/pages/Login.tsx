
import React from 'react';
import { Link } from 'react-router-dom';
import AppLogo from '@/components/AppLogo';
import LoginForm from '@/components/auth/LoginForm';
import CreateAdminUser from '@/components/auth/CreateAdminUser';

const Login: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <AppLogo />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sistema de Gestão PEI
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Plataforma para gerenciamento dos Planos Estratégicos Individualizados
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <LoginForm />
        
        <div className="mt-4 text-center">
          <Link 
            to="/recuperar-senha" 
            className="font-medium text-brasil-green hover:text-brasil-green/80"
          >
            Esqueceu sua senha?
          </Link>
        </div>

        <div className="mt-8">
          <CreateAdminUser />
        </div>
      </div>
    </div>
  );
};

export default Login;
