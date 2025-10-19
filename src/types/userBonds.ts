export interface UserBond {
  id: string;
  user_id: string;
  type: string;
  identifier: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateBondParams {
  user_id: string;
  type: string;
  identifier: string;
  active?: boolean;
}
