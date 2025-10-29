import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CourseStats } from '@/types/hierarchy';
import { FolderTree, Calendar, BookOpen, Users, AlertCircle } from 'lucide-react';

interface CourseStatsCardsProps {
  stats: CourseStats;
  loading?: boolean;
}

export const CourseStatsCards: React.FC<CourseStatsCardsProps> = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-20 mb-2"></div>
                <div className="h-8 bg-muted rounded w-12"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      icon: Calendar,
      label: 'Períodos',
      total: stats.totalPeriods,
      active: stats.activePeriods,
      color: 'text-blue-600',
    },
    {
      icon: BookOpen,
      label: 'Disciplinas',
      total: stats.totalDisciplines,
      active: stats.activeDisciplines,
      color: 'text-purple-600',
    },
    {
      icon: Users,
      label: 'Docentes',
      total: stats.totalTeachers,
      active: stats.activeTeachers,
      color: 'text-orange-600',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.label} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground truncate">{card.label}</p>
                  <p className="text-2xl font-bold">{card.total}</p>
                  <p className="text-xs text-muted-foreground">
                    {card.active} ativos
                  </p>
                </div>
                <card.icon className={`h-8 w-8 shrink-0 ${card.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats.disciplinesWithoutTeachers > 0 && (
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <span className="text-sm text-yellow-800">
            {stats.disciplinesWithoutTeachers} disciplina(s) sem docentes cadastrados
          </span>
        </div>
      )}
    </div>
  );
};
