import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePEAModule } from '@/hooks/usePEAModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Module1Form } from '@/components/peis/modules/pea/Module1Form';
import { useToast } from '@/hooks/use-toast';

const PEAModules: React.FC = () => {
  const { pea_id } = useParams<{ pea_id: string }>();
  const navigate = useNavigate();
  const { module, loading, saveModule } = usePEAModule(pea_id!);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [formData, setFormData] = useState(module?.module_data || {});

  useEffect(() => {
    if (module?.module_data) {
      setFormData(module.module_data);
    }
  }, [module]);

  const handleSave = async (completed: boolean = false) => {
    const result = await saveModule(formData, completed);
    if (result) {
      toast({
        title: completed ? "PEA concluído com sucesso" : "Dados salvos",
        description: completed ? "O PEA foi marcado como concluído." : "Suas alterações foram salvas automaticamente."
      });
      if (completed) {
        navigate(-1);
      }
    }
  };

  const handleFormChange = (data: any) => {
    setFormData(data);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="flex gap-6">
        {!isMobile && (
          <div className="w-72 shrink-0">
            <Card>
              <CardContent className="p-4">
                <ModuleSidebar
                  currentModule={1}
                  onModuleChange={() => {}}
                  modules={module ? [module] : []}
                  type="pea"
                />
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                Plano Educacional Adaptado (PEA)
              </h1>
              <p className="text-sm text-muted-foreground">
                Módulo 1: Plano de ensino adaptado
              </p>
            </div>
            <div className="w-64">
              <ModuleProgress modules={module ? [module] : []} totalModules={1} />
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              <Module1Form 
                data={formData} 
                onSave={handleFormChange}
              />
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleSave(false)}
              >
                <Save className="mr-2 h-4 w-4" />
                Salvar
              </Button>
              <Button
                onClick={() => handleSave(true)}
              >
                Salvar e Concluir
              </Button>
            </div>
          </div>
        </div>

        {isMobile && (
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="fixed bottom-4 right-4"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <ModuleSidebar
                currentModule={1}
                onModuleChange={() => {}}
                modules={module ? [module] : []}
                type="pea"
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </MainLayout>
  );
};

export default PEAModules;
