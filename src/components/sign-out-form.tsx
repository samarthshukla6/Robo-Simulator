'use client';

export const SignOutForm = () => {
  const handleSignOut = () => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '/';
    window.location.href = `/api/auth/logout?returnTo=${encodeURIComponent(origin)}`;
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="sign-out-button"
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '4px 8px',
        color: '#f87171',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        fontSize: '14px',
      }}
    >
      Sign out
    </button>
  );
};

