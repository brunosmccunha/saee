
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { PermissionType } from '@/types/permissionGroups';

interface PermissionCheckboxProps {
  permission: PermissionType;
  label: string;
  checked: boolean;
  onToggle: (permission: PermissionType) => void;
}

const PermissionCheckbox: React.FC<PermissionCheckboxProps> = ({ 
  permission, 
  label, 
  checked, 
  onToggle 
}) => {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox 
        id={`permission-${permission}`}
        checked={checked}
        onCheckedChange={() => onToggle(permission)}
      />
      <Label 
        htmlFor={`permission-${permission}`}
        className="cursor-pointer"
      >
        {label}
      </Label>
    </div>
  );
};

export default PermissionCheckbox;
