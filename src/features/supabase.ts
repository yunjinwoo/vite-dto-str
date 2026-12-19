
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://vtesppfrpjbsbkqwxoph.supabase.co',      // 프로젝트 URL
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0ZXNwcGZycGpic2JrcXd4b3BoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NTcwMTYsImV4cCI6MjExMzEzMzAxNn0.1zN8NdCrFclOdyL00AjBSG2-WEvHZmiMEasVSsI6BNk'  // 익명 공개 키
);