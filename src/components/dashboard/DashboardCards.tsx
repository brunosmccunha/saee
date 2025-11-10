import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, Book, GraduationCap, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';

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
      <Card className="h-full transition-all hover:shadow-md hover:scale-105">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className={`p-2 rounded-full ${color}`}>
            {icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{count}</div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
};

const DashboardCards: React.FC = () => {
  const { totalPaees, totalPeis, totalUsers, totalCourses, totalDisciplines, userType, loading } = useDashboardStats();

  if (loading) {
    return (
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  // Dashboard para Estudantes e Responsáveis
  if (userType === 'Estudante' || userType === 'Responsável') {
    const cardData = [
      {
        title: "Meus PAEEs",
        count: totalPaees,
        description: "Planos de atendimento",
        icon: <FileText className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-brasil-green"
      },
      {
        title: "Meus PEIs",
        count: totalPeis,
        description: "Planos educacionais",
        icon: <GraduationCap className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-blue-500"
      }
    ];

    return (
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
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
  }

  // Dashboard para Docentes
  if (userType === 'Docente') {
    const cardData = [
      {
        title: "Minhas Disciplinas",
        count: totalDisciplines,
        description: "Disciplinas que leciono",
        icon: <BookOpen className="h-4 w-4 text-white" />,
        linkTo: "/disciplinas",
        color: "bg-rose-500"
      }
    ];

    return (
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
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
  }

  // Dashboard completo para Coordenadores, CLAI e Admins
  const cardData = [
    {
      title: "PAEEs Cadastrados",
      count: totalPaees,
      description: "Planos de AEE cadastrados",
      icon: <FileText className="h-4 w-4 text-white" />,
      linkTo: "/peis",
      color: "bg-brasil-green"
    },
    {
      title: "PEIs Elaborados",
      count: totalPeis,
      description: "Planos Educacionais criados",
      icon: <GraduationCap className="h-4 w-4 text-white" />,
      linkTo: "/peis",
      color: "bg-blue-500"
    },
    {
      title: "Usuários",
      count: totalUsers,
      description: "Usuários cadastrados no sistema",
      icon: <Users className="h-4 w-4 text-white" />,
      linkTo: "/usuarios",
      color: "bg-purple-500"
    },
    {
      title: "Cursos Ativos",
      count: totalCourses,
      description: "Cursos disponíveis",
      icon: <Book className="h-4 w-4 text-white" />,
      linkTo: "/cursos",
      color: "bg-amber-500"
    },
    {
      title: "Disciplinas Ativas",
      count: totalDisciplines,
      description: "Disciplinas cadastradas",
      icon: <BookOpen className="h-4 w-4 text-white" />,
      linkTo: "/disciplinas",
      color: "bg-rose-500"
    }
  ];

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
