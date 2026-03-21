// Este archivo maneja todas las operaciones del carrito de compras.
// Administra crear carritos, agregar productos, actualizar cantidades y eliminar items.
// Tambien maneja el control de stock para evitar vender mas de lo disponible.

// ID por defecto del carrito usado cuando no se selecciona uno especifico
const CART_ID = 1;

// ID del elemento HTML que contiene la tabla de visualizacion del carrito
const CART_CONTAINER_ID = "container-carts";

// ID del formulario HTML usado para crear un nuevo carrito
const CART_FORM_ID = "formCreateCart";

// Esta funcion verifica si el formulario para crear un carrito tiene datos validos.
// Asegura que el ID de usuario este proporcionado y exista en la base de datos.
async function validateCreateCartForm() {
    // Obtener el ID de usuario del campo del formulario y quitar espacios extra
    const userId = document.getElementById("cart-userId").value.trim();

    // Verificar si el ID de usuario esta vacio
    if (!userId) {
        alert("Please enter a User ID");
        return false;
    }

    // Verificar si el ID de usuario es un numero positivo
    if (parseInt(userId) <= 0) {
        alert("User ID must be greater than 0");
        return false;
    }

    // Intentar obtener el usuario de la API para verificar si existe
    try {
        await queue(`${baseURL}users/${userId}`, get);
    } catch (error) {
        alert("User ID does not exist. Please enter a valid User ID.");
        return false;
    }

    // Si todas las verificaciones pasan, devolver verdadero
    return true;
}

// Esta funcion crea un nuevo ID unico para un carrito.
// Busca todos los carritos existentes y encuentra el ID mas alto, luego suma 1.
async function generateCartID() {
    try {
        // Obtener todos los carritos de la API
        const carts = await queue(`${baseURL}carts`, get);

        // Encontrar el numero de ID mas alto entre todos los carritos
        const maxId = carts.reduce((max, cart) => {
            const id = parseInt(cart.id) || 0;
            return id > max ? id : max;
        }, 0);

        // Devolver el siguiente ID disponible
        return maxId + 1;
    } catch (error) {
        console.error("Error generating cart ID:", error);
        // Si hay un error, empezar con ID 1
        return 1;
    }
}

// Esta funcion crea un nuevo carrito de compras para un usuario.
// Valida el formulario, genera un ID, guarda el carrito y actualiza la interfaz.
async function createCart() {
    try {
        // Primero, verificar si los datos del formulario son validos
        if (!(await validateCreateCartForm())) return;

        // Obtener el ID de usuario del formulario
        const userId = document.getElementById("cart-userId").value.trim();
        // Generar un nuevo ID para el carrito
        const newId = await generateCartID();

        // Crear el objeto del carrito con lista de productos vacia
        const newCart = {
            id: newId.toString(),
            userId: parseInt(userId),
            products: []
        };

        // Guardar el nuevo carrito en la API
        await queue(`${baseURL}carts`, post, newCart);

        // Limpiar el formulario y establecer el nuevo ID de carrito en los campos
        document.getElementById(CART_FORM_ID).reset();
        document.getElementById("cart-cartId").value = newId;
        document.getElementById("idFilterCart").value = newId;

        // Mostrar el nuevo carrito en la interfaz
        displayCart(newCart);
        await loadCart();
        scrollIntoViewIfActive("read-carts");
        alert("Cart created successfully! Cart ID: " + newId);
    } catch (error) {
        console.error("Error creating cart:", error);
        alert("Error creating cart");
    }
}

// Esta funcion verifica si el formulario para agregar un producto al carrito tiene datos validos.
// Asegura que el ID de producto y cantidad esten proporcionados y el producto exista.
async function validateAddToCartForm() {
    // Obtener ID de producto y cantidad de los campos del formulario
    const productId = document.getElementById("cart-productId").value.trim();
    const quantity = document.getElementById("cart-quantity").value.trim();

    // Verificar si ambos campos estan llenos
    if (!productId || !quantity) {
        alert("Please fill all fields");
        return false;
    }

    // Verificar si la cantidad es un numero positivo
    if (parseInt(quantity) <= 0) {
        alert("Quantity must be greater than 0");
        return false;
    }

    // Intentar obtener el producto de la API para verificar si existe
    try {
        await queue(`${productsURL}/${productId}`, get);
    } catch (error) {
        alert("Product ID does not exist. Please enter a valid Product ID.");
        return false;
    }

    // Si todas las verificaciones pasan, devolver verdadero
    return true;
}

// Esta funcion obtiene los datos del formulario para agregar al carrito.
// Devuelve un objeto con ID de producto, cantidad e ID de carrito.
function getCartFormData() {
    return {
        productId: parseInt(document.getElementById("cart-productId").value),
        quantity: parseInt(document.getElementById("cart-quantity").value),
        cartId: parseInt(document.getElementById("cart-cartId").value) || CART_ID
    };
}

// Esta funcion limpia el formulario para agregar al carrito pero mantiene el ID del carrito.
function clearCartForm() {
    // Guardar el ID del carrito actual antes de limpiar
    const cartIdInput = document.getElementById("cart-cartId");
    const keepCartId = cartIdInput.value;
    // Limpiar el formulario
    document.getElementById("formAddToCart").reset();
    // Establecer la cantidad de vuelta a 1 y restaurar el ID del carrito
    document.getElementById("cart-quantity").value = "1";
    cartIdInput.value = keepCartId;
}

// Esta funcion carga y muestra el carrito actual desde la API.
async function loadCart() {
    try {
        // Obtener el ID del carrito del formulario, o usar el por defecto
        const cartId = document.getElementById("cart-cartId").value || CART_ID;
        // Obtener los datos del carrito de la API
        const cart = await queue(`${baseURL}carts/${cartId}`, get);
        // Mostrar el carrito en la interfaz
        displayCart(cart);
    } catch (error) {
        console.error("Error loading cart:", error);
        alert("Error loading cart");
    }
}

// Esta funcion busca y muestra un carrito por su ID.
// Actualiza los campos del formulario con el ID del carrito encontrado.
async function getFindByIdCart() {
    try {
        // Obtener el ID del carrito a buscar
        const id = document.getElementById("idFilterCart").value.trim();

        // Verificar si se proporciono un ID
        if (!id) {
            alert("Please enter a cart ID");
            return;
        }

        // Obtener el carrito de la API
        const cart = await queue(`${baseURL}carts/${id}`, get);
        // Mostrar el carrito
        displayCart(cart);
        // Actualizar el campo de ID de carrito para operaciones futuras
        document.getElementById("cart-cartId").value = id;
    } catch (error) {
        console.error("Error finding cart:", error);
        alert("Cart not found");
    }
}

// Esta funcion muestra un carrito en la tabla HTML.
// Muestra todos los productos, cantidades, precios y totales.
function displayCart(cart) {
    // Obtener el elemento contenedor de la tabla
    const container = document.getElementById(CART_CONTAINER_ID);
    container.innerHTML = "";

    // Si el carrito no tiene productos, mostrar mensaje de vacio
    if (!cart.products || cart.products.length === 0) {
        container.innerHTML = "<tr><td colspan='6'>Cart is empty</td></tr>";
        document.getElementById("totalItems").textContent = "0";
        document.getElementById("grandTotal").textContent = "0.00";
        return;
    }

    // Inicializar totales
    let totalItems = 0;
    let grandTotal = 0;

    // Recorrer cada producto en el carrito
    cart.products.forEach(product => {
        // Crear una fila de tabla para este producto
        const row = document.createElement("tr");

        // Calcular precios
        const unitPrice = parseFloat(product.price) || 0;
        const productTotal = unitPrice * product.quantity;
        // Sumar a los totales generales
        totalItems += product.quantity;
        grandTotal += productTotal;

        // Crear el HTML para esta fila
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.title}</td>
            <td>$${unitPrice.toFixed(2)}</td>
            <td>
                <input type="number" value="${product.quantity}" min="1"
                    onchange="updateProductQuantity(${cart.id}, ${product.id}, this.value)"
                    class="form-control" style="width: 80px;">
            </td>
            <td>$${productTotal.toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="removeProductFromCart(${cart.id}, ${product.id})">Remove</button>
            </td>
        `;

        // Agregar la fila a la tabla
        container.appendChild(row);
    });

    // Actualizar los elementos de visualizacion de totales
    document.getElementById("totalItems").textContent = totalItems;
    document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);
}

// Esta funcion agrega un producto al carrito de compras.
// Verifica stock, actualiza el carrito y reduce el stock del producto.
async function addToCart() {
    try {
        // Validar los datos del formulario
        if (!(await validateAddToCartForm())) return;

        // Obtener los datos del formulario
        const formData = getCartFormData();
        const cartId = formData.cartId;

        // Verificar si el carrito existe
        try {
            await queue(`${baseURL}carts/${cartId}`, get);
        } catch (error) {
            alert("Cart ID does not exist. Please enter a valid Cart ID.");
            return;
        }

        // Obtener los detalles del producto para verificar stock
        const product = await queue(`${productsURL}/${formData.productId}`, get);

        if (!product) {
            alert("Product not found");
            return;
        }

        // Verificar si hay suficiente stock
        const currentStock = parseInt(product.stock);
        if (currentStock < formData.quantity) {
            alert(`Insufficient stock. Available: ${currentStock}`);
            return;
        }

        // Obtener el carrito actual
        let cart = await queue(`${baseURL}carts/${cartId}`, get);

        // Verificar si el producto ya esta en el carrito
        const existingProduct = cart.products.find(p => p.id == formData.productId);

        if (existingProduct) {
            // Si el producto existe, aumentar la cantidad
            const newQuantity = existingProduct.quantity + formData.quantity;
            if (currentStock < newQuantity) {
                alert(`Insufficient stock. Available: ${currentStock}, In cart: ${existingProduct.quantity}`);
                return;
            }
            existingProduct.quantity = newQuantity;
            existingProduct.total = existingProduct.price * newQuantity;
        } else {
            // Si el producto es nuevo, agregarlo al carrito
            const newProduct = {
                id: formData.productId,
                title: product.title,
                price: product.price,
                quantity: formData.quantity,
                total: product.price * formData.quantity
            };
            cart.products.push(newProduct);
        }

        // Guardar el carrito actualizado
        await queue(`${baseURL}carts/${cartId}`, put, cart);

        // Actualizar el stock del producto
        const newStock = currentStock - formData.quantity;
        product.stock = newStock.toString();
        await queue(`${productsURL}/${formData.productId}`, put, product);

        // Actualizar la interfaz
        displayCart(cart);
        clearCartForm();
        await loadCart();
        scrollIntoViewIfActive("read-carts");
        alert("Product added to cart successfully");
    } catch (error) {
        console.error("Error adding to cart:", error);
        alert("Error adding product to cart");
    }
}

// Esta funcion actualiza la cantidad de un producto en el carrito.
// Verifica la disponibilidad de stock y actualiza tanto el carrito como el stock del producto.
async function updateProductQuantity(cartId, productId, newQuantity) {
    try {
        // Convertir a numero y validar
        newQuantity = parseInt(newQuantity);

        if (newQuantity <= 0) {
            alert("Quantity must be greater than 0");
            await loadCart();
            return;
        }

        // Verificar si el carrito existe
        try {
            await queue(`${baseURL}carts/${cartId}`, get);
        } catch (error) {
            alert("Cart does not exist.");
            return;
        }

        // Obtener el carrito y encontrar el producto
        const cart = await queue(`${baseURL}carts/${cartId}`, get);
        const product = cart.products.find(p => p.id == productId);
        const originalQuantity = product.quantity;
        const difference = newQuantity - originalQuantity;

        // Obtener datos del producto de la API para verificar stock
        const apiProduct = await queue(`${productsURL}/${productId}`, get);
        const currentStock = parseInt(apiProduct.stock);

        // Verificar si hay suficiente stock para el aumento
        if (difference > 0 && currentStock < difference) {
            alert(`Insufficient stock. Available: ${currentStock}`);
            await loadCart();
            return;
        }

        // Actualizar la cantidad en el carrito
        product.quantity = newQuantity;
        product.total = product.price * newQuantity;

        // Guardar el carrito actualizado
        await queue(`${baseURL}carts/${cartId}`, put, cart);

        // Actualizar el stock del producto
        apiProduct.stock = (currentStock - difference).toString();
        await queue(`${productsURL}/${productId}`, put, apiProduct);

        alert("Quantity updated successfully");
        await loadCart();
    } catch (error) {
        console.error("Error updating quantity:", error);
        alert("Error updating quantity");
        await loadCart();
    }
}

// Esta funcion elimina un producto del carrito.
// Restaura el stock del producto y actualiza el carrito.
async function removeProductFromCart(cartId, productId) {
    try {
        // Pedir confirmacion
        if (!confirm("Are you sure you want to remove this product from cart?")) {
            return;
        }

        // Verificar si el carrito existe
        try {
            await queue(`${baseURL}carts/${cartId}`, get);
        } catch (error) {
            alert("Cart does not exist.");
            return;
        }

        // Obtener el carrito y encontrar el producto a eliminar
        const cart = await queue(`${baseURL}carts/${cartId}`, get);
        const productInCart = cart.products.find(p => p.id == productId);
        const quantityToRemove = productInCart.quantity;

        // Eliminar el producto del carrito
        cart.products = cart.products.filter(p => p.id != productId);
        await queue(`${baseURL}carts/${cartId}`, put, cart);

        // Restaurar el stock al producto
        const product = await queue(`${productsURL}/${productId}`, get);
        product.stock = (parseInt(product.stock) + quantityToRemove).toString();
        await queue(`${productsURL}/${productId}`, put, product);

        alert("Product removed from cart successfully");
        await loadCart();
    } catch (error) {
        console.error("Error removing product:", error);
        alert("Error removing product from cart");
    }
}

// Esta funcion vacia el carrito completo.
// Elimina todos los productos y restaura sus stocks.
async function deleteEntireCart() {
    try {
        // Pedir confirmacion
        if (!confirm("Are you sure you want to delete the entire cart? This will restore all product stocks.")) {
            return;
        }

        // Obtener el ID del carrito
        const cartId = document.getElementById("cart-cartId").value || CART_ID;

        // Verificar si el carrito existe
        try {
            await queue(`${baseURL}carts/${cartId}`, get);
        } catch (error) {
            alert("Cart does not exist.");
            return;
        }

        // Obtener el carrito
        const cart = await queue(`${baseURL}carts/${cartId}`, get);

        // Restaurar el stock de todos los productos en el carrito
        for (const product of cart.products) {
            const apiProduct = await queue(`${productsURL}/${product.id}`, get);
            apiProduct.stock = (parseInt(apiProduct.stock) + product.quantity).toString();
            await queue(`${productsURL}/${product.id}`, put, apiProduct);
        }

        // Limpiar los productos del carrito
        cart.products = [];
        await queue(`${baseURL}carts/${cartId}`, put, cart);

        alert("Cart cleared successfully");
        await loadCart();
    } catch (error) {
        console.error("Error deleting cart:", error);
        alert("Error clearing cart");
    }
}

// Esta funcion configura el formulario del carrito cuando se carga la pagina.
// Conecta los botones a sus funciones y carga el carrito inicial.
async function initCartForm() {
    // Conectar el boton de crear carrito a la funcion createCart
    document.getElementById("btnCreateCart").onclick = (event) => {
        event.preventDefault();
        createCart();
    };

    // Conectar el boton de agregar al carrito a la funcion addToCart
    document.getElementById("btnAddToCart").onclick = (event) => {
        event.preventDefault();
        addToCart();
    };
    // Cargar los datos iniciales del carrito
    await loadCart();
}
