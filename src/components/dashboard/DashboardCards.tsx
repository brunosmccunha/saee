import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, Book, GraduationCap, BookOpen, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUserProfile } from '@/hooks/useCurrentUserProfile';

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
  const { 
    totalPaees, 
    totalPeis,
    totalPeas,
    totalRais,
    totalUsers, 
    totalCourses, 
    totalDisciplines,
    totalChildren, // NOVO
    dominantProfile,
    isDocente,
    loading 
  } = useDashboardStats();
  
  const { profileData } = useCurrentUserProfile();

  if (loading) {
    const cardCount = dominantProfile === 'docente' ? 5 : 
                      dominantProfile === 'coordenador' ? 4 :
                      dominantProfile === 'admin' || dominantProfile === 'clai' ? 5 : 
                      profileData?.type === 'Responsável' ? 4 : 2;
    
    return (
      <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${cardCount > 3 ? 'xl:grid-cols-5' : ''}`}>
        {[...Array(cardCount)].map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-3 w-32" />
          </Card>
        ))}
      </div>
    );
  }

  // FASE 1: RESPONSÁVEL - Ver dados apenas dos filhos
  if (profileData?.type === 'Responsável') {
    const cards = [
      {
        title: "Meus Filhos",
        count: totalChildren || 0,
        description: "Estudantes sob minha responsabilidade",
        icon: <Users className="h-4 w-4 text-white" />,
        linkTo: "/users?type=Estudante",
        color: "bg-brasil-green"
      },
      {
        title: "PAEEs dos Meus Filhos",
        count: totalPaees,
        description: "PAEEs dos estudantes sob minha responsabilidade",
        icon: <FileText className="h-4 w-4 text-white" />,
        linkTo: "#",
        color: "bg-blue-500"
      },
      {
        title: "PEIs",
        count: totalPeis,
        description: "Planos Educacionais Individualizados",
        icon: <GraduationCap className="h-4 w-4 text-white" />,
        linkTo: "#",
        color: "bg-purple-500"
      },
      {
        title: "PEAs",
        count: totalPeas,
        description: "Planos de Ensino Adaptado",
        icon: <BookOpen className="h-4 w-4 text-white" />,
        linkTo: "#",
        color: "bg-amber-500"
      }
    ];

    return (
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => (
          <DashboardCard key={idx} {...card} />
        ))}
      </div>
    );
  }

  // DOCENTE: Ver dados das suas disciplinas
  if (dominantProfile === 'docente') {
    const cards = [
      {
        title: "PAEEs",
        count: totalPaees,
        description: "Estudantes com PAEE nas minhas disciplinas",
        icon: <FileText className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-brasil-green"
      },
      {
        title: "PEIs",
        count: totalPeis,
        description: "PEIs com minhas disciplinas",
        icon: <GraduationCap className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-blue-500"
      },
      {
        title: "Meus PEAs",
        count: totalPeas,
        description: "Planos de Ensino Adaptado",
        icon: <BookOpen className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-purple-500"
      },
      {
        title: "Meus RAIs",
        count: totalRais,
        description: "Relatórios de Acompanhamento",
        icon: <ClipboardList className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-amber-500"
      },
      {
        title: "Disciplinas",
        count: totalDisciplines,
        description: "Disciplinas que leciono",
        icon: <Book className="h-4 w-4 text-white" />,
        linkTo: "/disciplinas",
        color: "bg-rose-500"
      }
    ];

    return (
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card, idx) => (
          <DashboardCard key={idx} {...card} />
        ))}
      </div>
    );
  }

  // COORDENADOR: Ver dados do curso + suas disciplinas
  if (dominantProfile === 'coordenador') {
    const cards = [
      {
        title: "PEIs do Curso",
        count: totalPeis,
        description: "PEIs dos cursos que coordeno",
        icon: <GraduationCap className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-blue-500"
      },
      {
        title: "PEAs do Curso",
        count: totalPeas,
        description: "Planos de Ensino Adaptado",
        icon: <BookOpen className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-purple-500"
      },
      {
        title: "Cursos",
        count: totalCourses,
        description: "Cursos que coordeno",
        icon: <Book className="h-4 w-4 text-white" />,
        linkTo: "/cursos",
        color: "bg-brasil-green"
      }
    ];

    // Se também é docente, adicionar cards de disciplinas
    if (isDocente && totalDisciplines > 0) {
      cards.push({
        title: "Minhas Disciplinas",
        count: totalDisciplines,
        description: "Disciplinas que leciono",
        icon: <Book className="h-4 w-4 text-white" />,
        linkTo: "/disciplinas",
        color: "bg-rose-500"
      });
    }

    return (
      <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${cards.length > 3 ? 'xl:grid-cols-4' : ''}`}>
        {cards.map((card, idx) => (
          <DashboardCard key={idx} {...card} />
        ))}
      </div>
    );
  }

  // Dashboard para Estudantes e Responsáveis (usuários sem perfil administrativo)
  if (dominantProfile === 'user') {
    // Detectar se é responsável verificando se há múltiplos estudantes nos dados
    const isResponsavel = totalPaees > 1 || totalPeis > 1;
    
    const cardData = [
      {
        title: isResponsavel ? "PAEEs dos Estudantes" : "Meus PAEEs",
        count: totalPaees,
        description: isResponsavel ? "Planos de atendimento dos estudantes" : "Planos de atendimento",
        icon: <FileText className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-brasil-green"
      },
      {
        title: isResponsavel ? "PEIs dos Estudantes" : "Meus PEIs",
        count: totalPeis,
        description: isResponsavel ? "Planos educacionais dos estudantes" : "Planos educacionais",
        icon: <GraduationCap className="h-4 w-4 text-white" />,
        linkTo: "/peis",
        color: "bg-blue-500"
      }
    ];

    // Adicionar PEAs e RAIs para Responsáveis (se houver dados)
    if (isResponsavel) {
      if (totalPeas > 0) {
        cardData.push({
          title: "PEAs dos Estudantes",
          count: totalPeas,
          description: "Planos de Ensino Adaptado",
          icon: <BookOpen className="h-4 w-4 text-white" />,
          linkTo: "/peis",
          color: "bg-purple-500"
        });
      }
      
      if (totalRais > 0) {
        cardData.push({
          title: "RAIs dos Estudantes",
          count: totalRais,
          description: "Relatórios de Acompanhamento",
          icon: <ClipboardList className="h-4 w-4 text-white" />,
          linkTo: "/peis",
          color: "bg-amber-500"
        });
      }
    }

    return (
      <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${cardData.length > 2 ? 'lg:grid-cols-4' : ''}`}>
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

  // Dashboard completo para CLAI e Admins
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
