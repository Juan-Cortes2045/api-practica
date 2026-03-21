
const USER_FORM_ID = "formCreateUsers";
const USER_FIELDS = ["cr-firstName", "cr-lastName", "cr-email", "cr-phone"];
const USER_CONTAINER_ID = "container-registers-users";
const USER_UPDATE_ID = "create-update-users";

// Validar campos del formulario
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

// Validar email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Obtener datos del formulario
function getUserFormData() {
    return {
        firstName: document.getElementById("cr-firstName").value.trim(),
        lastName: document.getElementById("cr-lastName").value.trim(),
        age: document.getElementById("cr-age").value.trim(),
        email: document.getElementById("cr-email").value.trim(),
        phone: document.getElementById("cr-phone").value.trim()
    };
}

// Limpiar formulario
function clearUserForm() {
    document.getElementById(USER_FORM_ID).reset();
    resetUserForm();
}

// Resetear formulario a estado "Crear"
function resetUserForm() {
    document.getElementById("title-form-users").innerText = "Create user";
    const btnCreate = document.getElementById("btnCreateUsers");
    btnCreate.textContent = "Create";
    btnCreate.onclick = (event) => {
        event.preventDefault();
        createUser();
    };
}

// Cargar todos los usuarios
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

// Buscar usuario por ID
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

// Generar nuevo ID para usuarios
async function generateUserID() {
    const users = await queue(usersURL, get);
    
    const maxId = users.reduce((max, user) => {
        const id = parseInt(user.id) || 0;
        return id > max ? id : max;
    }, 0);

    return maxId + 1;
}

// Crear nuevo usuario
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
        document.getElementById("read-users").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error creating user:", error);
        alert("Error creating user");
    }
}

// Eliminar usuario
async function deleteUser(id) {
    try {
        await queue(`${usersURL}/${id}`, deletes);
        alert("User deleted successfully");
        await getAllUsers();
        document.getElementById("read-users").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error deleting user:", error);
        alert("Error deleting user");
    }
}

// Actualizar usuario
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
        document.getElementById("read-users").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error updating user:", error);
        alert("Error updating user");
    }
}

// Inicializar formulario de creación
async function initUserForm() {
    document.getElementById("btnCreateUsers").onclick = (event) => {
        event.preventDefault();
        createUser();
    };
}
