
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PermissionType, Profile } from '@/types/permissionGroups';
import PermissionSection from './PermissionSection';
import { permissionSections } from './permissionSectionsData';

interface PermissionsFormProps {
  open: boolean;
  profile: Profile | null;
  onClose: () => void;
  onSave: (profileId: string, permissions: PermissionType[]) => Promise<void>;
}

const PermissionsForm: React.FC<PermissionsFormProps> = ({ 
  open, 
  profile, 
  onClose, 
  onSave 
}) => {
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

  const handleSelectAllInSection = (section: typeof permissionSections[0]) => {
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
            <PermissionSection
              key={idx}
              section={section}
              selectedPermissions={selectedPermissions}
              onTogglePermission={handleTogglePermission}
              onSelectAllInSection={handleSelectAllInSection}
              isLastSection={idx === permissionSections.length - 1}
            />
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
