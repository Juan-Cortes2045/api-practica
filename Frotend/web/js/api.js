// Esta funcion envia solicitudes HTTP a la API.
// Es una funcion auxiliar para hacer llamadas GET, POST, PUT, DELETE de manera sencilla.
// Recibe la URL, el metodo HTTP y opcionalmente datos para enviar.
async function queue(url, method, data = null) {
    // Configurar los encabezados de la solicitud
    let headerList = {
        "Accept": "*/*",
        "User-Agent": "calichesoft"
    };

    // Configurar la solicitud basica
    let config = {
        method: method,
        headers: headerList
    };

    // Si hay datos para enviar, agregarlos al cuerpo y configurar el tipo de contenido
    if (data) {
        config.body = JSON.stringify(data);
        headerList["Content-type"] = "application/json";
    }

    // Mostrar en consola la URL y metodo para depuracion
    console.log("URL:", url);
    console.log("METHOD:", method);

    // Enviar la solicitud usando fetch
    let response = await fetch(url, config);

    // Si la respuesta no es exitosa, lanzar un error
    if (!response.ok) {
        throw new Error("Http error: " + response.status);
    }

    // Intentar convertir la respuesta a JSON
    try {
        return response.json();
    } catch {
        // Si no hay JSON, devolver null
        return null;
    }
}