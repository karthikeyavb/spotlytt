const supabase = require('./config/supabase');

async function inspect() {
    console.log("Inspecting follows table...");
    const { data, error } = await supabase
        .from('follows')
        .select('*')
        .limit(1);

    if (error) {
        console.error("Error:", error);
    } else {
        console.log("Data:", data);
        if (data.length > 0) {
            console.log("Columns:", Object.keys(data[0]));
        } else {
            console.log("Table is empty, cannot infer columns easily via select. Trying to insert a dummy with potential status...");
            // user 1 and 2 likely exist or I can fail.
        }
    }
}

inspect();
