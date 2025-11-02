import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface StudentDocumentSelectorProps {
  documents: any[];
  reportType: 'paees' | 'peis' | 'peas' | 'rais';
  selectedId: string;
  onSelect: (id: string) => void;
  getDocumentLabel: (doc: any) => string;
}

export function StudentDocumentSelector({
  documents,
  selectedId,
  onSelect,
  getDocumentLabel,
}: StudentDocumentSelectorProps) {
  const [open, setOpen] = useState(false);

  const getStudentInfo = (doc: any) => {
    // Estruturas diferentes para cada tipo de documento
    let student = null;
    
    if (doc.student) {
      // PAEE: doc.student
      student = doc.student;
    } else if (doc.paee?.student) {
      // PEI: doc.paee.student
      student = doc.paee.student;
    } else if (doc.pei_discipline?.pei?.paee?.student) {
      // PEA: doc.pei_discipline.pei.paee.student
      student = doc.pei_discipline.pei.paee.student;
    } else if (doc.pea?.pei_discipline?.pei?.paee?.student) {
      // RAI: doc.pea.pei_discipline.pei.paee.student
      student = doc.pea.pei_discipline.pei.paee.student;
    }
    
    return {
      name: student?.name || "Estudante desconhecido",
      identifier: student?.identifier || "",
    };
  };

  const selectedDoc = documents.find((doc) => doc.id === selectedId);
  const selectedLabel = selectedDoc ? getDocumentLabel(selectedDoc) : "Selecione um estudante";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar por nome ou matrícula..." />
          <CommandList>
            <CommandEmpty>Nenhum estudante encontrado.</CommandEmpty>
            <CommandGroup>
              {documents
                .sort((a, b) => {
                  const aInfo = getStudentInfo(a);
                  const bInfo = getStudentInfo(b);
                  return aInfo.name.localeCompare(bInfo.name);
                })
                .map((doc) => {
                  const studentInfo = getStudentInfo(doc);
                  const label = getDocumentLabel(doc);
                  const searchValue = `${studentInfo.name} ${studentInfo.identifier} ${label}`.toLowerCase();

                  return (
                    <CommandItem
                      key={doc.id}
                      value={searchValue}
                      onSelect={() => {
                        onSelect(doc.id);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedId === doc.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col">
                        <span className="font-medium">{studentInfo.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {studentInfo.identifier && `Matrícula: ${studentInfo.identifier} • `}
                          {label}
                        </span>
                      </div>
                    </CommandItem>
                  );
                })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
