require('dotenv').config();
const supabase = require('./config/supabase');

async function checkPost() {
    const { data } = await supabase.from('posts').select('*').eq('id', 'b5b2818a-bf30-4aa4-bce6-4723e531ac0d');
    console.log("Post exists:", data);
}
checkPost();
