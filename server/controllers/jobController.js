const supabase = require('../config/supabase');

exports.getAllJobs = async (req, res) => {
    try {
        const { data: jobs, error } = await supabase
            .from('jobs')
            .select(`
                *,
                recruiter:users(full_name, avatar_url)
            `)
            .order('posted_at', { ascending: false });

        if (error) throw error;

        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getJobById = async (req, res) => {
    try {
        const { id } = req.params;
        const { data: job, error } = await supabase
            .from('jobs')
            .select(`
                *,
                recruiter:users(full_name, avatar_url)
            `)
            .eq('id', id)
            .single();

        if (error) return res.status(404).json({ message: 'Job not found' });

        res.json(job);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.applyForJob = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId, coverLetter, resumeUrl } = req.body;

        // Check if already applied
        const { data: existingApp } = await supabase
            .from('applications')
            .select('*')
            .match({ job_id: id, applicant_id: userId })
            .single();

        if (existingApp) {
            return res.status(400).json({ message: 'Already applied' });
        }

        const { data: application, error } = await supabase
            .from('applications')
            .insert([
                {
                    job_id: id,
                    applicant_id: userId,
                    cover_letter: coverLetter,
                    resume_url: resumeUrl
                }
            ])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message: 'Application submitted', application });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
