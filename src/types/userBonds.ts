export interface UserBond {
  id: string;
  user_id: string;
  type: string;
  identifier: string;
  active: boolean;
  is_in_use?: boolean;
  created_at: string;
  updated_at: string;
  course_period_id?: string;
  turno?: string;
  school_year?: number;
  course_period?: {
    id: string;
    period_number: number;
    period_type: 'year' | 'period';
    course?: {
      id: string;
      name: string;
      turnos?: string[];
    };
  };
}

export interface CreateBondParams {
  user_id: string;
  type: string;
  identifier: string;
  active?: boolean;
  course_period_id?: string;
  turno?: string;
  school_year?: number;
}
