import { router } from 'expo-router';
import { ProfileForm } from '../../components/ProfileForm';
import { Loading } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';

export default function EditProfile() {
  const { profile, setProfile } = useAuth();
  if (!profile) return <Loading />;
  return <ProfileForm initial={profile} submitLabel="Kaydet"
    onSubmit={async p => { setProfile(await api.updateMe(p)); router.canGoBack() ? router.back() : router.replace('/profile'); }} />;
}
