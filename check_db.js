import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function check() {
  const { data, error } = await supabase.from('orders').select('*');
  
  if (error) {
    console.error("Orders Select Error:", error.message);
  } else {
    console.log(`Orders Count: ${data.length}`);
    console.log("Latest 2 Orders:", data.slice(-2));
  }
}
check();
