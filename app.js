
const SUPABASE_URL = "https://jusolineotuairofnbpz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_zO5XWe_irW24d77Gsc8sSQ_skXPVfOZ";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");
    const button = document.getElementById("loginButton");

    button.disabled = true;
    message.textContent = "Sedang masuk...";

    try {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      const { data: profile, error: profileError } =
        await supabaseClient
          .from("profiles")
          .select("full_name, role, school_unit_id, is_active")
          .eq("id", data.user.id)
          .single();

      if (profileError) throw profileError;

      if (!profile || !profile.is_active) {
        await supabaseClient.auth.signOut();
        throw new Error("Akun tidak aktif atau profil tidak ditemukan.");
      }

      const allowedRoles = [
        "super_admin",
        "staff_tu",
        "kepala_sd",
        "kepala_smp"
      ];

      if (!allowedRoles.includes(profile.role)) {
        await supabaseClient.auth.signOut();
        throw new Error("Role akun tidak diizinkan.");
      }

      window.location.href = "dashboard.html";

    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
    }
  });
}
