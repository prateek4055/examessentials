import { supabase } from "@/integrations/supabase/client";

export async function signInWithGoogle() {
  const { origin, pathname, search } = window.location;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: origin + pathname + search },
  });
  if (error) throw error;
}
