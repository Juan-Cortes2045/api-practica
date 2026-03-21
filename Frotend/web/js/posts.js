const POST_FORM_ID = "formCreatePost";
const POST_FIELDS = ["cr-title-post", "cr-body-post", "cr-likes-post", "cr-dislikes-post", "cr-views-post", "cr-userId-post"];
const POST_CONTAINER_ID = "container-registers-posts"; 
const POST_UPDATE_ID = "create-update-posts";

//Validar campos del formulario
function validatePostForm(){
    const values=POST_FIELDS.map(id=>document.getElementById(id).value.trim());
    if(values.some(value => value === "")){
        alert("Please fill all the fields");
        return false;
    }

    return true;
}

//Obtener datos del formulario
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

//Limpiar formulario
function clearPostForm(){
    document.getElementById(POST_FORM_ID).reset();
    resetPostForm();
}

//Resetear formulario a estado "Crear"
function resetPostForm(){
    document.getElementById("title-form-post").innerText="Create Post";
    const btnCreate= document.getElementById("btnCreatePost");
    btnCreate.textContent="Create";

    btnCreate.onclick=(event)=>{
        event.preventDefault();
        createPost();
    };
}

//Cargar todos los usuarios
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

//Buscar usuario por Id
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

//Generar nuevo Id para posts
async function generatePostId(params) {
    const posts = await queue(postsURL, get);
    
    const maxId = posts.reduce((max, post) => {
        const id = parseInt(post.id) || 0;
        return id > max ? id : max;
    }, 0);

    return maxId + 1;
}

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

//Eliminar post 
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

//Actualizar post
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

//Inicializar formulario de creacion
async function initPostForm() {
    document.getElementById("btnCreatePost").onclick= (event)=>{
        event.preventDefault();
        createPost();
    };
}
