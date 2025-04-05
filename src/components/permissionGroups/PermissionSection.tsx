
import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { PermissionType } from '@/types/permissionGroups';
import PermissionCheckbox from './PermissionCheckbox';

export interface PermissionSectionData {
  title: string;
  permissions: { value: PermissionType; label: string }[];
}

interface PermissionSectionProps {
  section: PermissionSectionData;
  selectedPermissions: PermissionType[];
  onTogglePermission: (permission: PermissionType) => void;
  onSelectAllInSection: (section: PermissionSectionData) => void;
  isLastSection: boolean;
}

const PermissionSection: React.FC<PermissionSectionProps> = ({ 
  section, 
  selectedPermissions, 
  onTogglePermission, 
  onSelectAllInSection,
  isLastSection
}) => {
  const allSelected = section.permissions.every(p => 
    selectedPermissions.includes(p.value)
  );

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label className="text-md font-semibold">{section.title}</Label>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => onSelectAllInSection(section)}
        >
          {allSelected ? "Desmarcar todos" : "Marcar todos"}
        </Button>
      </div>
      <div className="space-y-2 pl-4">
        {section.permissions.map((permission, pidx) => (
          <PermissionCheckbox 
            key={pidx}
            permission={permission.value}
            label={permission.label}
            checked={selectedPermissions.includes(permission.value)}
            onToggle={onTogglePermission}
          />
        ))}
      </div>
      {!isLastSection && <Separator />}
    </div>
  );
};

export default PermissionSection;
