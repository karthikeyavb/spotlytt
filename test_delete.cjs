require('dotenv').config({ path: './server/.env' });
const supabase = require('./server/config/supabase');

async function testDelete() {
    console.log("Testing deletion...");
    const { data, error } = await supabase
        .from('posts')
        .delete()
        .eq('id', '00000000-0000-0000-0000-000000000000')
        .select();

    console.log("Deleted data:", data);
    console.log("Delete error:", error);
}

testDelete();
