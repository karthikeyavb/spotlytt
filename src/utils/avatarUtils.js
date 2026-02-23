export const getInitials = (user) => {
    if (!user) return 'U';

    // First name and last name combo
    if (user.first_name) {
        return `${user.first_name[0]?.toUpperCase() || ''}${user.last_name?.[0]?.toUpperCase() || ''}`;
    }

    // Full name splitting
    if (user.full_name) {
        const parts = user.full_name.split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0]?.[0]?.toUpperCase() || ''}${parts[1]?.[0]?.toUpperCase() || ''}`;
        }
        return parts[0]?.[0]?.toUpperCase() || 'U';
    }

    // Fallback 'name'
    if (user.name) {
        const parts = user.name.split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0]?.[0]?.toUpperCase() || ''}${parts[1]?.[0]?.toUpperCase() || ''}`;
        }
        return parts[0]?.[0]?.toUpperCase() || 'U';
    }

    // Email fallback
    if (user.email) {
        return user.email[0]?.toUpperCase() || 'U';
    }

    return 'U';
};
