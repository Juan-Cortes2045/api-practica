async function queue(url,method,data=null){
    let headerList={
        "Accept": "*/*",
        "User-Agent": "calichesoft"
    }
    let config={
        method:method,
        headers:headerList
    }

    if(data){
        config.body=JSON.stringify(data);
        headerList["Content-type"]="application/json";
    }
    console.log("URL:", url);
    console.log("METHOD:", method);
    let response= await fetch(url,config)
    
    if(!response.ok){
        throw new Error("Http error: "+response.status);
    }

    try{
        return response.json();
    }catch{
        return null;
    }
    
}