
import React from 'react';
import PasswordRecoveryForm from '@/components/auth/PasswordRecoveryForm';

const PasswordRecovery: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <PasswordRecoveryForm />
    </div>
  );
};

export default PasswordRecovery;
