const supabase = require('./config/supabase');

const debugFollows = async () => {
    try {
        console.log("Fetching all follows...");
        const { data: follows, error } = await supabase
            .from('follows')
            .select('*');

        if (error) {
            console.error("Error fetching follows:", error);
        } else {
            console.log("Follows Table Data:");
            console.table(follows);
        }
    } catch (err) {
        console.error("Unexpected error:", err);
    }
};

debugFollows();
