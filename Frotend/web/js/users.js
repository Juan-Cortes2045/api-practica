// Este archivo maneja todas las operaciones CRUD para los usuarios.
// Incluye crear, leer, actualizar y eliminar usuarios.
// Tambien maneja la validacion de formularios y la interaccion con la interfaz.

// ID del formulario HTML usado para crear o editar usuarios.
const USER_FORM_ID = "formCreateUsers";

// Lista de IDs de los campos del formulario de usuarios que deben ser validados.
const USER_FIELDS = ["cr-firstName", "cr-lastName", "cr-email", "cr-phone"];

// ID del contenedor HTML donde se muestran los usuarios en la tabla.
const USER_CONTAINER_ID = "container-registers-users";

// ID de la seccion de actualizacion de usuarios.
const USER_UPDATE_ID = "create-update-users";

// Esta funcion verifica si todos los campos del formulario de usuarios estan llenos.
// Tambien valida que el email tenga un formato correcto.
// Si hay errores, muestra alertas y devuelve falso.
function validateUserForm() {
    const values = USER_FIELDS.map(id => document.getElementById(id).value.trim());
    if (values.some(value => value === "")) {
        alert("Please fill all the fields");
        return false;
    }

    const email = document.getElementById("cr-email").value.trim();
    if (!validateEmail(email)) {
        alert("Please enter a valid email");
        return false;
    }

    return true;
}

// Esta funcion verifica si un email tiene un formato valido.
// Usa una expresion regular para comprobar el formato basico de email.
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Esta funcion obtiene los datos del formulario de usuarios.
// Devuelve un objeto con todos los valores del formulario.
function getUserFormData() {
    return {
        firstName: document.getElementById("cr-firstName").value.trim(),
        lastName: document.getElementById("cr-lastName").value.trim(),
        age: document.getElementById("cr-age").value.trim(),
        email: document.getElementById("cr-email").value.trim(),
        phone: document.getElementById("cr-phone").value.trim()
    };
}

// Esta funcion limpia el formulario de usuarios y lo resetea a su estado inicial.
function clearUserForm() {
    document.getElementById(USER_FORM_ID).reset();
    resetUserForm();
}

// Esta funcion resetea el formulario de usuarios al estado de "Crear".
// Cambia el titulo y el texto del boton, y configura el evento onclick.
function resetUserForm() {
    document.getElementById("title-form-users").innerText = "Create user";
    const btnCreate = document.getElementById("btnCreateUsers");
    btnCreate.textContent = "Create";
    btnCreate.onclick = (event) => {
        event.preventDefault();
        createUser();
    };
}

// Esta funcion carga todos los usuarios desde la API y los muestra en la tabla.
async function getAllUsers() {
    try {
        const users = await queue(usersURL, get);
        const container = document.getElementById(USER_CONTAINER_ID);
        loadData(container, users);
    } catch (error) {
        console.error("Error fetching users:", error);
        alert("Error loading users");
    }
}

// Esta funcion busca un usuario especifico por su ID y lo muestra en la tabla.
async function getFindByIdUser() {
    try {
        const id = document.getElementById("idFilterUsers").value.trim();
        
        if (!id) {
            alert("Please enter a user ID");
            return;
        }
        
        const user = await queue(`${usersURL}/${id}`, get);
        const container = document.getElementById(USER_CONTAINER_ID);
        loadData(container, user);
    } catch (error) {
        console.error("Error finding user:", error);
        alert("User not found");
    }
}

// Esta funcion genera un nuevo ID unico para un usuario.
// Busca el ID mas alto entre todos los usuarios existentes y suma 1.
async function generateUserID() {
    const users = await queue(usersURL, get);
    
    const maxId = users.reduce((max, user) => {
        const id = parseInt(user.id) || 0;
        return id > max ? id : max;
    }, 0);

    return maxId + 1;
}

// Esta funcion crea un nuevo usuario.
// Valida el formulario, genera un ID, crea el objeto y lo guarda en la API.
async function createUser() {
    try {
        if (!validateUserForm()) return;

        const id = await generateUserID();
        const newUser = {
            id: id,
            ...getUserFormData()
        };

        await queue(usersURL, post, newUser);
        alert("User created successfully");
        clearUserForm();
        await getAllUsers();
        scrollIntoViewIfActive("read-users");
    } catch (error) {
        console.error("Error creating user:", error);
        alert("Error creating user");
    }
}

// Esta funcion elimina un usuario por su ID.
// Pide confirmacion antes de eliminar.
async function deleteUser(id) {
    try {
        await queue(`${usersURL}/${id}`, deletes);
        alert("User deleted successfully");
        await getAllUsers();
        scrollIntoViewIfActive("read-users");
    } catch (error) {
        console.error("Error deleting user:", error);
        alert("Error deleting user");
    }
}

// Esta funcion actualiza un usuario existente.
// Pide confirmacion, valida el formulario y guarda los cambios.
async function updateUser(id) {
    try {
        if (!confirm("Are you sure you want to update this user?")) {
            resetUserForm();
            clearUserForm();
            return;
        }

        if (!validateUserForm()) return;

        const editUser = {
            id: id,
            ...getUserFormData()
        };

        await queue(`${usersURL}/${id}`, put, editUser);
        alert("User updated successfully");
        resetUserForm();
        clearUserForm();
        await getAllUsers();
        scrollIntoViewIfActive("read-users");
    } catch (error) {
        console.error("Error updating user:", error);
        alert("Error updating user");
    }
}

// Esta funcion inicializa el formulario de creacion de usuarios.
// Conecta el evento click del boton de crear con la funcion createUser.
async function initUserForm() {
    document.getElementById("btnCreateUsers").onclick = (event) => {
        event.preventDefault();
        createUser();
    };
}
