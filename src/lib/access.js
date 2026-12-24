// Set VITE_REQUIRE_AUTH=true and rebuild to restore account-only access.
export const guestMode = import.meta.env.VITE_REQUIRE_AUTH !== 'true'
