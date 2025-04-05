
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, CheckSquare, Book, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DashboardCardProps {
  title: string;
  count: number;
  description: string;
  icon: React.ReactNode;
  linkTo: string;
  color: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ 
  title, 
  count, 
  description, 
  icon, 
  linkTo, 
  color 
}) => {
  return (
    <Link to={linkTo} className="block">
      <Card className="h-full transition-all hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className={`p-2 rounded-full ${color}`}>
            {icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{count}</div>
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
};

const DashboardCards: React.FC = () => {
  // Dados simulados
  const cardData = [
    {
      title: "Total de PEIs",
      count: 24,
      description: "PEIs cadastrados no sistema",
      icon: <FileText className="h-4 w-4 text-white" />,
      linkTo: "/peis",
      color: "bg-brasil-green"
    },
    {
      title: "Usuários",
      count: 132,
      description: "Usuários cadastrados",
      icon: <Users className="h-4 w-4 text-white" />,
      linkTo: "/usuarios",
      color: "bg-blue-500"
    },
    {
      title: "Demandas Abertas",
      count: 8,
      description: "Demandas pendentes",
      icon: <CheckSquare className="h-4 w-4 text-white" />,
      linkTo: "/demandas",
      color: "bg-amber-500"
    },
    {
      title: "Cursos",
      count: 15,
      description: "Cursos cadastrados",
      icon: <Book className="h-4 w-4 text-white" />,
      linkTo: "/cursos",
      color: "bg-purple-500"
    },
    {
      title: "Atualizações Recentes",
      count: 42,
      description: "Nos últimos 30 dias",
      icon: <Clock className="h-4 w-4 text-white" />,
      linkTo: "/relatorios",
      color: "bg-rose-500"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cardData.map((card, index) => (
        <DashboardCard
          key={index}
          title={card.title}
          count={card.count}
          description={card.description}
          icon={card.icon}
          linkTo={card.linkTo}
          color={card.color}
        />
      ))}
    </div>
  );
};

export default DashboardCards;
