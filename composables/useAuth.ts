import { createAuthClient } from 'better-auth/vue';

export const authClient = createAuthClient();

export const useAuth = () => {
  const user = ref(null);
  const session = ref(null);
  const loading = ref(true);

  const fetchSession = async () => {
    loading.value = true;
    try {
      const { data } = await authClient.getSession();
      user.value = data?.user || null;
      session.value = data?.session || null;
    } catch (error) {
      user.value = null;
      session.value = null;
    } finally {
      loading.value = false;
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await authClient.signIn.email({
      email,
      password,
    });
    if (!error) {
      await fetchSession();
    }
    return { data, error };
  };

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await authClient.signUp.email({
      email,
      password,
      name,
    });
    return { data, error };
  };

  const signOut = async () => {
    await authClient.signOut();
    user.value = null;
    session.value = null;
  };

  const signInWithGitHub = async () => {
    await authClient.signIn.social({ provider: 'github' });
  };

  const forgotPassword = async (email: string) => {
    const { data, error } = await authClient.forgetPassword({
      email,
      redirectTo: '/reset-password',
    });
    return { data, error };
  };

  const resetPassword = async (password: string, token: string) => {
    const { data, error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    return { data, error };
  };

  onMounted(() => {
    fetchSession();
  });

  return {
    user: readonly(user),
    session: readonly(session),
    loading: readonly(loading),
    authClient,
    signIn,
    signUp,
    signOut,
    signInWithGitHub,
    forgotPassword,
    resetPassword,
    fetchSession,
  };
};
