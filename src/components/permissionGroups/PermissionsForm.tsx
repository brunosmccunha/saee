
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { PermissionType, Profile } from '@/types/permissionGroups';

interface PermissionsFormProps {
  open: boolean;
  profile: Profile | null;
  onClose: () => void;
  onSave: (profileId: string, permissions: PermissionType[]) => Promise<void>;
}

interface PermissionSection {
  title: string;
  permissions: { value: PermissionType; label: string }[];
}

const permissionSections: PermissionSection[] = [
  {
    title: "Menu Dashboard",
    permissions: [
      { value: "view_dashboard", label: "Visualizar o que tiver no menu Dashboard" }
    ]
  },
  {
    title: "Menu PEIs",
    permissions: [
      { value: "add_pei", label: "Adicionar PEI" },
      { value: "edit_pei", label: "Editar PEI" },
      { value: "delete_pei", label: "Excluir PEI" },
      { value: "view_pei", label: "Visualizar o que tiver no menu PEIs" }
    ]
  },
  {
    title: "Menu Usuários",
    permissions: [
      { value: "add_user", label: "Adicionar usuário" },
      { value: "edit_user", label: "Editar usuário" },
      { value: "delete_user", label: "Excluir usuário" },
      { value: "view_user", label: "Visualizar o que tiver no menu Usuários" }
    ]
  },
  {
    title: "Menu Grupos de Permissão",
    permissions: [
      { value: "add_group", label: "Adicionar Grupo" },
      { value: "edit_group", label: "Editar Grupo" },
      { value: "delete_group", label: "Excluir Grupo" },
      { value: "view_group", label: "Visualizar o que tiver no menu Grupos de Permissão" }
    ]
  },
  {
    title: "Menu Cursos",
    permissions: [
      { value: "add_course", label: "Adicionar curso" },
      { value: "edit_course", label: "Editar curso" },
      { value: "delete_course", label: "Excluir curso" },
      { value: "view_course", label: "Visualizar o que tiver no menu Cursos" }
    ]
  },
  {
    title: "Menu Módulos PEI",
    permissions: [
      { value: "view_pei_module", label: "Visualizar o que tiver no menu Módulos PEI" }
    ]
  },
  {
    title: "Menu Relatórios",
    permissions: [
      { value: "generate_report", label: "Adicionar Gerar relatório" },
      { value: "view_report", label: "Visualizar o que tiver no menu Relatórios" }
    ]
  },
  {
    title: "Menu Demandas",
    permissions: [
      { value: "add_demand", label: "Adicionar demanda" },
      { value: "edit_demand", label: "Editar demanda" },
      { value: "delete_demand", label: "Excluir demanda" },
      { value: "view_demand", label: "Visualizar o que tiver no menu Demandas" }
    ]
  }
];

const PermissionsForm: React.FC<PermissionsFormProps> = ({ open, profile, onClose, onSave }) => {
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionType[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize selected permissions from profile
  useEffect(() => {
    if (profile && profile.permissions) {
      setSelectedPermissions(
        profile.permissions.map(p => p.permission)
      );
    } else {
      setSelectedPermissions([]);
    }
  }, [profile]);

  const handleTogglePermission = (permission: PermissionType) => {
    setSelectedPermissions(prevPermissions => {
      if (prevPermissions.includes(permission)) {
        return prevPermissions.filter(p => p !== permission);
      } else {
        return [...prevPermissions, permission];
      }
    });
  };

  const handleSelectAllInSection = (section: PermissionSection) => {
    const sectionPermissions = section.permissions.map(p => p.value);
    const allSelected = sectionPermissions.every(p => selectedPermissions.includes(p));
    
    if (allSelected) {
      // Deselect all in section
      setSelectedPermissions(prevPermissions => 
        prevPermissions.filter(p => !sectionPermissions.includes(p))
      );
    } else {
      // Select all in section
      setSelectedPermissions(prevPermissions => {
        const newPermissions = [...prevPermissions];
        sectionPermissions.forEach(p => {
          if (!newPermissions.includes(p)) {
            newPermissions.push(p);
          }
        });
        return newPermissions;
      });
    }
  };

  const handleSubmit = async () => {
    if (!profile) return;
    
    setIsSubmitting(true);
    await onSave(profile.id, selectedPermissions);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Permissões do Perfil: {profile?.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          {permissionSections.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-md font-semibold">{section.title}</Label>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleSelectAllInSection(section)}
                  >
                    {section.permissions.every(p => selectedPermissions.includes(p.value)) 
                      ? "Desmarcar todos" 
                      : "Marcar todos"}
                  </Button>
                </div>
              </div>
              <div className="space-y-2 pl-4">
                {section.permissions.map((permission, pidx) => (
                  <div key={pidx} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`permission-${permission.value}`}
                      checked={selectedPermissions.includes(permission.value)}
                      onCheckedChange={() => handleTogglePermission(permission.value)}
                    />
                    <Label 
                      htmlFor={`permission-${permission.value}`}
                      className="cursor-pointer"
                    >
                      {permission.label}
                    </Label>
                  </div>
                ))}
              </div>
              {idx < permissionSections.length - 1 && <Separator />}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button 
            className="bg-brasil-green hover:bg-brasil-green/90"
            onClick={handleSubmit}
            disabled={isSubmitting || !profile}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PermissionsForm;
