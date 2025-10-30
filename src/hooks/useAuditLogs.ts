import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  old_data?: any;
  new_data?: any;
  user_id?: string;
  user_email?: string;
  created_at: string;
}

export const useAuditLogs = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [totalRecords, setTotalRecords] = useState(0);
  const { toast } = useToast();

  const totalPages = Math.ceil(totalRecords / pageSize);

  const fetchLogs = async (filters?: {
    table_name?: string;
    action?: string;
    user_email?: string;
    start_date?: string;
    end_date?: string;
  }, pageNum: number = page) => {
    try {
      setLoading(true);
      
      // Build base query for data
      let query = supabase
        .from('audit_logs')
        .select('id, table_name, record_id, action, old_data, new_data, user_id, user_email, created_at', { count: 'exact' })
        .order('created_at', { ascending: false });

      // Build count query
      let countQuery = supabase
        .from('audit_logs')
        .select('id, table_name, record_id, action, old_data, new_data, user_id, user_email, created_at', { count: 'exact', head: true });

      // Apply filters to both queries
      if (filters?.table_name) {
        query = query.eq('table_name', filters.table_name);
        countQuery = countQuery.eq('table_name', filters.table_name);
      }
      if (filters?.action) {
        query = query.eq('action', filters.action);
        countQuery = countQuery.eq('action', filters.action);
      }
      if (filters?.user_email) {
        query = query.eq('user_email', filters.user_email);
        countQuery = countQuery.eq('user_email', filters.user_email);
      }
      if (filters?.start_date) {
        query = query.gte('created_at', filters.start_date);
        countQuery = countQuery.gte('created_at', filters.start_date);
      }
      if (filters?.end_date) {
        query = query.lte('created_at', filters.end_date);
        countQuery = countQuery.lte('created_at', filters.end_date);
      }

      // Apply pagination
      const from = (pageNum - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;
      setLogs((data || []) as AuditLog[]);
      setTotalRecords(count || 0);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar logs",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const nextPage = () => {
    if (page < totalPages) {
      const newPage = page + 1;
      setPage(newPage);
      fetchLogs(undefined, newPage);
    }
  };

  const previousPage = () => {
    if (page > 1) {
      const newPage = page - 1;
      setPage(newPage);
      fetchLogs(undefined, newPage);
    }
  };

  const goToPage = (pageNum: number) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setPage(pageNum);
      fetchLogs(undefined, pageNum);
    }
  };

  const changePageSize = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
    fetchLogs(undefined, 1);
  };

  return {
    logs,
    loading,
    page,
    pageSize,
    totalPages,
    totalRecords,
    fetchLogs: (filters?: any) => {
      setPage(1);
      fetchLogs(filters, 1);
    },
    refetch: fetchLogs,
    nextPage,
    previousPage,
    goToPage,
    changePageSize
  };
};
