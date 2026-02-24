const supabase = require('../config/supabase');
// const bcrypt = require('bcrypt'); // If we handle password hashing manually
// const jwt = require('jsonwebtoken'); // If we handle JWT manually

// Since we are using a custom 'users' table but want to keep it simple, 
// we'll implement a basic registration/login that just checks against our table.
// In a real production app with Supabase, you'd likely use supabase.auth.signUp() 
// but here we are simulating the backend logic as requested.

exports.register = async (req, res) => {
    try {
        const { email, password, name, role, verification_token, countryCode, phone, location, headline, bio, experience } = req.body;

        // Parse name
        let first_name = null;
        let last_name = null;
        if (name) {
            const nameParts = name.trim().split(' ');
            first_name = nameParts[0];
            last_name = nameParts.slice(1).join(' ') || null;
        }

        // Parse location
        let city = null;
        let country = null;
        if (location) {
            const locationParts = location.split(',').map(part => part.trim());
            city = locationParts[0] || null;
            country = locationParts[1] || null;
        }

        // Generate username
        const usernameBase = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
        const username = `${usernameBase}${Math.floor(Math.random() * 1000)}`;

        // Check if user exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (existingUser) {
            // If user exists but is NOT verified, we can allow re-registration (update token)
            if (!existingUser.is_verified) {
                const { data: updatedUser, error: updateError } = await supabase
                    .from('users')
                    .update({
                        password_hash: password, // Update password in case changed
                        full_name: name,
                        first_name: first_name,
                        last_name: last_name,
                        username: username,
                        country_code: countryCode || '+1',
                        phone_number: phone,
                        city: city,
                        country: country,
                        verification_token: verification_token,
                        headline: headline,
                        bio: bio,
                        location: location,
                        experience: experience
                    })
                    .eq('email', email)
                    .select()
                    .single();

                if (updateError) throw updateError;
                return res.status(200).json({ message: 'User updated, please verify', user: updatedUser });
            }
            return res.status(400).json({ message: 'User already exists' });
        }

        // Mock hash for now (Replace with bcrypt in production)
        const hashedPassword = password;

        const { data: newUser, error } = await supabase
            .from('users')
            .insert([
                {
                    email,
                    password_hash: hashedPassword,
                    full_name: name,
                    first_name: first_name,
                    last_name: last_name,
                    username: username,
                    country_code: countryCode || '+1',
                    phone_number: phone,
                    city: city,
                    country: country,
                    role: role || 'user',
                    verification_token: verification_token,
                    is_verified: false,
                    // Extended Profile Fields
                    headline: headline,
                    bio: bio,
                    location: location,
                    experience: experience || [] // JSONB array
                }
            ])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message: 'User registered successfully. Please verify email.', user: newUser });
    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({ message: 'Server error', error: err.message || err });
    }
};

exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) return res.status(400).json({ message: 'Token is required' });

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('verification_token', token)
            .single();

        if (error || !user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        // Update user as verified and clear token
        const { data: updatedUser, error: updateError } = await supabase
            .from('users')
            .update({ is_verified: true, verification_token: null })
            .eq('id', user.id)
            .select() // return the updated user
            .single();

        if (updateError) throw updateError;

        // Remove password hash before sending back
        const { password_hash, ...userInfo } = updatedUser;

        res.json({ message: 'Email verified successfully', user: userInfo });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (error || !user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check verification status
        if (!user.is_verified) {
            return res.status(403).json({ message: 'Please verify your email before logging in.' });
        }

        // Compare password (mock comparison)
        if (password !== user.password_hash) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Return user info (excluding password)
        const { password_hash, ...userInfo } = user;
        res.json({ message: 'Login successful', user: userInfo });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { userId, currentPassword, newPassword } = req.body;

        if (!userId || !currentPassword || !newPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate new password strength
        if (newPassword.length < 8) {
            return res.status(400).json({ message: 'New password must be at least 8 characters' });
        }
        if (!/[A-Z]/.test(newPassword)) {
            return res.status(400).json({ message: 'New password must contain an uppercase letter' });
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
            return res.status(400).json({ message: 'New password must contain a special character' });
        }
        if (!/[0-9]/.test(newPassword)) {
            return res.status(400).json({ message: 'New password must contain a number' });
        }

        // Get user to verify current password
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (error || !user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        if (currentPassword !== user.password_hash) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        // Check new password is different from current
        if (newPassword === currentPassword) {
            return res.status(400).json({ message: 'New password must be different from current password' });
        }

        // Update password
        const { error: updateError } = await supabase
            .from('users')
            .update({ password_hash: newPassword })
            .eq('id', userId);

        if (updateError) throw updateError;

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error("Change Password Error:", err);
        res.status(500).json({ message: 'Server error' });
    }
};
