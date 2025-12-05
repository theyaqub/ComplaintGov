export type ComplaintStatus = 'open' | 'in_progress' | 'resolved';
export type ComplaintCategory = 'pothole' | 'streetlight' | 'garbage' | 'drainage' | 'other';

export interface Complaint {
  id: string;
  name: string;
  email: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  image_url: string | null;
  admin_notes: string | null;
  assigned_to: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      complaints: {
        Row: Complaint;
        Insert: Omit<Complaint, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Complaint, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}
