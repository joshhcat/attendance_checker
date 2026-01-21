import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://qvlevkrbxbiqlocjlqct.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2bGV2a3JieGJpcWxvY2pscWN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5ODQ3MzAsImV4cCI6MjA4NDU2MDczMH0.X9W0Bhv0g_RDRaOk02I_hFNSV6DaX4g-t5YCaz3_GB4';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

// Database types
export interface Attendance {
  id: string;
  user_id: string;
  date: string;
  time_in: string | null;
  time_out: string | null;
}

export interface User {
  id: string;
  email: string;
}


