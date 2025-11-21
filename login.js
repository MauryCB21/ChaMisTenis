// ========================
// CONFIG SUPABASE
// ========================

const SUPABASE_URL = "https://anrwrarlcjqrnyjtzlul.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFucndyYXJsY2pxcm55anR6bHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MzQyODUsImV4cCI6MjA3OTMxMDI4NX0.dOTjWzoqYbP_V_qLAV2RxudCcfehfWVnohnzj9vCdMI";

// ⛔ IMPORTANTE: primero va URL y luego la KEY
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ========================
// TEST DE CONEXIÓN
// ========================

async function testConexion() {
    console.log("Probando conexión a Supabase...");

    let { data, error } = await supabaseClient.from("usuarios").select("*").limit(1);

    if (error) {
        console.error("❌ ERROR DE CONEXIÓN:", error);
        alert("No se pudo conectar a Supabase. Revisa tus llaves o la tabla.");
    } else {
        console.log("✅ Conectado correctamente a Supabase");
    }
}
testConexion();

// ========================
// CAMBIO DE FORMULARIOS
// ========================

function showRegister() {
    document.getElementById("login-form").classList.add("hidden");
    document.getElementById("register-form").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("register-form").classList.add("hidden");
    document.getElementById("login-form").classList.remove("hidden");
}

// ========================
// REGISTRO
// ========================

document.getElementById("register-form").addEventListener("submit", async function (e) {
    e.preventDefault();

    const nombre = document.getElementById("reg-username").value.trim();
    const correo = document.getElementById("reg-email").value.trim();
    const pass = document.getElementById("reg-password").value;
    const pass2 = document.getElementById("reg-password2").value;

    if (!nombre || !correo || !pass || !pass2)
        return Swal.fire("Error", "Llena todos los campos", "error");

    if (pass !== pass2)
        return Swal.fire("Error", "Las contraseñas no coinciden", "error");

    const { data: existente } = await supabaseClient
        .from("usuarios")
        .select("*")
        .eq("correo", correo)
        .single();

    if (existente)
        return Swal.fire("Correo existente", "Intenta iniciar sesión", "warning");

    const { error } = await supabaseClient
        .from("usuarios")
        .insert([{ nombre, correo, password: pass }]);

    if (error)
        return Swal.fire("Error", "No se pudo registrar", "error");

    Swal.fire("Éxito", "Registrado correctamente", "success");

    showLogin();
});

// ========================
// LOGIN
// ========================

document.getElementById("login-form").addEventListener("submit", async function (e) {
    e.preventDefault();

    const nombre = document.getElementById("login-username").value.trim();
    const pass = document.getElementById("login-password").value;

    if (!nombre || !pass)
        return Swal.fire("Error", "Llena todos los campos", "error");

    const { data: user, error } = await supabaseClient
        .from("usuarios")
        .select("*")
        .eq("nombre", nombre)
        .eq("password", pass)
        .single();

    if (error || !user)
        return Swal.fire("Acceso denegado", "Usuario o contraseña incorrectos", "error");

    Swal.fire({
        title: "Bienvenido " + user.nombre,
        icon: "success",
        confirmButtonColor: "#00eaff"
    }).then(() => {
        window.location.href = "index.html";
    });
});
