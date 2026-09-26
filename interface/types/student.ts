export interface Student {
  id: number;
  username: string;
  created_at?: string;
  updated_at?: string;
  group_id: number;
  code?: number | null;
  phone_number?: string | null;
  parent_phone_1?: string | null;
  parent_phone_2?: string | null;
}
