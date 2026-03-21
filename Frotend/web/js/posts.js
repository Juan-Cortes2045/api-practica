// Este archivo maneja todas las operaciones CRUD para los posts.
// Incluye crear, leer, actualizar y eliminar posts.
// Tambien maneja la validacion de formularios y la interaccion con la interfaz.

// ID del formulario HTML usado para crear o editar posts.
const POST_FORM_ID = "formCreatePost";

// Lista de IDs de los campos del formulario de posts que deben ser validados.
const POST_FIELDS = ["cr-title-post", "cr-body-post", "cr-likes-post", "cr-dislikes-post", "cr-views-post", "cr-userId-post"];

// ID del contenedor HTML donde se muestran los posts en la tabla.
const POST_CONTAINER_ID = "container-registers-posts";

// ID de la seccion de actualizacion de posts.
const POST_UPDATE_ID = "create-update-posts";

// Esta funcion verifica si todos los campos del formulario de posts estan llenos.
// Si algun campo esta vacio, muestra una alerta y devuelve falso.
function validatePostForm(){
    const values=POST_FIELDS.map(id=>document.getElementById(id).value.trim());
    if(values.some(value => value === "")){
        alert("Please fill all the fields");
        return false;
    }

    return true;
}

// Esta funcion obtiene los datos del formulario de posts.
// Devuelve un objeto con todos los valores del formulario.
function getPostFormData(){
    return {
        title: document.getElementById("cr-title-post").value.trim(),
        body: document.getElementById("cr-body-post").value.trim(),
        reactions: {
            likes: parseInt(document.getElementById("cr-likes-post").value, 10),
            dislikes: parseInt(document.getElementById("cr-dislikes-post").value, 10)
        },
        views: parseInt(document.getElementById("cr-views-post").value, 10),
        userId: parseInt(document.getElementById("cr-userId-post").value, 10)
    };
}

// Esta funcion limpia el formulario de posts y lo resetea a su estado inicial.
function clearPostForm(){
    document.getElementById(POST_FORM_ID).reset();
    resetPostForm();
}

// Esta funcion resetea el formulario de posts al estado de "Crear".
// Cambia el titulo y el texto del boton, y configura el evento onclick.
function resetPostForm(){
    document.getElementById("title-form-post").innerText="Create Post";
    const btnCreate= document.getElementById("btnCreatePost");
    btnCreate.textContent="Create";

    btnCreate.onclick=(event)=>{
        event.preventDefault();
        createPost();
    };
}

// Esta funcion carga todos los posts desde la API y los muestra en la tabla.
async function getAllPosts() {
    try{
        const posts= await queue(postsURL,get);
        const container= document.getElementById(POST_CONTAINER_ID);
        loadData(container, posts);
    }catch(error){
        console.error("Error fetching posts: "+error);
        alert("Error loadind posts")
    }
}

// Esta funcion busca un post especifico por su ID y lo muestra en la tabla.
async function getFindByIdPost() {
    try{
        const id= document.getElementById("idFilterPost").value.trim();
        if(!id){
            alert("Please enter a post id");
            return;
        }

        const post= await queue(`${postsURL}/${id}`, get);
        const container= document.getElementById(POST_CONTAINER_ID);
        loadData(container, post);
    } catch(error){
        console.error("Error finding post: ", error);
        alert("Post not found");
    } 
}

// Esta funcion genera un nuevo ID unico para un post.
// Busca el ID mas alto entre todos los posts existentes y suma 1.
async function generatePostId(params) {
    const posts = await queue(postsURL, get);
    
    const maxId = posts.reduce((max, post) => {
        const id = parseInt(post.id) || 0;
        return id > max ? id : max;
    }, 0);

    return maxId + 1;
}

// Esta funcion crea un nuevo post.
// Valida el formulario, genera un ID, crea el objeto y lo guarda en la API.
async function createPost() {
    try{
        if(!validatePostForm()) return;
        const id= await generatePostId();

        const newPost={
            id: id,
            ...getPostFormData()
        };

        await queue(postsURL, post, newPost);
        alert("Post created sucessfully");
        clearPostForm();
        await getAllPosts();
        document.getElementById("read-post").scrollIntoView({ behavior: "smooth" });
    } catch(error){
        console.error("Error creating post: ", error);
        alert("Error creating post");
    }
}

// Esta funcion elimina un post por su ID.
// Pide confirmacion antes de eliminar.
async function deletePost(id) {
    try {
        await queue(`${postsURL}/${id}`, deletes);
        alert("User deleted sucessfully");
        await getAllPosts();
        document.getElementById("read-post").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error deleting post: ",error);
        alert("Error deleting post");
    }
}

// Esta funcion actualiza un post existente.
// Pide confirmacion, valida el formulario y guarda los cambios.
async function updatePost(id) {
    try {
        if(!confirm("Are you sure want update this post?")){
            resetPostForm();
            clearPostForm();
            return;
        }
        if(!validatePostForm()) return;

        const editPost={
            id: id,
            ...getPostFormData()
        };

        await queue(`${postsURL}/${id}`, put, editPost);
        alert("Post updated sucessfully");
        resetPostForm();
        clearPostForm();
        await getAllPosts();
        document.getElementById("read-post").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Error updating post: ", error);
        alert("Error updating post");
    }    
}

// Esta funcion inicializa el formulario de creacion de posts.
// Conecta el evento click del boton de crear con la funcion createPost.
async function initPostForm() {
    document.getElementById("btnCreatePost").onclick= (event)=>{
        event.preventDefault();
        createPost();
    };
}
