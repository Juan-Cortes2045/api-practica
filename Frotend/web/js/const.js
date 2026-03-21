// Esta es la URL base del servidor de la API.
// Todas las demas URLs se construyen a partir de esta.
const baseURL = "http://localhost:3000/";

// URL completa para acceder a los productos en la API.
const productsURL = baseURL + "products";

// URL completa para acceder a los usuarios en la API.
const usersURL = baseURL + "users";

// URL completa para acceder a los posts en la API.
const postsURL = baseURL + "posts";

// Constantes para los metodos HTTP que se usan en las solicitudes.
// Estos valores se pasan a la funcion queue para indicar que tipo de operacion hacer.
const get = "GET";
const post = "POST";
const put = "PUT";
const deletes = "DELETE";
const path = "PATCH";
