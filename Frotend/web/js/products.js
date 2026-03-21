/**
 * Gestión de Productos CRUD
 * Operaciones: Create, Read, Update, Delete
 */

const PRODUCT_FORM_ID = "formCreate";
const PRODUCT_FIELDS = ["cr-title", "cr-description", "cr-category", "cr-price", "cr-stock"];
const PRODUCT_CONTAINER_ID = "container-registers";
const PRODUCT_UPDATE_ID = "create-update-products";

// Validar campos del formulario
function validateProductForm() {
    const values = PRODUCT_FIELDS.map(id => document.getElementById(id).value.trim());
    
    if (values.some(value => value === "")) {
        alert("Please fill all the fields");
        return false;
    }
    return true;
}

// Obtener datos del formulario
function getProductFormData() {
    return {
        title: document.getElementById("cr-title").value.trim(),
        description: document.getElementById("cr-description").value.trim(),
        category: document.getElementById("cr-category").value.trim(),
        price: parseFloat(document.getElementById("cr-price").value),
        stock: parseInt(document.getElementById("cr-stock").value)
    };
}

// Limpiar formulario
function clearProductForm() {
    document.getElementById(PRODUCT_FORM_ID).reset();
    resetProductForm();
}

// Resetear botón a estado "Crear"
function resetProductForm() {
    document.getElementById("title-form").innerText = "Create product";
    const btnCreate = document.getElementById("btnCreate");
    btnCreate.textContent = "Create";
    btnCreate.onclick = (event) => {
        event.preventDefault();
        createProduct();
    };
}

// Cargar todos los productos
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

// Buscar producto por ID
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

// Generar nuevo ID para productos
async function generateProductID() {
    const products = await queue(productsURL, get);
    
    const maxId = products.reduce((max, product) => {
        const id = parseInt(product.id) || 0;
        return id > max ? id : max;
    }, 0);

    return maxId + 1;
}

// Crear nuevo producto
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

// Eliminar producto
async function deleteProduct(id) {
    try {
        await queue(`${productsURL}/${id}`, deletes);
        alert("Product deleted successfully");
        await getAllProducts();
        document.getElementById("read").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error deleting product:", error);
        alert("Error deleting product");
    }
}

// Actualizar producto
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
        document.getElementById("read").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error updating product:", error);
        alert("Error updating product");
    }
}

// Inicializar formulario de creación
async function initProductForm() {
    document.getElementById("btnCreate").onclick = (event) => {
        event.preventDefault();
        createProduct();
    };
}