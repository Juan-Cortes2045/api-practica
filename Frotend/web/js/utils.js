function loadData(table, registers){
    clearTable(table);
    if(Array.isArray(registers)){
        registers.forEach(register=>{
            loadTable(table, register);
        });
    }else{
        loadTable(table,registers);
    }
} 


function loadTable(table,data){
    var register=document.createElement("tr");
    var btnDelete= document.createElement("button");
    var btnUpdate= document.createElement("button");
    btnDelete.textContent="Delete";
    btnDelete.id="btnDelete";
    btnDelete.className=" btn btn-danger";

    btnUpdate.textContent="Edit";
    btnUpdate.id="btnEdit";
    btnUpdate.className="btn btn-warning"

    const filteredData={
        id: data.id,
        title: data.title,
        description: data.description,
        category: data.category,
        price: data.price,
        stock: data.stock
    };
    Object.values(filteredData).forEach(element => {
        const cell= document.createElement("td")
        cell.innerText= element;
        register.appendChild(cell);
        
    });
    btnDelete.onclick=function(){
        deleteProduct(data.id)
    }
    btnUpdate.onclick= function(){
        fillFormForEdit(data)
    }

    var actionCell= document.createElement("td")
    actionCell.appendChild(btnDelete);
    actionCell.appendChild(btnUpdate);
    register.appendChild(actionCell);
    table.appendChild(register);

}

function clearTable(table){
    table.innerHTML="";
}

function fillFormForEdit(data){
    const titleForm=document.getElementById("title-form");
    titleForm.innerText="Edit product";
    const btnCreate=document.getElementById("btnCreate");
    btnCreate.textContent="Update"; 
    document.getElementById("cr-title").value == data.title;
    document.getElementById("cr-description").value== data.description;
    document.getElementById("cr-category").value == data.category;
    document.getElementById("cr-price").value == data.price;
    document.getElementById("cr-stock").value== data.stock;

    btnCreate.onclick=function(event){
        event.preventDefault();
        updateProduct(data.id);
    }

    document.getElementById("create-update").scrollIntoView({ behavior: "smooth" });
}


