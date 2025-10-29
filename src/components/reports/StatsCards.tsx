import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, FileCheck, ClipboardList, MessageSquare } from "lucide-react";
import { useIsMobile } from '@/hooks/use-mobile';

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
  const isMobile = useIsMobile();

  const getStatusBadge = (status: string, count: number) => {
    const variant = status === 'Finalizado' ? 'default' : 
                   status === 'Em elaboração' ? 'secondary' : 'outline';
    return (
      <Badge key={status} variant={variant} className={isMobile ? "text-[10px] px-1.5 py-0" : "text-xs"}>
        {status}: {count}
      </Badge>
    );
  };

  return (
    <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isMobile ? 'pb-1.5' : 'pb-2'}`}>
          <CardTitle className={isMobile ? "text-xs font-medium" : "text-sm font-medium"}>PAEEs</CardTitle>
          <FileText className={isMobile ? "h-3.5 w-3.5 text-muted-foreground" : "h-4 w-4 text-muted-foreground"} />
        </CardHeader>
        <CardContent className={isMobile ? "pt-1" : ""}>
          <div className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>{paees.total}</div>
          <div className={`flex flex-wrap gap-1 ${isMobile ? 'mt-1.5' : 'mt-2'}`}>
            {paees.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isMobile ? 'pb-1.5' : 'pb-2'}`}>
          <CardTitle className={isMobile ? "text-xs font-medium" : "text-sm font-medium"}>PEIs</CardTitle>
          <FileCheck className={isMobile ? "h-3.5 w-3.5 text-muted-foreground" : "h-4 w-4 text-muted-foreground"} />
        </CardHeader>
        <CardContent className={isMobile ? "pt-1" : ""}>
          <div className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>{peis.total}</div>
          <div className={`flex flex-wrap gap-1 ${isMobile ? 'mt-1.5' : 'mt-2'}`}>
            {peis.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isMobile ? 'pb-1.5' : 'pb-2'}`}>
          <CardTitle className={isMobile ? "text-xs font-medium" : "text-sm font-medium"}>PEAs</CardTitle>
          <ClipboardList className={isMobile ? "h-3.5 w-3.5 text-muted-foreground" : "h-4 w-4 text-muted-foreground"} />
        </CardHeader>
        <CardContent className={isMobile ? "pt-1" : ""}>
          <div className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>{peas.total}</div>
          <div className={`flex flex-wrap gap-1 ${isMobile ? 'mt-1.5' : 'mt-2'}`}>
            {peas.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isMobile ? 'pb-1.5' : 'pb-2'}`}>
          <CardTitle className={isMobile ? "text-xs font-medium" : "text-sm font-medium"}>RAIs</CardTitle>
          <MessageSquare className={isMobile ? "h-3.5 w-3.5 text-muted-foreground" : "h-4 w-4 text-muted-foreground"} />
        </CardHeader>
        <CardContent className={isMobile ? "pt-1" : ""}>
          <div className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>{rais.total}</div>
          <div className={`flex flex-wrap gap-1 ${isMobile ? 'mt-1.5' : 'mt-2'}`}>
            {rais.byStatus.map(s => getStatusBadge(s.status, s.count))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
