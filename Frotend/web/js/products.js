// Este archivo maneja todas las operaciones CRUD para los productos.
// Incluye crear, leer, actualizar y eliminar productos.
// Tambien maneja la validacion de formularios y la interaccion con la interfaz.

// ID del formulario HTML usado para crear o editar productos.
const PRODUCT_FORM_ID = "formCreate";

// Lista de IDs de los campos del formulario de productos que deben ser validados.
const PRODUCT_FIELDS = ["cr-title", "cr-description", "cr-category", "cr-price", "cr-stock"];

// ID del contenedor HTML donde se muestran los productos en la tabla.
const PRODUCT_CONTAINER_ID = "container-registers";

// ID de la seccion de actualizacion de productos.
const PRODUCT_UPDATE_ID = "create-update-products";

// Esta funcion verifica si todos los campos del formulario de productos estan llenos.
// Si algun campo esta vacio, muestra una alerta y devuelve falso.
function validateProductForm() {
    const values = PRODUCT_FIELDS.map(id => document.getElementById(id).value.trim());
    if (values.some(value => value === "")) {
        alert("Please fill all the fields");
        return false;
    }
    return true;
}

// Esta funcion obtiene los datos del formulario de productos.
// Devuelve un objeto con todos los valores del formulario.
function getProductFormData() {
    return {
        title: document.getElementById("cr-title").value.trim(),
        description: document.getElementById("cr-description").value.trim(),
        category: document.getElementById("cr-category").value.trim(),
        price: parseFloat(document.getElementById("cr-price").value),
        stock: parseInt(document.getElementById("cr-stock").value)
    };
}

// Esta funcion limpia el formulario de productos y lo resetea a su estado inicial.
function clearProductForm() {
    document.getElementById(PRODUCT_FORM_ID).reset();
    resetProductForm();
}

// Esta funcion resetea el formulario de productos al estado de "Crear".
// Cambia el titulo y el texto del boton, y configura el evento onclick.
function resetProductForm() {
    document.getElementById("title-form").innerText = "Create product";
    const btnCreate = document.getElementById("btnCreate");
    btnCreate.textContent = "Create";
    btnCreate.onclick = (event) => {
        event.preventDefault();
        createProduct();
    };
}

// Esta funcion carga todos los productos desde la API y los muestra en la tabla.
async function getAllProducts() {
    try {
        const products = await queue(productsURL, get);
        const container = document.getElementById(PRODUCT_CONTAINER_ID);
        loadData(container, products);
    } catch (error) {
        console.error("Error fetching products:", error);
        alert("Error loading products");
    }
}

// Esta funcion busca un producto especifico por su ID y lo muestra en la tabla.
async function getFindByIdProduct() {
    try {
        const id = document.getElementById("idFilter").value.trim();
        
        if (!id) {
            alert("Please enter a product ID");
            return;
        }
        
        const product = await queue(`${productsURL}/${id}`, get);
        const container = document.getElementById(PRODUCT_CONTAINER_ID);
        loadData(container, product);
    } catch (error) {
        console.error("Error finding product:", error);
        alert("Product not found");
    }
}

// Esta funcion genera un nuevo ID unico para un producto.
// Busca el ID mas alto entre todos los productos existentes y suma 1.
async function generateProductID() {
    const products = await queue(productsURL, get);
    
    const maxId = products.reduce((max, product) => {
        const id = parseInt(product.id) || 0;
        return id > max ? id : max;
    }, 0);

    return maxId + 1;
}

// Esta funcion crea un nuevo producto.
// Valida el formulario, genera un ID, crea el objeto y lo guarda en la API.
async function createProduct() {
    try {
        if (!validateProductForm()) return;

        const id = await generateProductID();
        const newProduct = {
            id: id,
            ...getProductFormData()
        };

        await queue(productsURL, post, newProduct);
        alert("Product created successfully");
        clearProductForm();
        await getAllProducts();
        document.getElementById("read").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error creating product:", error);
        alert("Error creating product");
    }
}

// Esta funcion elimina un producto por su ID.
// Pide confirmacion antes de eliminar.
async function deleteProduct(id) {
    try {
        await queue(`${productsURL}/${id}`, deletes);
        alert("Product deleted successfully");
        await getAllProducts();
        scrollIntoViewIfActive("read");
    } catch (error) {
        console.error("Error deleting product:", error);
        alert("Error deleting product");
    }
}

// Esta funcion actualiza un producto existente.
// Pide confirmacion, valida el formulario y guarda los cambios.
async function updateProduct(id) {
    try {
        if (!confirm("Are you sure you want to update this product?")) {
            resetProductForm();
            clearProductForm();
            return;
        }

        if (!validateProductForm()) return;

        const editProduct = {
            id: id,
            ...getProductFormData()
        };

        await queue(`${productsURL}/${id}`, put, editProduct);
        alert("Product updated successfully");
        resetProductForm();
        clearProductForm();
        await getAllProducts();
        scrollIntoViewIfActive("read");
    } catch (error) {
        console.error("Error updating product:", error);
        alert("Error updating product");
    }
}

// Esta funcion inicializa el formulario de creacion de productos.
// Conecta el evento click del boton de crear con la funcion createProduct.
async function initProductForm() {
    document.getElementById("btnCreate").onclick = (event) => {
        event.preventDefault();
        createProduct();
    };
}
