/**
 * Migration Script: Hash Existing Plaintext Passwords
 * 
 * This script reads all users from the database, checks if their passwords
 * are already hashed (bcrypt hashes start with '$2b$'), and if not, hashes
 * them with bcrypt and updates the database.
 * 
 * Run this ONCE after deploying the bcrypt changes:
 *   node migrations/hash_existing_passwords.cjs
 */

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 12;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function hashExistingPasswords() {
    console.log('🔐 Starting password migration...\n');

    // Fetch all users with their password hashes
    const { data: users, error } = await supabase
        .from('users')
        .select('id, email, password_hash');

    if (error) {
        console.error('Failed to fetch users:', error.message);
        process.exit(1);
    }

    console.log(`Found ${users.length} users total.\n`);

    let alreadyHashed = 0;
    let migrated = 0;
    let skipped = 0;
    let failed = 0;

    for (const user of users) {
        // Skip users without a password (e.g., OAuth users)
        if (!user.password_hash) {
            skipped++;
            console.log(`⏭️  ${user.email} — no password set, skipping`);
            continue;
        }

        // Check if already a bcrypt hash (starts with $2b$ or $2a$)
        if (user.password_hash.startsWith('$2b$') || user.password_hash.startsWith('$2a$')) {
            alreadyHashed++;
            console.log(`✅ ${user.email} — already hashed, skipping`);
            continue;
        }

        // Hash the plaintext password
        try {
            const hashedPassword = await bcrypt.hash(user.password_hash, SALT_ROUNDS);

            const { error: updateError } = await supabase
                .from('users')
                .update({ password_hash: hashedPassword })
                .eq('id', user.id);

            if (updateError) {
                failed++;
                console.error(`❌ ${user.email} — update failed:`, updateError.message);
            } else {
                migrated++;
                console.log(`🔒 ${user.email} — password hashed successfully`);
            }
        } catch (err) {
            failed++;
            console.error(`❌ ${user.email} — hash failed:`, err.message);
        }
    }

    console.log('\n─────────────────────────────────');
    console.log('📊 Migration Summary:');
    console.log(`   Total users:     ${users.length}`);
    console.log(`   Already hashed:  ${alreadyHashed}`);
    console.log(`   Migrated:        ${migrated}`);
    console.log(`   Skipped:         ${skipped}`);
    console.log(`   Failed:          ${failed}`);
    console.log('─────────────────────────────────\n');

    if (failed > 0) {
        console.error('⚠️  Some passwords failed to migrate. Please check the errors above.');
        process.exit(1);
    } else {
        console.log('✅ Password migration completed successfully!');
    }
}

hashExistingPasswords().catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
});
