
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ylristpxyfexkcnonvnd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlscmlzdHB4eWZleGtjbm9udm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MDgzMjgsImV4cCI6MjA4NTE4NDMyOH0.7gA8mGQ5FD7yk6IzfOYd-nxhLZIg2OBj3EEh8z1_7pU';

export const supabase = createClient(supabaseUrl, supabaseKey);
