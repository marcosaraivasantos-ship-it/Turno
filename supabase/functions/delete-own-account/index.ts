import { createClient } from "npm:@supabase/supabase-js@2.121.0";
const url = Deno.env.get("SUPABASE_URL")!;
const options = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
Deno.serve(async (req) => {
  const deny = () => new Response(null, { status: 403 });
  if (req.method !== "POST") return deny();
  try {
    const header = req.headers.get("authorization");
    if (!header?.startsWith("Bearer ")) return deny();
    const auth = createClient(
      url,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      options,
    ).auth;
    const {
      data: { user },
      error,
    } = await auth.getUser(header.slice(7));
    if (error || !user?.email || !user.email_confirmed_at || user.is_anonymous)
      return deny();
    const { password, confirm } = await req.json();
    if (confirm !== "ELIMINAR" || typeof password !== "string" || !password)
      return deny();
    const check = await auth.signInWithPassword({
      email: user.email,
      password,
    });
    if (check.error || check.data.user?.id !== user.id) return deny();
    const assurance = await auth.mfa.getAuthenticatorAssuranceLevel();
    if (assurance.error || assurance.data.nextLevel === "aal2") {
      await auth.signOut({ scope: "local" });
      return deny();
    }
    await auth.signOut({ scope: "local" });
    const admin = createClient(
      url,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      options,
    );
    const result = await admin.auth.admin.deleteUser(user.id);
    return result.error ? deny() : Response.json({ deleted: true });
  } catch {
    return deny();
  }
});
