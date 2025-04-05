
import React from 'react';
import { Navigate } from 'react-router-dom';

const Index: React.FC = () => {
  // Na versão inicial, apenas redirecionamos para a página de login
  return <Navigate to="/login" replace />;
};

export default Index;
