import { AuthProvider, useAuth } from '@/lib/AuthContext';
import AppShell from '@/AppShell';

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
