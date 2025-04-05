
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const PEIModules: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Módulos PEI</h1>
          <p className="text-muted-foreground">
            Módulos do Plano Educacional Individualizado (PEI) para estudantes com deficiência.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Plano Educacional Individualizado</CardTitle>
            <CardDescription>
              Explore os módulos do PEI e complete as informações necessárias para cada estudante.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="tab1" className="space-y-4">
              <TabsList className="flex flex-wrap w-full h-auto">
                <TabsTrigger value="tab1" className="flex-grow">1. Informações educacionais atuais</TabsTrigger>
                <TabsTrigger value="tab2" className="flex-grow">2. Autorização para avaliação</TabsTrigger>
                <TabsTrigger value="tab3" className="flex-grow">3. Dados pessoais do estudante</TabsTrigger>
                <TabsTrigger value="tab4" className="flex-grow">4. Dados pessoais da família</TabsTrigger>
                <TabsTrigger value="tab5" className="flex-grow">5. Escolarização prévia (família)</TabsTrigger>
                <TabsTrigger value="tab6" className="flex-grow">6. Escolarização prévia (instituição)</TabsTrigger>
                <TabsTrigger value="tab7" className="flex-grow">7. Etapas para elaboração do PEI</TabsTrigger>
                <TabsTrigger value="tab8" className="flex-grow">8. Componentes curriculares</TabsTrigger>
                <TabsTrigger value="tab9" className="flex-grow">9. Equipe para elaboração do PEI</TabsTrigger>
                <TabsTrigger value="tab10" className="flex-grow">10. Caracterização do estudante</TabsTrigger>
                <TabsTrigger value="tab11" className="flex-grow">11. Elaboração do Plano de Ação</TabsTrigger>
              </TabsList>

              {/* Tab content placeholders - each would be built out with relevant form controls */}
              <TabsContent value="tab1" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">1. Informações educacionais atuais</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão inseridas informações sobre a situação educacional atual do estudante com deficiência.
                </p>
              </TabsContent>
              
              <TabsContent value="tab2" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">2. Autorização para avaliação e elaboração do PEI</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão inseridas informações sobre as autorizações necessárias para avaliar o estudante e elaborar o PEI.
                </p>
              </TabsContent>
              
              <TabsContent value="tab3" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">3. Dados pessoais do estudante com deficiência</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão inseridas informações pessoais do estudante com deficiência.
                </p>
              </TabsContent>
              
              <TabsContent value="tab4" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">4. Dados pessoais da família do estudante</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão inseridas informações sobre a família do estudante.
                </p>
              </TabsContent>
              
              <TabsContent value="tab5" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">5. Escolarização prévia informada pela família</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão inseridas informações sobre a escolarização prévia do estudante, conforme relatado pela família.
                </p>
              </TabsContent>
              
              <TabsContent value="tab6" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">6. Escolarização informada pela instituição anterior</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão inseridas informações sobre a escolarização do estudante, conforme informado pela instituição de ensino anterior.
                </p>
              </TabsContent>
              
              <TabsContent value="tab7" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">7. Etapas para elaboração do PEI</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão descritas as etapas necessárias para a elaboração adequada do PEI.
                </p>
              </TabsContent>
              
              <TabsContent value="tab8" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">8. Componentes curriculares e validade do PEI</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui serão definidos os componentes curriculares adaptados e o período de validade do PEI.
                </p>
              </TabsContent>
              
              <TabsContent value="tab9" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">9. Equipe para elaboração do PEI</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui será definida a equipe multidisciplinar responsável pela elaboração do PEI.
                </p>
              </TabsContent>
              
              <TabsContent value="tab10" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">10. Caracterização do estudante na sala comum</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui será feita a caracterização do estudante com deficiência no contexto da sala de aula comum.
                </p>
              </TabsContent>
              
              <TabsContent value="tab11" className="p-4 border rounded-md min-h-[300px]">
                <h3 className="text-lg font-medium mb-4">11. Elaboração do Plano de Ação do PEI</h3>
                <p className="text-muted-foreground">
                  Este módulo está em desenvolvimento. Aqui será elaborado o plano de ação detalhado para implementação do PEI.
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default PEIModules;
