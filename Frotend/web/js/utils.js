// Cargar datos en tabla
function loadData(table, registers) {
    clearTable(table);
    if (Array.isArray(registers)) {
        registers.forEach(register => loadTable(table, register));
    } else {
        loadTable(table, registers);
    }
}

// Crear fila en tabla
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

    // Obtener campos dinámicamente según la entidad
    const fieldsToDisplay = getDisplayFields(data);
    
    Object.values(fieldsToDisplay).forEach(element => {
        const cell = document.createElement("td");
        cell.innerText = element;
        register.appendChild(cell);
    });

    // Agregar botones de acción
    const actionCell = document.createElement("td");
    actionCell.className = "action-buttons";
    
    btnDelete.onclick = () => handleDelete(data, table);
    btnUpdate.onclick = () => handleEdit(data);
    
    actionCell.appendChild(btnUpdate);
    actionCell.appendChild(btnDelete);
    register.appendChild(actionCell);
    table.appendChild(register);
}

// Determinar campos a mostrar según el tipo de datos
function getDisplayFields(data) {
    if (data.title) { // Es un producto
        return {
            id: data.id,
            title: data.title,
            description: data.description,
            category: data.category,
            price: data.price,
            stock: data.stock
        };
    } else if (data.firstName || data.name) { // Es un usuario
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

// Limpiar tabla
function clearTable(table) {
    table.innerHTML = "";
}

// Manejar eliminación
function handleDelete(data, table) {
    const entityType = data.title ? 'Product' : 'User';
    if (confirm(`Are you sure you want to delete this ${entityType}?`)) {
        if (data.title) {
            deleteProduct(data.id);
        } else {
            deleteUser(data.id);
        }
    }
}

// Manejar edición
function handleEdit(data) {
    if (data.title) {
        fillFormForEdit(data, 'products');
    } else {
        fillFormForEdit(data, 'users');
    }
}

// Llenar formulario para edición (genérico)
function fillFormForEdit(data, entityType) {
    const titleForm = document.getElementById(`title-form${entityType === 'users' ? '-users' : ''}`);
    const btnCreate = document.getElementById(`btnCreate${entityType === 'users' ? 'Users' : ''}`);
    const formId = entityType === 'users' ? 'formCreateUsers' : 'formCreate';
    const containerUpdateId = entityType === 'users' ? 'create-update-users' : 'create-update-products';

    titleForm.innerText = `Edit ${entityType === 'users' ? 'user' : 'product'}`;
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
    } else {
        document.getElementById("cr-firstName").value = data.firstName || data.name || "";
        document.getElementById("cr-lastName").value = data.lastName || "";
        document.getElementById("cr-age").value = data.age || "";
        document.getElementById("cr-email").value = data.email || "";
        document.getElementById("cr-phone").value = data.phone || "";

        btnCreate.onclick = (event) => {
            event.preventDefault();
            updateUser(data.id);
        };
    }

    document.getElementById(containerUpdateId).scrollIntoView({ behavior: "smooth" });
}

// Navegar entre páginas
function goTo(paginaId, linkClickeado) {
    document.querySelectorAll('nav a').forEach(a =>
        a.classList.remove('active')
    );

    document.querySelectorAll('.page').forEach(p =>
        p.classList.remove('active')
    );

    document.getElementById(paginaId).classList.add('active');
    linkClickeado.classList.add('active');
}


