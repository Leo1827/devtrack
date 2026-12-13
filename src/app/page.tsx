import AuthGate from '@/components/auth/AuthGate';
import DevTrackApp from '@/components/DevTrackApp';

export default function HomePage() {
  return (
    <AuthGate>
      <DevTrackApp />
    </AuthGate>
  );
}
