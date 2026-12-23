export const portal = {
  kind: 'admin', email: 'admin@guardiansense.example',
  public: ['/login'],
  private: ['/dashboard', '/dashboard/access', '/dashboard/reports', '/dashboard/activity', '/dashboard/hospital', '/dashboard/police', '/dashboard/settings'],
  filtered: '/dashboard/access',
};
