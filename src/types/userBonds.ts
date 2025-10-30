export interface UserBond {
  id: string;
  user_id: string;
  type: string;
  identifier: string;
  active: boolean;
  is_in_use?: boolean;
  used_in_history?: boolean;
  created_at: string;
  updated_at: string;
  course_id?: string;
  turno?: string;
  course?: {
    id: string;
    name: string;
    turnos?: string[];
  };
}

export interface CreateBondParams {
  user_id: string;
  type: string;
  identifier: string;
  active?: boolean;
  course_id?: string;
  turno?: string;
}
