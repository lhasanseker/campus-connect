import { ProfileForm } from '../components/ProfileForm';
import { Loading } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';

export default function Onboarding() {
  const { profile, setProfile } = useAuth();
  if (!profile) return <Loading />;
  return <ProfileForm initial={profile} compact submitLabel="Kaydet ve başla"
    onSubmit={async p => setProfile(await api.updateMe(p))} />;
}
