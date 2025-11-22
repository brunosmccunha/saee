import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface SortOption<T> {
  label: string;
  value: string;
  sortFn: (a: T, b: T) => number;
}

interface PaginatedSearchableListProps<T> {
  items: T[];
  searchFields: (item: T) => string[];
  renderItem: (item: T) => React.ReactNode;
  itemsPerPage?: number;
  sortOptions?: SortOption<T>[];
  emptyMessage?: string;
  searchPlaceholder?: string;
}

export function PaginatedSearchableList<T>({
  items,
  searchFields,
  renderItem,
  itemsPerPage = 10,
  sortOptions = [],
  emptyMessage = 'Nenhum item encontrado',
  searchPlaceholder = 'Buscar...'
}: PaginatedSearchableListProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState(sortOptions[0]?.value || '');

  // Filtrar e ordenar items
  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Aplicar busca
    if (searchTerm.trim()) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(item => 
        searchFields(item).some(field => 
          field?.toLowerCase().includes(lowerSearch)
        )
      );
    }

    // Aplicar ordenação
    if (sortBy && sortOptions.length > 0) {
      const sortOption = sortOptions.find(opt => opt.value === sortBy);
      if (sortOption) {
        result.sort(sortOption.sortFn);
      }
    }

    return result;
  }, [items, searchTerm, sortBy, searchFields, sortOptions]);

  // Calcular paginação
  const totalPages = Math.ceil(filteredAndSortedItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredAndSortedItems.slice(startIndex, endIndex);

  // Reset para página 1 quando mudar busca ou ordenação
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controles de busca e ordenação */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        
        {sortOptions.length > 0 && (
          <Select value={sortBy} onValueChange={handleSortChange}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Ordenar por..." />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Contador de resultados */}
      <div className="text-sm text-muted-foreground">
        Mostrando {startIndex + 1}-{Math.min(endIndex, filteredAndSortedItems.length)} de {filteredAndSortedItems.length} resultado(s)
      </div>

      {/* Lista de items */}
      <div className="space-y-4">
        {currentItems.length > 0 ? (
          currentItems.map((item, index) => (
            <div key={startIndex + index}>
              {renderItem(item)}
            </div>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Nenhum resultado encontrado para "{searchTerm}"</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(pageNum)}
                  className="w-9"
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
