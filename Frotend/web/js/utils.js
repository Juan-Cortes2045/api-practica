// Este archivo contiene funciones utilitarias compartidas por toda la aplicacion.
// Incluye manejo de tablas, navegacion, edicion y eliminacion de datos.

// Esta funcion carga datos en una tabla HTML.
// Si registers es un array, carga cada elemento; si no, carga el elemento unico.
function loadData(table, registers) {
    clearTable(table);
    if (Array.isArray(registers)) {
        registers.forEach(register => loadTable(table, register));
    } else {
        loadTable(table, registers);
    }
}

// Esta funcion crea una fila en la tabla para un registro.
// Agrega celdas con los datos y botones de editar y eliminar.
function loadTable(table, data) {
    const register = document.createElement("tr");
    const btnDelete = document.createElement("button");
    const btnUpdate = document.createElement("button");
    
    btnDelete.textContent = "Delete";
    btnDelete.className = "btn btn-danger";
    btnDelete.type = "button";

    btnUpdate.textContent = "Edit";
    btnUpdate.className = "btn btn-warning";
    btnUpdate.type = "button";

    // Obtener los campos a mostrar segun el tipo de dato
    const fieldsToDisplay = getDisplayFields(data);
    
    // Crear celdas para cada campo
    Object.values(fieldsToDisplay).forEach(element => {
        const cell = document.createElement("td");
        cell.innerText = element;
        register.appendChild(cell);
    });

    // Crear celda para los botones de accion
    const actionCell = document.createElement("td");
    actionCell.className = "action-buttons";
    
    // Conectar eventos de click a las funciones de eliminar y editar
    btnDelete.onclick = () => handleDelete(data, table);
    btnUpdate.onclick = () => handleEdit(data);
    
    actionCell.appendChild(btnUpdate);
    actionCell.appendChild(btnDelete);
    register.appendChild(actionCell);
    table.appendChild(register);
}

// Esta funcion determina que campos mostrar en la tabla segun el tipo de dato.
// Para posts, productos o usuarios, devuelve un objeto con los campos apropiados.
function getDisplayFields(data) {
    if (data.body) {
        // Es un post
        return {
            id: data.id,
            title: data.title || '',
            body: data.body || '',
            likes: data.reactions?.likes || data.likes || '',
            dislikes: data.reactions?.dislikes || data.dislikes || '',
            views: data.views || '',
            userId: data.userId || ''
        };
    } else if (data.title) {
        // Es un producto
        return {
            id: data.id,
            title: data.title || '',
            description: data.description || '',
            category: data.category || '',
            price: data.price || '',
            stock: data.stock || ''
        };
    } else if (data.firstName || data.lastName) {
        // Es un usuario
        return {
            id: data.id,
            firstName: data.firstName || data.name || '',
            lastName: data.lastName || '',
            age: data.age || '',
            email: data.email || '',
            phone: data.phone || ''
        };
    }
    return data;
}

// Esta funcion limpia todas las filas de una tabla.
function clearTable(table) {
    table.innerHTML = "";
}

// Esta funcion maneja la eliminacion de un registro.
// Determina el tipo de entidad y llama a la funcion de eliminacion correspondiente.
function handleDelete(data, table) {
    const entityType = data.hasOwnProperty('body') ? 'Post' : data.hasOwnProperty('title') ? 'Product' : 'User';
    if (confirm(`Are you sure you want to delete this ${entityType}?`)) {
        if (data.hasOwnProperty('body')) {
            deletePost(data.id);
        } else if (data.hasOwnProperty('title')) {
            deleteProduct(data.id);
        } else {
            deleteUser(data.id);
        }
    }
}

// Esta funcion maneja la edicion de un registro.
// Determina el tipo de entidad y llama a la funcion de edicion correspondiente.
function handleEdit(data) {
    if (data.hasOwnProperty('body')) {
        fillFormForEdit(data, 'post');
    } else if (data.hasOwnProperty('title')) {
        fillFormForEdit(data, 'products');
    } else {
        fillFormForEdit(data, 'users');
    }
}

// Esta funcion llena el formulario de edicion con los datos de un registro.
// Configura el titulo, botones y campos segun el tipo de entidad.
function fillFormForEdit(data, entityType) {
    const titleForm = document.getElementById(`title-form${entityType === 'users' ? '-users' : entityType === 'post' ? '-post' : ''}`);
    const btnCreate = document.getElementById(`btnCreate${entityType === 'users' ? 'Users' : entityType === 'post' ? 'Post' : ''}`);
    const formId = entityType === 'users' ? 'formCreateUsers' : entityType === 'post' ? 'formCreatePost' : 'formCreate';
    const containerUpdateId = entityType === 'users' ? 'create-update-users' : entityType === 'post' ? 'create-update-posts' : 'create-update-products';
    
    titleForm.innerText = `Edit ${entityType === 'users' ? 'user' : entityType === 'post' ? 'post' : 'product'}`;
    btnCreate.textContent = "Update";

    if (entityType === 'products') {
        document.getElementById("cr-title").value = data.title;
        document.getElementById("cr-description").value = data.description;
        document.getElementById("cr-category").value = data.category;
        document.getElementById("cr-price").value = data.price;
        document.getElementById("cr-stock").value = data.stock;

        btnCreate.onclick = (event) => {
            event.preventDefault();
            updateProduct(data.id);
        };
    } else if (entityType === 'users') {
        document.getElementById("cr-firstName").value = data.firstName || data.name || "";
        document.getElementById("cr-lastName").value = data.lastName || "";
        document.getElementById("cr-age").value = data.age || "";
        document.getElementById("cr-email").value = data.email || "";
        document.getElementById("cr-phone").value = data.phone || "";

        btnCreate.onclick = (event) => {
            event.preventDefault();
            updateUser(data.id);
        };
    } else if (entityType === 'post') {
        document.getElementById("cr-title-post").value = data.title || "";
        document.getElementById("cr-body-post").value = data.body || "";
        document.getElementById("cr-likes-post").value = data.reactions?.likes || data.likes || 0;
        document.getElementById("cr-dislikes-post").value = data.reactions?.dislikes || data.dislikes || 0;
        document.getElementById("cr-views-post").value = data.views || 0;
        document.getElementById("cr-userId-post").value = data.userId || "";

        btnCreate.onclick = (event) => {
            event.preventDefault();
            updatePost(data.id);
        };
    }

    scrollIntoViewIfActive(containerUpdateId);
}

// Esta funcion hace scroll a un elemento si esta en una pagina activa.
// Se usa para mostrar secciones especificas despues de acciones.
function scrollIntoViewIfActive(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const page = el.closest(".page");
    if (page && page.classList.contains("active")) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

// Esta funcion cambia a una pagina especifica en la aplicacion.
// Actualiza la navegacion y guarda la pagina activa en sessionStorage.
function goTo(pageId, clickedLink) {
    const page = document.getElementById(pageId);
    if (!page || !clickedLink) return;

    try {
        sessionStorage.setItem("activePage", pageId);
    } catch (e) {
        /* ignore private mode / quota */
    }

    // Remover clase active de todos los links y paginas
    document.querySelectorAll("nav a").forEach((a) => a.classList.remove("active"));
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    
    // Agregar clase active a la pagina y link seleccionados
    page.classList.add("active");
    clickedLink.classList.add("active");
}

// Esta funcion restaura la ultima pagina visitada despues de recargar.
// Si no hay pagina guardada, va a la pagina de usuarios por defecto.
function restoreSavedPage() {
    const usersLink = document.querySelector('nav a[data-page="users"]');
    let saved;
    try {
        saved = sessionStorage.getItem("activePage");
    } catch (e) {
        saved = null;
    }

    if (!saved) {
        if (usersLink) goTo("users", usersLink);
        return;
    }

    const link = document.querySelector(`nav a[data-page="${saved}"]`);
    if (!link || !document.getElementById(saved)) {
        if (usersLink) goTo("users", usersLink);
        return;
    }

    goTo(saved, link);
}
