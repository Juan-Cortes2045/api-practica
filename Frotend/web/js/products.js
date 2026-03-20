//Get all products(READ)
async function getAllProducts(){
  var products= await queue(productsURL,get);
  var container= document.getElementById("container-registers");
  container.innerHTML="";
  loadData(container,products);
}

//Get product by id(READ)
async function getFindByIdProduct() {
  var id= document.getElementById("idFilter").value;

  let product= await queue(productsURL+"/"+id,get)
  var container= document.getElementById("container-registers");
  loadData(container,product);
  
}

//YGenerate IDs for new products
async function generateID() {
  const products= await queue(productsURL,get);
  
  const maxId= products.reduce((max, product)=>{
    const id=parseInt(product.id) || 0;
    return id>max ? id:max;
  }, 0);

  return maxId+1;
}
//Create a new product
async function createProduct() {
  event.preventDefault();
  const title=document.getElementById("cr-title").value;
  const description= document.getElementById("cr-description").value;
  const category= document.getElementById("cr-category").value;
  const price= document.getElementById("cr-price").value;
  const stock= document.getElementById("cr-stock").value;

  if(title==="" || description==="" || category===""|| price==="" || stock===""){
    alert("Fill all the fields");
    return;
  }
  //Call function generateID()
  const id= await generateID();

  const newProduct={
    id: id,
    title: title,
    description: description,
    category: category,
    price: parseFloat(price)
  };

  const response= await queue(productsURL,post, newProduct);
  console.log(response);
  alert("Product created sucesfully");
  document.getElementById("formCreate").reset()
  getAllProducts();
  
}

//Delete product using the button "btnDelete"
async function deleteProduct(id){
  if(!confirm("Are you sure you wamt delete this product")){
    return;
  }
  try{
    await queue(productsURL+"/"+id,deletes);
    alert("Product deleted sucessfully");
    getAllProducts();
  }catch(error){
    console.error(error);
    alert("Error deleting product!");
  }
}

//Update product using the button "btnEdit"
async function updateProduct(id) {
  const formCreate=document.getElementById("formCreate")
  if (!confirm("Are you sure you want to update this product?")) {
    fillFormForCreate();
    formCreate.reset();
    return;
  }
  const title=document.getElementById("cr-title").value;
  const description= document.getElementById("cr-description").value;
  const category= document.getElementById("cr-category").value;
  const price= document.getElementById("cr-price").value;
  const stock= document.getElementById("cr-stock").value;

  if(title==="" || description==="" || category===""|| price==="" || stock===""){
    alert("Fill all the fields");
    return;
    }
  const editProduct={
    id:id,
    title: title,
    description: description,
    category: category,
    price: parseFloat(price),
    stock: stock
  };
  
  try{
    const response= await queue(productsURL+"/"+id,put,editProduct);
    console.log(response);
    alert("Product updated sucessfully");
    fillFormForCreate();
    formCreate.reset();
    getAllProducts();
  }catch(error){
    console.error(error);
    alert("Error updating product");
  }
}
//
async function fillFormForCreate(){
document.getElementById("title-form").innerText = "Create product";
    const btnCreate = document.getElementById("btnCreate");
    btnCreate.textContent = "Create";
    btnCreate.onclick = function (event) {
        event.preventDefault();
        createProduct();
    };
}