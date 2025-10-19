import { UserBond } from '@/types/userBonds';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { RefreshCw } from 'lucide-react';

interface BondSwitcherProps {
  bonds: UserBond[];
  activeBond: UserBond | null;
  onSwitch: (bondId: string) => void;
  loading?: boolean;
}

const BondSwitcher = ({ bonds, activeBond, onSwitch, loading }: BondSwitcherProps) => {
  if (bonds.length <= 1) return null;

  return (
    <div className="flex items-center gap-2">
      <RefreshCw className="h-4 w-4 text-muted-foreground hidden sm:block" />
      <Select
        value={activeBond?.id || ''}
        onValueChange={onSwitch}
        disabled={loading}
      >
        <SelectTrigger className="w-[140px] sm:w-[180px] md:w-[200px]">
          <SelectValue placeholder="Selecione um vínculo">
            {activeBond && (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {activeBond.type}
                </Badge>
                <span className="text-sm truncate">{activeBond.identifier}</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {bonds.map((bond) => (
            <SelectItem key={bond.id} value={bond.id}>
              <div className="flex items-center gap-2">
                <Badge 
                  variant={bond.active ? "default" : "secondary"} 
                  className="text-xs"
                >
                  {bond.type}
                </Badge>
                <span>{bond.identifier}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default BondSwitcher;
