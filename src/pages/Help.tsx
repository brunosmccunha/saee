import React, { useState, useMemo } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HelpSearch } from '@/components/help/HelpSearch';
import { HelpCard } from '@/components/help/HelpCard';
import { FlowDiagram } from '@/components/help/FlowDiagram';
import { helpTopics, helpCategories, glossary } from '@/data/helpContent';
import { systemFlows } from '@/data/systemFlows';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Search as SearchIcon, Workflow } from 'lucide-react';

const Help: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Filtrar tópicos
  const filteredTopics = useMemo(() => {
    let topics = helpTopics;

    // Filtrar por categoria
    if (selectedCategory !== 'all') {
      topics = topics.filter(topic => topic.category === selectedCategory);
    }

    // Filtrar por busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      topics = topics.filter(topic =>
        topic.title.toLowerCase().includes(query) ||
        topic.description.toLowerCase().includes(query) ||
        topic.keywords.some(keyword => keyword.toLowerCase().includes(query)) ||
        topic.steps.some(step => step.toLowerCase().includes(query))
      );
    }

    return topics;
  }, [searchQuery, selectedCategory]);

  return (
    <MainLayout>
      <div className="space-y-6 py-6 pb-16">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-primary" />
            Central de Ajuda
          </h1>
          <p className="text-muted-foreground mt-2">
            Encontre orientações, tutoriais e respostas para suas dúvidas sobre o sistema SAEE.
          </p>
        </div>

        {/* Busca */}
        <HelpSearch value={searchQuery} onChange={setSearchQuery} />

        {/* Tabs */}
        <Tabs defaultValue="tutorials" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tutorials">Tutoriais</TabsTrigger>
            <TabsTrigger value="flows">Fluxos do Sistema</TabsTrigger>
            <TabsTrigger value="glossary">Glossário</TabsTrigger>
          </TabsList>

          {/* Tutoriais */}
          <TabsContent value="tutorials" className="space-y-6">
            {/* Filtros de categoria */}
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setSelectedCategory('all')}
              >
                Todas as Categorias
              </Badge>
              {helpCategories.map(category => (
                <Badge
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.label}
                </Badge>
              ))}
            </div>

            {/* Resultados */}
            {filteredTopics.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredTopics.map(topic => {
                  const category = helpCategories.find(c => c.id === topic.category);
                  return (
                    <HelpCard
                      key={topic.id}
                      topic={topic}
                      categoryLabel={category?.label || topic.category}
                    />
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Nenhum resultado encontrado para "{searchQuery}"
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Tente usar outras palavras-chave ou navegue pelas categorias
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Fluxos do Sistema */}
          <TabsContent value="flows" className="space-y-6">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Workflow className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-lg mb-2">Fluxos Interativos do Sistema</h3>
                  <p className="text-muted-foreground">
                    Visualize os principais processos do sistema SAEE de forma gráfica e interativa.
                    Cada diagrama mostra o fluxo completo de uma funcionalidade, facilitando o entendimento
                    de como os diferentes componentes se relacionam.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {systemFlows.map(flow => (
                <FlowDiagram
                  key={flow.id}
                  title={flow.title}
                  description={flow.description}
                  mermaidCode={flow.mermaidCode}
                />
              ))}
            </div>
          </TabsContent>

          {/* Glossário */}
          <TabsContent value="glossary">
            <Card>
              <CardHeader>
                <CardTitle>Glossário de Termos</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  {glossary.map((item, index) => (
                    <div key={index} className="border-b pb-4 last:border-b-0">
                      <dt className="font-semibold text-primary mb-1">{item.term}</dt>
                      <dd className="text-muted-foreground">{item.definition}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Help;
