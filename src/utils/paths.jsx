export const getHomePath = (currentUser) => {
    if (!currentUser) return '/';
    switch (currentUser.role) {
        case 'admin': return '/admin';
        case 'owner': return '/owner/store';
        case 'customer': return '/account';
        default: return '/';
    }
};