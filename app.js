// app.js

const app = (function() {

    const state = {
        isLoggedIn: false,
        isAdmin: false,
        userEmail: null,
        currentPage: 'home',
        products: [],
        selectedProduct: null,
        userId: null
    };

    // ========================= SUPABASE =========================
    
    const SUPABASE_URL = "https://anrwrarlcjqrnyjtzlul.supabase.co";
    const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFucndyYXJsY2pxcm55anR6bHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MzQyODUsImV4cCI6MjA3OTMxMDI4NX0.dOTjWzoqYbP_V_qLAV2RxudCcfehfWVnohnzj9vCdMI";
    
    const supabaseClient = supabase.createClient(SUPABASE_KEY,SUPABASE_URL);
    // ============================================================

    const db = null;
    const auth = null;

    const __app_id = 'sneakerhaven-app-id';
    const __firebase_config = '{}';
    const __initial_auth_token = undefined;

    async function loadProductsFromSupabase() {
        if (!supabaseClient) return;

        const { data, error } = await supabaseClient
            .from("productos")
            .select("*")
            .order("id", { ascending: true });

        if (error) return;

        state.products = data.map(p => ({
            id: p.id,
            name: p.nombre,
            price: p.precio,
            description: p.descripcion,
            category: p.categoria,
            inStock: p.stock,
            imageUrl: p.imagen_url
        }));

        renderProducts();
    }

    async function loginSupabase(email, password) {
        if (!supabaseClient) return null;

        const { data, error } = await supabaseClient
            .from("usuarios")
            .select("*")
            .eq("correo", email)
            .eq("password", password)
            .single();

        if (error) return null;
        return data;
    }

    function setupInitialData() {
        state.products = [
            { id: 1, name: 'Air Max V2 "Volt"', price: 150.99, description: 'Volt edition', category: 'Running', inStock: 10, imageUrl: 'https://placehold.co/400x300/1e40af/ffffff?text=Air+Max+V2' },
            { id: 2, name: 'Retro Blazer Clásico', price: 95.00, description: 'Classic', category: 'Casual', inStock: 5, imageUrl: 'https://placehold.co/400x300/111827/ffffff?text=Blazer+Clásico' },
            { id: 3, name: 'Ultra Boost PRO', price: 189.99, description: 'Boost', category: 'Performance', inStock: 22, imageUrl: 'https://placehold.co/400x300/dc2626/ffffff?text=Ultra+Boost+PRO' },
            { id: 4, name: 'Urban Runner X', price: 120.00, description: 'Urban model', category: 'Lifestyle', inStock: 0, imageUrl: 'https://placehold.co/400x300/059669/ffffff?text=Urban+Runner+X' }
        ];
    }

    const views = {
        'login': document.getElementById('login-view'),
        'home': document.getElementById('home-view'),
        'product-detail': document.getElementById('product-detail-view'),
        'admin-panel': document.getElementById('admin-panel-view'),
    };

    function showAlert(message) {
        console.log(`ALERTA: ${message}`);
    }

    function renderView(viewName) {
        if (viewName === 'admin-panel' && !state.isAdmin) {
            viewName = 'home';
        }

        state.currentPage = viewName;

        Object.values(views).forEach(view => view.classList.add('hidden'));

        const targetView = views[viewName];
        if (targetView) targetView.classList.remove('hidden');

        if (viewName === 'home') {
            renderProducts();
        } else if (viewName === 'admin-panel') {
            renderAdminProductsList();
        }

        updateHeader();
    }

    function updateHeader() {
        const authButton = document.getElementById('auth-button');
        const userDisplay = document.getElementById('user-display');
        const adminButton = document.getElementById('admin-panel-button');

        if (state.isLoggedIn) {
            authButton.textContent = 'Cerrar Sesión';
            userDisplay.textContent = `Hola, ${state.userEmail.split('@')[0]}!`;
            userDisplay.classList.remove('hidden');
            if (state.isAdmin) adminButton.classList.remove('hidden');
            else adminButton.classList.add('hidden');
        } else {
            authButton.textContent = 'Iniciar Sesión';
            userDisplay.classList.add('hidden');
            adminButton.classList.add('hidden');
        }
    }

    function handleAuthClick() {
        if (state.isLoggedIn) {
            simulateLogout();
        } else {
            renderView('login');
        }
    }

    async function handleLogin() {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const errorElement = document.getElementById('login-error');

        errorElement.classList.add('hidden');

        if (supabaseClient) {
            const user = await loginSupabase(email, password);

            if (user) {
                state.isLoggedIn = true;
                state.userEmail = email;
                state.userId = user.id;
                state.isAdmin = user.rol === "admin";
                renderView('home');
                return;
            }
        }

        if (password === '123456' && (email === 'user@test.com' || email === 'admin@test.com')) {
            state.isLoggedIn = true;
            state.userEmail = email;
            state.isAdmin = email === 'admin@test.com';
            renderView('home');
        } else {
            errorElement.textContent = "Credenciales inválidas.";
            errorElement.classList.remove('hidden');
        }
    }

    function simulateLogout() {
        state.isLoggedIn = false;
        state.isAdmin = false;
        state.userEmail = null;
        state.userId = null;
        renderView('home');
    }

    function renderProducts() {
        const container = document.getElementById('products-container');
        container.innerHTML = '';

        state.products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card bg-white rounded-xl shadow-lg cursor-pointer';
            card.onclick = () => viewProduct(product.id);

            card.innerHTML = `
                <div class="h-48">
                    <img src="${product.imageUrl}" class="w-full h-full object-cover">
                </div>
                <div class="p-4">
                    <h3 class="font-bold">${product.name}</h3>
                    <p>$${product.price.toFixed(2)}</p>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function viewProduct(id) {
        const product = state.products.find(p => p.id === id);
        state.selectedProduct = product;
        renderProductDetail(product);
        renderView('product-detail');
    }

    function renderProductDetail(product) {
        const d = document.getElementById('product-detail-content');
        d.innerHTML = `
            <img src="${product.imageUrl}" class="w-full rounded">
            <h2>${product.name}</h2>
            <p>$${product.price}</p>
        `;
    }

    function renderAdminProductsList() {
        const list = document.getElementById('admin-products-list');
        list.innerHTML = '';

        state.products.forEach(p => {
            const el = document.createElement('div');
            el.className = "bg-white p-4 rounded shadow";
            el.innerHTML = `
                <strong>${p.name}</strong> — $${p.price}
            `;
            list.appendChild(el);
        });
    }

    async function init() {

        // ========================= SUPABASE =========================
        try {
            if (typeof SUPABASE_URL !== "undefined") {
                supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
                await loadProductsFromSupabase();
            }
        } catch {
            setupInitialData();
        }
        // =============================================================

        updateHeader();
        renderView('home');
    }

    return {
        state,
        renderView,
        handleAuthClick,
        handleLogin,
        viewProduct,
        showAlert,
        init
    };

})();

window.onload = app.init;
