import React, { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, BookOpen, Users } from "lucide-react";

export interface TeacherBond {
  discipline: string;
  turno: string | null;
  role: string;
  userDisciplineId: string;
  courseContext: {
    courseName: string;
    nivel: string | null;
    formacao: string | null;
    periodNumber: number;
    periodType: 'year' | 'period';
  } | null;
}

export interface TeacherBondsData {
  teacherId: string;
  teacherName: string;
  bonds: TeacherBond[];
  hasPEAs: boolean;
  hasRAIs: boolean;
  canDelete: boolean;
}

interface TeacherBondsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (bondIds: string[]) => void;
  onDeactivate: (bondIds: string[]) => void;
  bondsData: TeacherBondsData | null;
  originBondId?: string | null;
}

export const TeacherBondsDialog: React.FC<TeacherBondsDialogProps> = ({
  open,
  onOpenChange,
  onRemove,
  onDeactivate,
  bondsData,
  originBondId
}) => {
  const [selectedBonds, setSelectedBonds] = useState<string[]>([]);

  useEffect(() => {
    if (open && bondsData) {
      // Se tem originBondId, pré-selecionar
      if (originBondId && bondsData.bonds.some(b => b.userDisciplineId === originBondId)) {
        setSelectedBonds([originBondId]);
      } else {
        setSelectedBonds([]);
      }
    }
  }, [open, bondsData, originBondId]);

  if (!bondsData) return null;

  const { teacherName, bonds, hasPEAs, hasRAIs, canDelete } = bondsData;

  const toggleBond = (bondId: string) => {
    setSelectedBonds(prev =>
      prev.includes(bondId)
        ? prev.filter(id => id !== bondId)
        : [...prev, bondId]
    );
  };

  const toggleAll = () => {
    if (selectedBonds.length === bonds.length) {
      setSelectedBonds([]);
    } else {
      setSelectedBonds(bonds.map(b => b.userDisciplineId));
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {canDelete ? 'Confirmar Remoção de Docente' : 'Desativar Docente'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Docente: <strong>{teacherName}</strong>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          {/* Vínculos Ativos */}
          {bonds.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Vínculos Ativos ({bonds.length})
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleAll}
                >
                  {selectedBonds.length === bonds.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
                </Button>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {bonds.map((bond) => (
                  <div
                    key={bond.userDisciplineId}
                    className="flex items-start gap-3 p-3 bg-muted rounded-lg"
                  >
                    <Checkbox
                      checked={selectedBonds.includes(bond.userDisciplineId)}
                      onCheckedChange={() => toggleBond(bond.userDisciplineId)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-2">
                      <p className="font-medium">{bond.discipline}</p>
                      
                      {bond.courseContext && (
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>
                            <strong>Curso:</strong> {bond.courseContext.courseName}
                            {bond.courseContext.nivel && ` - ${bond.courseContext.nivel}`}
                            {bond.courseContext.formacao && ` - ${bond.courseContext.formacao}`}
                          </p>
                          <p>
                            <strong>Período:</strong> {bond.courseContext.periodNumber}º {
                              bond.courseContext.periodType === 'year' ? 'Ano' : 'Período'
                            }
                          </p>
                        </div>
                      )}
                      
                      <div className="flex gap-2 flex-wrap">
                        {bond.turno && (
                          <Badge variant="outline" className="text-xs">
                            {bond.turno}
                          </Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">
                          {bond.role === 'titular' ? 'Titular' : 'Substituto'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Avisos sobre dados vinculados */}
          {(hasPEAs || hasRAIs) && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Atenção!</strong> Este docente possui dados vinculados:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  {hasPEAs && (
                    <li className="flex items-center gap-2">
                      <Users className="h-3 w-3" />
                      <span>PEAs (Planos de Ensino Adaptados)</span>
                    </li>
                  )}
                  {hasRAIs && (
                    <li className="flex items-center gap-2">
                      <Users className="h-3 w-3" />
                      <span>RAIs (Relatórios de Acompanhamento Individual)</span>
                    </li>
                  )}
                </ul>
                <p className="mt-3 text-sm">
                  {canDelete 
                    ? "Recomendamos desativar ao invés de remover para preservar o histórico."
                    : "Não é possível remover. Use a opção 'Desativar' para preservar os dados."}
                </p>
              </AlertDescription>
            </Alert>
          )}

          {/* Informação sobre desativação */}
          <Alert>
            <AlertDescription className="text-sm">
              <strong>Desativar:</strong> O docente não aparecerá mais para seleção, mas todos os dados serão preservados.
              <br />
              {canDelete && (
                <>
                  <strong className="mt-2 inline-block">Remover:</strong> Remove o vínculo permanentemente (use apenas se não houver dados dependentes).
                </>
              )}
            </AlertDescription>
          </Alert>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={() => onDeactivate(selectedBonds)} 
            className="bg-orange-600 hover:bg-orange-700"
            disabled={selectedBonds.length === 0}
          >
            Desativar Selecionados ({selectedBonds.length})
          </AlertDialogAction>
          {canDelete && (
            <AlertDialogAction 
              onClick={() => onRemove(selectedBonds)} 
              className="bg-destructive hover:bg-destructive/90"
              disabled={selectedBonds.length === 0}
            >
              Remover Selecionados ({selectedBonds.length})
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
