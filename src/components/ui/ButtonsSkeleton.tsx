import { Skeleton } from '@/components/ui/skeleton';

export function ButtonsSkeleton() {
  return (
    <div className="flex gap-2">
      <Skeleton className="h-9 w-9" />
      <Skeleton className="h-9 w-9" />
      <Skeleton className="h-9 w-9" />
      <Skeleton className="h-9 w-9" />
    </div>
  );
}
