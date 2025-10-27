import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, FileCheck, ClipboardList, MessageSquare } from "lucide-react";

interface StatusCount {
  status: string;
  count: number;
}

interface StatsCardsProps {
  paees: { total: number; byStatus: StatusCount[] };
  peis: { total: number; byStatus: StatusCount[] };
  peas: { total: number; byStatus: StatusCount[] };
  rais: { total: number; byStatus: StatusCount[] };
}

export const StatsCards = ({ paees, peis, peas, rais }: StatsCardsProps) => {
  const getStatusBadge = (status: string, count: number) => {
    const variant = status === 'Finalizado' ? 'default' : 
                   status === 'Em elaboração' ? 'secondary' : 'outline';
    return (
      <Badge key={status} variant={variant} className="text-xs">
        {status}: {count}
      </Badge>
    );
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">PAEEs</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{paees.total}</div>
          <div className="flex flex-wrap gap-1 mt-2">
            {paees.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">PEIs</CardTitle>
          <FileCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{peis.total}</div>
          <div className="flex flex-wrap gap-1 mt-2">
            {peis.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">PEAs</CardTitle>
          <ClipboardList className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{peas.total}</div>
          <div className="flex flex-wrap gap-1 mt-2">
            {peas.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">RAIs</CardTitle>
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{rais.total}</div>
          <div className="flex flex-wrap gap-1 mt-2">
            {rais.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
