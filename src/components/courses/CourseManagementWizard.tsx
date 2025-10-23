import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, CalendarRange, Clock, BookOpen, Users } from 'lucide-react';
import { WizardProgressBar } from './wizard/WizardProgressBar';
import { YearManagementStep } from './wizard/YearManagementStep';
import { SemesterManagementStep } from './wizard/SemesterManagementStep';
import { ShiftManagementStep } from './wizard/ShiftManagementStep';
import { DisciplineManagementStep } from './wizard/DisciplineManagementStep';
import { TeacherManagementStep } from './wizard/TeacherManagementStep';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Course } from '@/hooks/useCourses';

interface CourseManagementWizardProps {
  course: Course | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddYear: (courseId: string, year: number) => Promise<void>;
  onAddSemester: (yearId: string, semester: number) => Promise<void>;
  onRemoveYear: (yearId: string) => Promise<boolean>;
  onRemoveSemester: (semesterId: string) => Promise<boolean>;
  onToggleYearStatus: (yearId: string, active: boolean) => Promise<void>;
  onToggleSemesterStatus: (semesterId: string, active: boolean) => Promise<void>;
}

export function CourseManagementWizard({
  course,
  open,
  onOpenChange,
  onAddYear,
  onAddSemester,
  onRemoveYear,
  onRemoveSemester,
  onToggleYearStatus,
  onToggleSemesterStatus,
}: CourseManagementWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [years, setYears] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const { toast } = useToast();

  const steps = [
    { id: 1, title: 'Anos', icon: Calendar, isComplete: false, isAccessible: true },
    { id: 2, title: 'Semestres', icon: CalendarRange, isComplete: false, isAccessible: false },
    { id: 3, title: 'Turnos', icon: Clock, isComplete: false, isAccessible: false },
    { id: 4, title: 'Disciplinas', icon: BookOpen, isComplete: false, isAccessible: false },
    { id: 5, title: 'Docentes', icon: Users, isComplete: false, isAccessible: false },
  ];

  useEffect(() => {
    if (open && course) {
      fetchCourseData();
    }
  }, [open, course]);

  const fetchCourseData = async () => {
    if (!course) return;

    // Fetch years
    const { data: yearsData } = await supabase
      .from('course_years')
      .select('*')
      .eq('course_id', course.id)
      .order('year');

    if (yearsData) {
      setYears(yearsData);
    }

    // Fetch semesters
    if (yearsData && yearsData.length > 0) {
      const { data: semestersData } = await supabase
        .from('course_semesters')
        .select(`
          *,
          course_year:course_years(id, year)
        `)
        .in('course_year_id', yearsData.map(y => y.id))
        .order('semester');

      if (semestersData) {
        setSemesters(semestersData);
      }
    }
  };

  // Update step completion and accessibility
  const updatedSteps = steps.map(step => {
    let isComplete = false;
    let isAccessible = step.id === 1;

    switch (step.id) {
      case 1:
        isComplete = years.length > 0;
        isAccessible = true;
        break;
      case 2:
        isComplete = semesters.length > 0;
        isAccessible = years.length > 0;
        break;
      case 3:
        isComplete = semesters.every(s => s.turno && s.turno.length > 0);
        isAccessible = semesters.length > 0;
        break;
      case 4:
        isAccessible = semesters.every(s => s.turno && s.turno.length > 0);
        break;
      case 5:
        isAccessible = semesters.every(s => s.turno && s.turno.length > 0);
        break;
    }

    return { ...step, isComplete, isAccessible };
  });

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNext = () => {
    const currentStepData = updatedSteps.find(s => s.id === currentStep);
    
    if (currentStep < 5) {
      const nextStep = updatedSteps.find(s => s.id === currentStep + 1);
      if (nextStep?.isAccessible) {
        setCurrentStep(currentStep + 1);
      } else {
        toast({
          variant: 'destructive',
          title: 'Etapa bloqueada',
          description: 'Complete a etapa atual antes de prosseguir'
        });
      }
    } else {
      // Finalizar wizard
      onOpenChange(false);
      toast({ title: 'Curso configurado com sucesso!' });
    }
  };

  const handleStepClick = (stepId: number) => {
    const step = updatedSteps.find(s => s.id === stepId);
    if (step?.isAccessible) {
      setCurrentStep(stepId);
    }
  };

  const renderCurrentStep = () => {
    if (!course) return null;

    switch (currentStep) {
      case 1:
        return (
          <YearManagementStep
            courseId={course.id}
            years={years}
            onAddYear={onAddYear}
            onRemoveYear={onRemoveYear}
            onToggleYearStatus={onToggleYearStatus}
            onRefresh={fetchCourseData}
          />
        );
      case 2:
        return (
          <SemesterManagementStep
            years={years}
            semesters={semesters}
            onAddSemester={onAddSemester}
            onRemoveSemester={onRemoveSemester}
            onToggleSemesterStatus={onToggleSemesterStatus}
            onRefresh={fetchCourseData}
            onGoToNextStep={() => setCurrentStep(3)}
          />
        );
      case 3:
        return (
          <ShiftManagementStep
            semesters={semesters}
            onRefresh={fetchCourseData}
          />
        );
      case 4:
        return (
          <DisciplineManagementStep
            courseId={course.id}
            semesters={semesters}
            onRefresh={fetchCourseData}
          />
        );
      case 5:
        return (
          <TeacherManagementStep
            courseId={course.id}
            semesters={semesters}
            onRefresh={fetchCourseData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Gerenciar Curso: {course?.name}</DialogTitle>
        </DialogHeader>

        <WizardProgressBar
          currentStep={currentStep}
          steps={updatedSteps}
          onStepClick={handleStepClick}
        />

        <div className="flex-1 overflow-y-auto px-1">
          {renderCurrentStep()}
        </div>

        <DialogFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            ← Anterior
          </Button>
          <Button onClick={handleNext}>
            {currentStep === 5 ? 'Finalizar' : 'Próximo →'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
