// ================================
//  SISTEMA DE CARRITO SIMPLIFICADO
// ================================

// Carrito en memoria
let cart = [];

const cartSidebar = document.getElementById("cart-sidebar");
const cartContainer = document.getElementById("cart-container");
const cartTotal = document.getElementById("cart-total");

// ------------------------
// Abrir / cerrar carrito
// ------------------------
function openCart() {
    cartSidebar.classList.add("open");
}
function closeCart() {
    cartSidebar.classList.remove("open");
}

// ------------------------
// Agregar al carrito
// ------------------------
function addToCart(name, price) {
    cart.push({ name, price, quantity: 1 });
    updateCart();

    Swal.fire({
        title: "Producto añadido",
        text: `"${name}" fue agregado al carrito`,
        icon: "success",
        background: "#001f29",
        color: "#00eaff",
        confirmButtonColor: "#00bcd4"
    });

    openCart();
}

// ------------------------
// Actualizar panel carrito
// ------------------------
function updateCart() {
    cartContainer.innerHTML = "";
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;

        cartContainer.innerHTML += `
            <div class="cart-item">
                <p class="font-bold">${item.name}</p>
                <p>$${item.price} MXN</p>
            </div>
        `;
    });

    cartTotal.innerText = total;
}

// ------------------------
// Confirmación de compra
// ------------------------
function checkout() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked');

    if (!paymentMethod) {
        Swal.fire({
            title: "Selecciona un método",
            text: "Debes elegir efectivo o tarjeta.",
            icon: "warning",
            confirmButtonColor: "#00bcd4",
            background: "#001f29",
            color: "#00eaff"
        });
        return;
    }

    const total = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);

    Swal.fire({
        title: "¿Confirmar compra?",
        html: `
            <p>Total: <strong>$${total} MXN</strong></p>
            <p>Método: <strong>${paymentMethod.value}</strong></p>
        `,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Sí, pagar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#00bcd4",
        cancelButtonColor: "#ff3333",
        background: "#001f29",
        color: "#00eaff"
    }).then((result) => {
        if (result.isConfirmed) {
            generarTicket(total, paymentMethod.value);
        }
    });
}

// ------------------------
// Mostrar ticket y generar PDF
// ------------------------
function generarTicket(total, metodo) {
    const ticketData = {
        items: cart,
        total,
        metodo
    };

    const ticketHTML = `
        <div>
            <h2 class="text-xl font-bold">ChaMisTenis</h2>
            <p>---------------------------</p>
            ${cart.map(i => `<p>${i.name} — $${i.price} (${i.quantity}x)</p>`).join("")}
            <p>---------------------------</p>
            <p><strong>Total: $${total} MXN</strong></p>
            <p>Método: ${metodo}</p>
            <p>Gracias por tu compra ✨</p>
        </div>
    `;

    Swal.fire({
        title: "Ticket de compra",
        html: ticketHTML,
        background: "#001f29",
        color: "#00eaff",
        confirmButtonColor: "#00bcd4",
        confirmButtonText: "Descargar PDF"
    }).then(() => {
        generarPDFTicket(ticketData);
    });

    cart = [];
    updateCart();
}
function generarPDFTicket(ticketData) {
    const jsPDF = window.jspdf ? window.jspdf.jsPDF : window.jsPDF;

    if (!jsPDF) {
        Swal.fire({
            title: "Error",
            text: "jsPDF no está cargado. Verifica el CDN.",
            icon: "error",
            background: "#001f29",
            color: "#00eaff"
        });
        return;
    }

    // Usaremos el tamaño de página por defecto (A4) que usa tu código original,
    // pero con un diseño estrecho y centrado para simular un ticket.
    const pdf = new jsPDF(); 
    
    // Ancho de la página A4: 210mm.
    const PAGE_CENTER = 105; // Centro de la página en mm (aprox)
    const TICKET_WIDTH = 80; // Ancho del contenido del ticket
    const X_START = PAGE_CENTER - (TICKET_WIDTH / 2); // Punto de inicio para centrar el contenido (aprox 65mm)
    const X_END = PAGE_CENTER + (TICKET_WIDTH / 2); // Punto final del contenido (aprox 145mm)

    let y = 20; // Posición Y inicial

    // --- Función para dibujar líneas divisorias ---
    const drawLine = (style = 'solid') => {
        pdf.setLineWidth(style === 'solid' ? 0.5 : 0.2);
        if (style === 'dashed') {
            pdf.setLineDash([3, 1]); // Patrón de guiones
        } else {
            pdf.setLineDash([]);
        }
        pdf.line(X_START, y, X_END, y);
        y += 3; // Espacio después de la línea
    };
    
    // --- 1. ENCABEZADO (Centrado y Negrita) ---
    pdf.setFontSize(24);
    pdf.setFont("helvetica", "bold");
    pdf.text("ChaMisTenis", PAGE_CENTER, y, { align: "center" });
    y += 10;
    
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "normal");
    pdf.text("Ticket de Compra", PAGE_CENTER, y, { align: "center" });
    y += 8;

    drawLine('solid');
    y += 5;

    // --- 2. DETALLE DE PRODUCTOS (Respetando tu lógica de bucle) ---
    pdf.setFontSize(16);
    pdf.setFont("helvetica", "bold");
    pdf.text("RESUMEN DE COMPRA:", X_START, y);
    y += 10; // Espacio para el inicio de la lista

    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    
    // Encabezados de la tabla (ajustados para el bucle)
    pdf.setFont("helvetica", "bold");
    pdf.text("Cant.", X_START, y);
    pdf.text("Descripción", X_START + 15, y);
    pdf.text("Importe", X_END, y, { align: "right" });
    y += 3;
    drawLine('dashed');
    y += 4;
    pdf.setFont("helvetica", "normal");

    ticketData.items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const itemName = item.name.length > 35 ? item.name.substring(0, 32) + "..." : item.name;

        // Cantidad y Nombre (Tu estructura original usando bullet point, pero ajustada)
        pdf.text(`${item.quantity}x`, X_START, y);
        pdf.text(itemName, X_START + 15, y);
        
        // Importe total del artículo
        pdf.text(`$${itemTotal.toFixed(2)}`, X_END, y, { align: "right" });
        y += 7; // Menor espacio entre artículos
    });

    y += 5;
    drawLine('solid');
    y += 5;
    
    // --- 3. TOTAL (Resaltado) ---
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text("TOTAL:", X_START, y);
    pdf.text(`$${ticketData.total.toFixed(2)}`, X_END, y, { align: "right" });

    y += 10;
    drawLine('solid');
    y += 5;

    // --- 4. MÉTODO DE PAGO ---
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "normal");
    // Centrar la información de pago en el área del ticket
    pdf.text("Método de pago:", X_START, y);
    pdf.text(ticketData.metodo, X_END, y, { align: "right" });

    y += 10;
    drawLine('dashed');

    // --- 5. PIE DE PÁGINA (Centrado y Agradecimiento) ---
    y += 10;
    pdf.setFontSize(16);
    pdf.setFont("helvetica", "bold");
    pdf.text("¡Gracias por tu compra!", PAGE_CENTER, y, { align: "center" });

    y += 8;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.text("www.chamistenis.com", PAGE_CENTER, y, { align: "center" });

    // Línea final para simular el corte
    y += 8;
    drawLine('dashed');
    
    pdf.save("ticket_ChaMisTenis.pdf");
}

/*
// Ejemplo de uso para probarlo:
const ejemploData = {
    items: [
        { name: "Tenis Clásicos Air Max 90 (Talla 7)", price: 1500.00, quantity: 1 },
        { name: "Calcetines Deportivos Pro-Tech", price: 150.50, quantity: 3 },
        { name: "Spray Protector de Calzado Repelente", price: 300.00, quantity: 1 }
    ],
    total: 2251.50, // 1500 + 451.50 + 300 = 2251.50
    metodo: "Tarjeta de Crédito VISA"
};

// generarPDFTicket(ejemploData); 
*/