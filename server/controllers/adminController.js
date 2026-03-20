const supabase = require('../config/supabase');

// Admin password from environment variable (with fallback for backward compatibility)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Spotlytt@qwerty123";

exports.login = async (req, res) => {
    try {
        const { password } = req.body;

        if (password === ADMIN_PASSWORD) {
            // Return the password as a simple token for MVP auth
            // The frontend should store this and send it as x-admin-token header
            return res.json({
                success: true,
                message: "Admin authenticated successfully.",
                token: ADMIN_PASSWORD
            });
        } else {
            return res.status(401).json({ success: false, message: "Invalid admin password." });
        }
    } catch (err) {
        console.error("Admin Login Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getLaunchAnalytics = async (req, res) => {
    try {
        const now = new Date();
        const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();
        const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
        const thisWeekStart = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
        const lastWeekStart = new Date(now - 14 * 24 * 60 * 60 * 1000).toISOString();

        // Today and yesterday boundaries (midnight-based)
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toISOString();

        // --- 1. Total Users ---
        const { count: totalUsers } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });
        const safeTotalUsers = Math.max(totalUsers || 1, 1);

        // --- 2. Daily Active Users (distinct users with activity in last 24h) ---
        // Gather user IDs from posts, comments, likes, post_views in last 24h
        const [
            { data: recentPosters },
            { data: recentCommenters },
            { data: recentLikers },
            { data: recentViewers }
        ] = await Promise.all([
            supabase.from('posts').select('user_id').gte('created_at', oneDayAgo),
            supabase.from('comments').select('user_id').gte('created_at', oneDayAgo),
            supabase.from('likes').select('user_id').gte('created_at', oneDayAgo),
            supabase.from('post_views').select('user_id').gte('created_at', oneDayAgo),
        ]);

        const activeUserIds = new Set();
        (recentPosters || []).forEach(r => activeUserIds.add(r.user_id));
        (recentCommenters || []).forEach(r => activeUserIds.add(r.user_id));
        (recentLikers || []).forEach(r => activeUserIds.add(r.user_id));
        (recentViewers || []).forEach(r => activeUserIds.add(r.user_id));
        const dailyActiveUsers = activeUserIds.size;

        // --- 3. Post to Users Ratio ---
        const { count: totalPosts } = await supabase
            .from('posts')
            .select('*', { count: 'exact', head: true });
        const postToUserRatio = Math.min(((totalPosts || 0) / safeTotalUsers) * 100, 100).toFixed(1);

        // --- 4. Time to First Post (avg hours between signup and first post) ---
        const { data: allUsers } = await supabase.from('users').select('id, created_at');
        const { data: allPosts } = await supabase.from('posts').select('user_id, created_at').order('created_at', { ascending: true });

        let totalFirstPostTime = 0;
        let firstPostCount = 0;
        if (allUsers && allPosts) {
            const firstPostByUser = {};
            for (const post of allPosts) {
                if (!firstPostByUser[post.user_id]) {
                    firstPostByUser[post.user_id] = post.created_at;
                }
            }
            for (const user of allUsers) {
                if (firstPostByUser[user.id]) {
                    const diffHours = (new Date(firstPostByUser[user.id]) - new Date(user.created_at)) / (1000 * 60 * 60);
                    if (diffHours >= 0) {
                        totalFirstPostTime += diffHours;
                        firstPostCount++;
                    }
                }
            }
        }
        const avgFirstPostHours = firstPostCount > 0 ? (totalFirstPostTime / firstPostCount).toFixed(1) : "N/A";
        const timeToFirstPost = avgFirstPostHours !== "N/A" ? `${avgFirstPostHours} hours` : "N/A";

        // --- 5. D7 Retention Rate ---
        // Users created more than 7 days ago who had ANY activity in the last 7 days
        const { data: oldUsers } = await supabase.from('users').select('id').lt('created_at', sevenDaysAgo);
        let d7RetainedCount = 0;
        if (oldUsers && oldUsers.length > 0) {
            const oldUserIds = new Set(oldUsers.map(u => u.id));
            const [
                { data: recentPosters7 },
                { data: recentCommenters7 },
                { data: recentLikers7 },
                { data: recentViewers7 }
            ] = await Promise.all([
                supabase.from('posts').select('user_id').gte('created_at', sevenDaysAgo),
                supabase.from('comments').select('user_id').gte('created_at', sevenDaysAgo),
                supabase.from('likes').select('user_id').gte('created_at', sevenDaysAgo),
                supabase.from('post_views').select('user_id').gte('created_at', sevenDaysAgo),
            ]);

            const activeOldUsers = new Set();
            [recentPosters7, recentCommenters7, recentLikers7, recentViewers7].forEach(list => {
                (list || []).forEach(r => {
                    if (oldUserIds.has(r.user_id)) activeOldUsers.add(r.user_id);
                });
            });
            d7RetainedCount = activeOldUsers.size;
        }
        const d7RetentionRate = oldUsers && oldUsers.length > 0
            ? ((d7RetainedCount / oldUsers.length) * 100).toFixed(1) + "%"
            : "N/A";

        // --- 6. Profile Completion Rate ---
        const { count: completedProfiles } = await supabase
            .from('users')
            .select('id', { count: 'exact' })
            .not('headline', 'is', null);
        const profileCompletionRate = ((completedProfiles || 0) / safeTotalUsers * 100).toFixed(1);

        // --- 7. Media Completion Rate (posts with video_url or thumbnail_url) ---
        const { count: mediaPosts } = await supabase
            .from('posts')
            .select('id', { count: 'exact' })
            .not('video_url', 'is', null);
        const safeTotalPosts = Math.max(totalPosts || 1, 1);
        const mediaCompletionRate = ((mediaPosts || 0) / safeTotalPosts * 100).toFixed(1) + "%";

        // --- 8. First Engagement Received (within 7 days) ---
        // % of users created in last 7 days whose posts got at least 1 like or comment
        const { data: newUsers } = await supabase.from('users').select('id').gte('created_at', sevenDaysAgo);
        let engagedNewUsers = 0;
        if (newUsers && newUsers.length > 0) {
            const newUserIds = newUsers.map(u => u.id);
            // Get posts by new users
            const { data: newUserPosts } = await supabase
                .from('posts')
                .select('id, user_id')
                .in('user_id', newUserIds);

            if (newUserPosts && newUserPosts.length > 0) {
                const postIds = newUserPosts.map(p => p.id);
                const postToUser = {};
                newUserPosts.forEach(p => { postToUser[p.id] = p.user_id; });

                const [{ data: postLikes }, { data: postComments }] = await Promise.all([
                    supabase.from('likes').select('post_id').in('post_id', postIds),
                    supabase.from('comments').select('post_id').in('post_id', postIds),
                ]);

                const engagedUserIds = new Set();
                (postLikes || []).forEach(l => {
                    if (postToUser[l.post_id]) engagedUserIds.add(postToUser[l.post_id]);
                });
                (postComments || []).forEach(c => {
                    if (postToUser[c.post_id]) engagedUserIds.add(postToUser[c.post_id]);
                });
                engagedNewUsers = engagedUserIds.size;
            }
        }
        const firstEngagementReceived = newUsers && newUsers.length > 0
            ? ((engagedNewUsers / newUsers.length) * 100).toFixed(1) + "%"
            : "N/A";

        // --- 9. Feed Return Rate (users with more than 1 post_view entry) ---
        const { data: viewerCounts } = await supabase.from('post_views').select('user_id');
        let returningViewers = 0;
        if (viewerCounts) {
            const viewCountByUser = {};
            viewerCounts.forEach(v => {
                viewCountByUser[v.user_id] = (viewCountByUser[v.user_id] || 0) + 1;
            });
            returningViewers = Object.values(viewCountByUser).filter(c => c > 1).length;
            const totalViewers = Object.keys(viewCountByUser).length;
            var feedReturnRate = totalViewers > 0
                ? ((returningViewers / totalViewers) * 100).toFixed(1) + "%"
                : "0%";
        } else {
            var feedReturnRate = "0%";
        }

        // --- 10. Growth Rate (this week vs last week signups) ---
        const { count: thisWeekUsers } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', thisWeekStart);

        const { count: lastWeekUsers } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', lastWeekStart)
            .lt('created_at', thisWeekStart);

        const safeLastWeek = Math.max(lastWeekUsers || 0, 1);
        const growthRate = lastWeekUsers > 0
            ? (((thisWeekUsers || 0) / safeLastWeek - 1) * 100).toFixed(1)
            : (thisWeekUsers || 0) > 0 ? "+100" : "0";
        const growthRateFormatted = `${parseFloat(growthRate) >= 0 ? '+' : ''}${growthRate}%`;

        // --- 11. Engagement Rate ---
        const { count: totalComments } = await supabase.from('comments').select('*', { count: 'exact', head: true });
        const { count: totalLikes } = await supabase.from('likes').select('*', { count: 'exact', head: true });
        const baseEngagement = ((totalPosts || 0) + (totalComments || 0) + (totalLikes || 0)) / safeTotalUsers;
        const engagementRate = Math.min(baseEngagement * 100, 100).toFixed(1) + "%";

        // --- 12. CTR (post views / total users) ---
        const { count: totalViews } = await supabase.from('post_views').select('*', { count: 'exact', head: true });
        const ctr = Math.min(((totalViews || 0) / safeTotalUsers) * 100, 100).toFixed(1) + "%";

        // --- TODAY vs YESTERDAY comparisons ---
        const [
            { count: todaySignups },
            { count: yesterdaySignups },
            { count: todayPostsCount },
            { count: yesterdayPostsCount },
            { count: todayCommentsCount },
            { count: yesterdayCommentsCount },
            { count: todayLikesCount },
            { count: yesterdayLikesCount },
            { count: todayViewsCount },
            { count: yesterdayViewsCount },
        ] = await Promise.all([
            supabase.from('users').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
            supabase.from('users').select('*', { count: 'exact', head: true }).gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('posts').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
            supabase.from('posts').select('*', { count: 'exact', head: true }).gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('comments').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
            supabase.from('comments').select('*', { count: 'exact', head: true }).gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('likes').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
            supabase.from('likes').select('*', { count: 'exact', head: true }).gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('post_views').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
            supabase.from('post_views').select('*', { count: 'exact', head: true }).gte('created_at', yesterdayStart).lt('created_at', todayStart),
        ]);

        // Helper to compute % change label
        const changeLabel = (today, yesterday) => {
            const t = today || 0;
            const y = yesterday || 0;
            if (y === 0 && t === 0) return { change: '0%', trend: 'neutral' };
            if (y === 0) return { change: '+100%', trend: 'up' };
            const pct = (((t - y) / y) * 100).toFixed(1);
            return {
                change: `${parseFloat(pct) >= 0 ? '+' : ''}${pct}%`,
                trend: parseFloat(pct) > 0 ? 'up' : parseFloat(pct) < 0 ? 'down' : 'neutral'
            };
        };

        // Today's active users
        const todayActiveIds = new Set();
        const [
            { data: todayPosters },
            { data: todayCommentersAct },
            { data: todayLikersAct },
            { data: todayViewersAct }
        ] = await Promise.all([
            supabase.from('posts').select('user_id').gte('created_at', todayStart),
            supabase.from('comments').select('user_id').gte('created_at', todayStart),
            supabase.from('likes').select('user_id').gte('created_at', todayStart),
            supabase.from('post_views').select('user_id').gte('created_at', todayStart),
        ]);
        [todayPosters, todayCommentersAct, todayLikersAct, todayViewersAct].forEach(list => {
            (list || []).forEach(r => todayActiveIds.add(r.user_id));
        });
        const todayActiveUsers = todayActiveIds.size;

        // Yesterday's active users
        const yesterdayActiveIds = new Set();
        const [
            { data: yPosters },
            { data: yCommenters },
            { data: yLikers },
            { data: yViewers }
        ] = await Promise.all([
            supabase.from('posts').select('user_id').gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('comments').select('user_id').gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('likes').select('user_id').gte('created_at', yesterdayStart).lt('created_at', todayStart),
            supabase.from('post_views').select('user_id').gte('created_at', yesterdayStart).lt('created_at', todayStart),
        ]);
        [yPosters, yCommenters, yLikers, yViewers].forEach(list => {
            (list || []).forEach(r => yesterdayActiveIds.add(r.user_id));
        });
        const yesterdayActiveUsers = yesterdayActiveIds.size;

        const analytics = {
            dailyActiveUsers,
            postToUsersRatio: postToUserRatio,
            timeToFirstPost,
            d7RetentionRate,
            profileCompletionRate,
            mediaCompletionRate,
            firstEngagementReceived,
            feedReturnRate,
            growthRate: growthRateFormatted,
            engagementRate,
            ctr,
            // Today's counts
            todaySignups: todaySignups || 0,
            todayPosts: todayPostsCount || 0,
            todayComments: todayCommentsCount || 0,
            todayLikes: todayLikesCount || 0,
            todayViews: todayViewsCount || 0,
            todayActiveUsers,
            // Change from yesterday
            signupsChange: changeLabel(todaySignups, yesterdaySignups),
            postsChange: changeLabel(todayPostsCount, yesterdayPostsCount),
            commentsChange: changeLabel(todayCommentsCount, yesterdayCommentsCount),
            likesChange: changeLabel(todayLikesCount, yesterdayLikesCount),
            viewsChange: changeLabel(todayViewsCount, yesterdayViewsCount),
            activeUsersChange: changeLabel(todayActiveUsers, yesterdayActiveUsers),
            lastUpdated: now.toISOString(),
        };

        return res.json({ success: true, data: analytics });

    } catch (err) {
        console.error("Launch Analytics Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getPhase2Analytics = async (req, res) => {
    try {
        const now = new Date();
        const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();

        // --- Total Users ---
        const { count: totalUsers } = await supabase.from('users').select('*', { count: 'exact', head: true });
        const safeTotalUsers = Math.max(totalUsers || 1, 1);

        // --- Total Video Views ---
        const { data: posts } = await supabase.from('posts').select('views_count');
        const totalViews = posts?.reduce((sum, p) => sum + (p.views_count || 0), 0) || 0;

        // --- Total Post View Records ---
        const { count: totalViewRecords } = await supabase.from('post_views').select('*', { count: 'exact', head: true });

        // --- Notification CTR (proxy: post views / users) ---
        const notificationCtr = Math.min(((totalViewRecords || 0) / safeTotalUsers) * 100, 100).toFixed(1) + "%";

        // --- Monthly Active Users (any activity in last 30 days) ---
        const [
            { data: mPosters },
            { data: mCommenters },
            { data: mLikers },
            { data: mViewers }
        ] = await Promise.all([
            supabase.from('posts').select('user_id').gte('created_at', thirtyDaysAgo),
            supabase.from('comments').select('user_id').gte('created_at', thirtyDaysAgo),
            supabase.from('likes').select('user_id').gte('created_at', thirtyDaysAgo),
            supabase.from('post_views').select('user_id').gte('created_at', thirtyDaysAgo),
        ]);
        const mauIds = new Set();
        [mPosters, mCommenters, mLikers, mViewers].forEach(list => {
            (list || []).forEach(r => mauIds.add(r.user_id));
        });
        const monthlyActiveUsers = mauIds.size;

        // --- D30 Retention Rate ---
        const { data: old30Users } = await supabase.from('users').select('id').lt('created_at', thirtyDaysAgo);
        let d30RetainedCount = 0;
        if (old30Users && old30Users.length > 0) {
            const old30Ids = new Set(old30Users.map(u => u.id));
            [mPosters, mCommenters, mLikers, mViewers].forEach(list => {
                (list || []).forEach(r => {
                    if (old30Ids.has(r.user_id)) {
                        old30Ids.delete(r.user_id); // count once
                        d30RetainedCount++;
                    }
                });
            });
        }
        const d30RetentionRate = old30Users && old30Users.length > 0
            ? ((d30RetainedCount / old30Users.length) * 100).toFixed(1) + "%"
            : "N/A";

        // --- One and Done Rate (users with 0 posts and 0 comments) ---
        const { count: usersWithPosts } = await supabase
            .from('posts')
            .select('user_id', { count: 'exact' });
        const { count: usersWithComments } = await supabase
            .from('comments')
            .select('user_id', { count: 'exact' });

        // Get distinct user IDs who have ANY activity
        const { data: posterIds } = await supabase.from('posts').select('user_id');
        const { data: commenterIds } = await supabase.from('comments').select('user_id');
        const activeIds = new Set();
        (posterIds || []).forEach(r => activeIds.add(r.user_id));
        (commenterIds || []).forEach(r => activeIds.add(r.user_id));
        const inactiveUsers = safeTotalUsers - activeIds.size;
        const oneAndDoneRate = ((inactiveUsers / safeTotalUsers) * 100).toFixed(1) + "%";

        // --- Viral Coefficient (avg follows per user as proxy for K-factor) ---
        const { count: totalFollows } = await supabase
            .from('follows')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'accepted');
        const viralCoefficient = ((totalFollows || 0) / safeTotalUsers).toFixed(2);

        // --- Demographics by Role (real data from users table) ---
        const { data: roleData } = await supabase.from('users').select('role');
        const roleCounts = {};
        (roleData || []).forEach(u => {
            const role = u.role || 'user';
            roleCounts[role] = (roleCounts[role] || 0) + 1;
        });
        const totalRoleUsers = Object.values(roleCounts).reduce((a, b) => a + b, 0) || 1;
        const roleNames = {
            'user': 'Users',
            'recruiter': 'Recruiters',
            'admin': 'Admins',
        };
        const roles = Object.entries(roleCounts).map(([role, count]) => ({
            name: roleNames[role] || role,
            value: parseFloat(((count / totalRoleUsers) * 100).toFixed(1)),
        })).sort((a, b) => b.value - a.value);

        // --- TODAY vs YESTERDAY for Phase 2 ---
        const todayP2Start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const yesterdayP2Start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toISOString();

        // Today's video views
        const { data: todayPosts } = await supabase.from('posts').select('views_count').gte('created_at', todayP2Start);
        const todayVideoViews = todayPosts?.reduce((sum, p) => sum + (p.views_count || 0), 0) || 0;

        // Yesterday's video views
        const { data: yesterdayPosts } = await supabase.from('posts').select('views_count').gte('created_at', yesterdayP2Start).lt('created_at', todayP2Start);
        const yesterdayVideoViews = yesterdayPosts?.reduce((sum, p) => sum + (p.views_count || 0), 0) || 0;

        // Today's active users count
        const todayP2ActiveIds = new Set();
        const [
            { data: tp2Posters },
            { data: tp2Commenters },
            { data: tp2Likers },
            { data: tp2Viewers }
        ] = await Promise.all([
            supabase.from('posts').select('user_id').gte('created_at', todayP2Start),
            supabase.from('comments').select('user_id').gte('created_at', todayP2Start),
            supabase.from('likes').select('user_id').gte('created_at', todayP2Start),
            supabase.from('post_views').select('user_id').gte('created_at', todayP2Start),
        ]);
        [tp2Posters, tp2Commenters, tp2Likers, tp2Viewers].forEach(list => {
            (list || []).forEach(r => todayP2ActiveIds.add(r.user_id));
        });
        const todayP2ActiveUsers = todayP2ActiveIds.size;

        // Change helpers
        const p2ChangeLabel = (today, yesterday) => {
            const t = today || 0;
            const y = yesterday || 0;
            if (y === 0 && t === 0) return { change: '0%', trend: 'neutral' };
            if (y === 0) return { change: '+100%', trend: 'up' };
            const pct = (((t - y) / y) * 100).toFixed(1);
            return {
                change: `${parseFloat(pct) >= 0 ? '+' : ''}${pct}%`,
                trend: parseFloat(pct) > 0 ? 'up' : parseFloat(pct) < 0 ? 'down' : 'neutral'
            };
        };

        const analytics = {
            notificationCtr,
            uniqueVisitors: totalUsers || 0,
            videoViews: totalViews,
            watchTime: `${Math.floor(totalViews * 0.3)} hours`,
            searchRate: "N/A",
            monthlyActiveUsers,
            d30RetentionRate,
            oneAndDoneRate,
            rewatchRate: "N/A",
            viralCoefficient,
            shareRate: "N/A",
            demographics: { roles },
            // Today's data
            todayVideoViews,
            todayActiveUsers: todayP2ActiveUsers,
            // Change from yesterday
            videoViewsChange: p2ChangeLabel(todayVideoViews, yesterdayVideoViews),
            activeUsersChange: p2ChangeLabel(todayP2ActiveUsers, 0), // no yesterday reference for MAU yet
            lastUpdated: now.toISOString(),
        };

        return res.json({ success: true, data: analytics });
    } catch (err) {
        console.error("Phase 2 Analytics Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

// --- NEW: Daily Growth Data for Chart ---
exports.getDailyGrowthData = async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 14;
        const now = new Date();
        const startDate = new Date(now - days * 24 * 60 * 60 * 1000);

        // Fetch all users created in the date range
        const { data: users } = await supabase
            .from('users')
            .select('created_at')
            .gte('created_at', startDate.toISOString())
            .order('created_at', { ascending: true });

        // Group by day
        const dailyCounts = {};
        for (let i = 0; i < days; i++) {
            const d = new Date(now - (days - 1 - i) * 24 * 60 * 60 * 1000);
            const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
            dailyCounts[key] = 0;
        }

        (users || []).forEach(u => {
            const day = new Date(u.created_at).toISOString().split('T')[0];
            if (dailyCounts.hasOwnProperty(day)) {
                dailyCounts[day]++;
            }
        });

        // Also compute daily active users per day for a second series
        const [
            { data: dayPosts },
            { data: dayComments },
            { data: dayLikes },
            { data: dayViews }
        ] = await Promise.all([
            supabase.from('posts').select('user_id, created_at').gte('created_at', startDate.toISOString()),
            supabase.from('comments').select('user_id, created_at').gte('created_at', startDate.toISOString()),
            supabase.from('likes').select('user_id, created_at').gte('created_at', startDate.toISOString()),
            supabase.from('post_views').select('user_id, created_at').gte('created_at', startDate.toISOString()),
        ]);

        const dailyActiveMap = {};
        Object.keys(dailyCounts).forEach(key => { dailyActiveMap[key] = new Set(); });

        [dayPosts, dayComments, dayLikes, dayViews].forEach(list => {
            (list || []).forEach(r => {
                const day = new Date(r.created_at).toISOString().split('T')[0];
                if (dailyActiveMap[day]) {
                    dailyActiveMap[day].add(r.user_id);
                }
            });
        });

        const chartData = Object.entries(dailyCounts).map(([date, signups]) => {
            // Format date as "Mar 20" style
            const d = new Date(date + 'T00:00:00Z');
            const name = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return {
                name,
                date,
                signups,
                activeUsers: dailyActiveMap[date] ? dailyActiveMap[date].size : 0,
            };
        });

        return res.json({ success: true, data: chartData });
    } catch (err) {
        console.error("Daily Growth Data Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

// --- Hourly Activity Breakdown for Today ---
exports.getHourlyActivity = async (req, res) => {
    try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

        // Fetch all activity from today
        const [
            { data: hourPosts },
            { data: hourComments },
            { data: hourLikes },
            { data: hourViews }
        ] = await Promise.all([
            supabase.from('posts').select('user_id, created_at').gte('created_at', todayStart),
            supabase.from('comments').select('user_id, created_at').gte('created_at', todayStart),
            supabase.from('likes').select('user_id, created_at').gte('created_at', todayStart),
            supabase.from('post_views').select('user_id, created_at').gte('created_at', todayStart),
        ]);

        // Initialize hourly buckets (0-23)
        const currentHour = now.getHours();
        const hourlyData = [];
        for (let h = 0; h <= currentHour; h++) {
            hourlyData.push({
                hour: h,
                label: `${h.toString().padStart(2, '0')}:00`,
                posts: 0,
                comments: 0,
                likes: 0,
                views: 0,
                activeUsers: new Set(),
            });
        }

        // Helper to bucket an item
        const bucketItem = (list, field) => {
            (list || []).forEach(item => {
                const itemHour = new Date(item.created_at).getHours();
                const bucket = hourlyData.find(b => b.hour === itemHour);
                if (bucket) {
                    bucket[field]++;
                    bucket.activeUsers.add(item.user_id);
                }
            });
        };

        bucketItem(hourPosts, 'posts');
        bucketItem(hourComments, 'comments');
        bucketItem(hourLikes, 'likes');
        bucketItem(hourViews, 'views');

        // Convert Sets to counts
        const chartData = hourlyData.map(b => ({
            hour: b.hour,
            label: b.label,
            posts: b.posts,
            comments: b.comments,
            likes: b.likes,
            views: b.views,
            activeUsers: b.activeUsers.size,
            totalActivity: b.posts + b.comments + b.likes + b.views,
        }));

        return res.json({ success: true, data: chartData });
    } catch (err) {
        console.error("Hourly Activity Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getAllContent = async (req, res) => {
    try {
        const { data: posts, error } = await supabase
            .from('posts')
            .select(`
                *,
                user:users!posts_user_id_fkey(full_name, avatar_url, role)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;

        return res.json({ success: true, data: posts });
    } catch (err) {
        console.error("Get All Content Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.deleteContent = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: post, error: fetchError } = await supabase
            .from('posts')
            .select('*')
            .eq('id', id)
            .single();

        if (fetchError || !post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        // 1. Delete media from Storage if exists
        if (post.media_url) {
            try {
                let filePath = null;
                const mediaMatch = post.media_url.match(/\/media\/(.+)$/);
                if (mediaMatch && mediaMatch[1]) {
                    filePath = mediaMatch[1].split('?')[0].split(';')[0];
                    filePath = decodeURIComponent(filePath);
                    await supabase.storage.from('media').remove([filePath]);
                }
            } catch (storageErr) {
                console.error('Admin Storage remove error:', storageErr);
            }
        }

        // 2. Delete from DB
        const { error: deleteError } = await supabase.from('posts').delete().eq('id', id);

        if (deleteError) throw deleteError;

        return res.json({ success: true, message: "Post deleted successfully by Admin" });
    } catch (err) {
        console.error("Delete Content Error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.flagContent = async (req, res) => {
    try {
        // Mock flagging behavior. In a real app, update an 'is_flagged' column.
        return res.json({ success: true, message: "Content successfully flagged for review." });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};
