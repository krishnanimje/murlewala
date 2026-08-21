import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function setupAdmin() {
  const email = 'admin@murliwala.com';
  const password = 'murlewala@0123';
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (error) {
    console.error("SignUp Error:", error.message);
  } else {
    console.log("Admin user created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);
  }
}
setupAdmin();
