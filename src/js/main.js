/**
 * NutriPlan - Main Entry Point
 * 
 * This is the main entry point for the application.
 * Import your modules and initialize the app here.
 */

const sidebarLinks = document.querySelectorAll("nav a")
const allSections = document.querySelectorAll("#main-content > section")
const barcodeInput = document.querySelector("#barcode-input")
const searchInput = document.querySelector("#product-search-input")
const lookupBtn = document.querySelector("#lookup-barcode-btn")
const searchBtn = document.querySelector("#search-product-btn")


let loggedFood = [];
let loggedProduct = [];
let currentCategory = "" 
let debounceTimer
document.getElementById("search-input").addEventListener("input", function(){
    console.log("Typing:", this.value)
    const value = this.value.trim()
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
        if(value === ""){
            getAllRecipes(currentCategory) 
            return
        }
        getSearchMeal(value)
    }, 300)
})

lookupBtn.addEventListener("click", function(){
    getProductByBarcode(barcodeInput.value)
})

searchBtn.addEventListener("click", function(){
    getProductByName(searchInput.value)
})

if(localStorage.getItem("loggedFood") != null){
    loggedFood = JSON.parse(localStorage.getItem("loggedFood"));
}

if(localStorage.getItem("loggedProduct") != null){
    loggedProduct = JSON.parse(localStorage.getItem("loggedProduct"));
}

sidebarLinks.forEach((link) => {
    link.addEventListener("click", function(){
        allSections.forEach((sec) => {
            sec.classList.add("hidden")
        })
        
        sidebarLinks.forEach((l) => {
            l.classList.remove("bg-emerald-50", "text-emerald-700")
        })

        document.getElementById(link.getAttribute("data-section")).classList.remove("hidden")
        link.classList.add("bg-emerald-50", "text-emerald-700")

    })
})

getArea()
getCategories()
getAllRecipes("Chicken")
getProductCategories()
getAllProducts("snacks")
displayAllLoggedItems()

async function getArea(){
    fetch("https://nutriplan-api.vercel.app/api/meals/areas").then((res) => {
        return res.json()
    }).then((response) => {
        displayArea(response.results)
    })
}

function displayArea(areas){
    let cartoona = `
    <button
        class="areaCard px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all"
        data-area="all"
    >
        All Recipes
    </button>
    `
    for(let i = 0; i < areas.length; i++){
        cartoona += `
            <button
                class="areaCard px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
                data-area="${areas[i].name}"
            >
                ${areas[i].name}
            </button>
        `
    }
    let grid = document.getElementById("areas")
    grid.innerHTML = cartoona

    grid.querySelectorAll(".areaCard").forEach(card => {
        card.addEventListener("click", () => {
            if(card.dataset.area === "all"){
                getAllRecipes(currentCategory || "")
            } else {
                getAllRecipesArea(card.dataset.area)
            }
        })
    })
}

async function getCategories(){
    fetch("https://nutriplan-api.vercel.app/api/meals/categories").then((res) => {
        return res.json()
    }).then((response) => {
        displayCategories(response.results)
    })
}

async function displayCategories(categories){
    let cartoona = ``
    for(let i = 0; i < 12; i++){
        cartoona += `
        <div
            class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
            data-category="${categories[i].name}" 
            
            >
            <div class="flex items-center gap-2.5">
                <div
                class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
                >

                <i class="fa-solid fa-drumstick-bite"></i>
                </div>
                <div>
                <h3 class="text-sm font-bold text-gray-900">${categories[i].name}</h3>
                </div>
            </div>
            </div>
        `
    }
    const grid = document.getElementById("categories-grid")
    grid.innerHTML = cartoona

    grid.querySelectorAll(".category-card").forEach(card => {
        card.addEventListener("click", () => {
            getAllRecipes(card.dataset.category)
        })
    })

}

async function getAllRecipes(category){
    currentCategory = category

    fetch(`https://nutriplan-api.vercel.app/api/meals/filter?category=${category}&page=1&limit=25`).then((res) => {
        return res.json()
    }).then((response) => {
        displayAllRecipes(response.results)
    })
}

function displayAllRecipes(recipes){
    let cartoona = ``
    for(let i = 0; i < recipes.length; i++){
        cartoona += `
        <div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              data-meal-id="${recipes[i].id}"
            >
              <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src= "${recipes[i].thumbnail}"
                  alt="${recipes[i].name}"
                  loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span
                    class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
                  >
                    ${recipes[i].category}
                  </span>
                  <span
                    class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
                  >
                    ${recipes[i].area}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
                >
                  ${recipes[i].name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                  ${recipes[i].instructions}
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${recipes[i].category}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${recipes[i].area}
                  </span>
                </div>
              </div>
            </div>
        `
    }

    let grid = document.getElementById("recipes-grid")
    grid.innerHTML = cartoona

    grid.querySelectorAll(".recipe-card").forEach(card => {
        card.addEventListener("click", () => {
            console.log("Card clicked, id:", card.dataset.mealId)
            getMealById(card.dataset.mealId)
        })
    })

    
} 

async function getAllRecipesArea(area){
    fetch(`https://nutriplan-api.vercel.app/api/meals/filter?area=${area}&page=1&limit=25`).then((res) => {
        return res.json()
    }).then((response) => {
        console.log("Response for area:", area, response)
        displayAllRecipes(response.results)
    })
}

// function displayAllRecipes(recipes){
//     let cartoona = ``
//     for(let i = 0; i < recipes.length; i++){
//         cartoona += `
//         <div
//               class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
//               data-meal-id="${recipes[i].id}"
//             >
//               <div class="relative h-48 overflow-hidden">
//                 <img
//                   class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
//                   src= "${recipes[i].thumbnail}"
//                   alt="${recipes[i].name}"
//                   loading="lazy"
//                 />
//                 <div class="absolute bottom-3 left-3 flex gap-2">
//                   <span
//                     class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
//                   >
//                     ${recipes[i].category}
//                   </span>
//                   <span
//                     class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
//                   >
//                     ${recipes[i].area}
//                   </span>
//                 </div>
//               </div>
//               <div class="p-4">
//                 <h3
//                   class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
//                 >
//                   ${recipes[i].name}
//                 </h3>
//                 <p class="text-xs text-gray-600 mb-3 line-clamp-2">
//                   ${recipes[i].instructions}
//                 </p>
//                 <div class="flex items-center justify-between text-xs">
//                   <span class="font-semibold text-gray-900">
//                     <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
//                     ${recipes[i].category}
//                   </span>
//                   <span class="font-semibold text-gray-500">
//                     <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
//                     ${recipes[i].area}
//                   </span>
//                 </div>
//               </div>
//             </div>
//         `
//     }

//     let grid = document.getElementById("recipes-grid")
//     grid.innerHTML = cartoona

//     grid.querySelectorAll(".recipe-card").forEach(card => {
//         card.addEventListener("click", () => {
//             console.log("Card clicked, id:", card.dataset.mealId)
//             getMealById(card.dataset.mealId)
//         })
//     })

    
// }

async function getMealById(id){
    console.log("Fetching meal:", id)
    fetch(`https://nutriplan-api.vercel.app/api/meals/${id}`,{
        cache: "no-store"
    }).then((res) => {
        return res.json()
    }).then((response) => {
        //console.log(response.result)
        document.getElementById("Meals&Recipes-section").classList.add("hidden")
        displayMealDetails(response.result)
    })
}

function convertToEmbedUrl(youtubeUrl){
    if(!youtubeUrl) return ""
    
    if(youtubeUrl.includes("watch?v=")){
        const videoId = youtubeUrl.split("watch?v=")[1].split("&")[0]
        return `https://www.youtube.com/embed/${videoId}`
    }
    
    return youtubeUrl
}

function displayMealDetails(details){
    let cartoona = `
    <section id="meal-details" class="px-8 py-8 bg-gray-50">
        <div class="max-w-7xl mx-auto">
          <!-- Back Button -->
          <button
            id="back-to-meals-btn"
            class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors"
            
          >
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Recipes</span>
          </button>

          <!-- Hero Section -->
          <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
            <div class="relative h-80 md:h-96">
              <img
                src="${details.thumbnail}"
                alt="${details.name}"
                class="w-full h-full object-cover"
              />
              <div
                class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
              ></div>
              <div class="absolute bottom-0 left-0 right-0 p-8">
                <div class="flex items-center gap-3 mb-3">
                  <span
                    class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full"
                    >${details.category}</span
                  >
                  <span
                    class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full"
                    >${details.area}</span
                  >
                  <span
                    class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full"
                    >${details.tags}</span
                  >
                </div>
                <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
                  ${details.name}
                </h1>
                <div class="flex items-center gap-6 text-white/90">
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-clock"></i>
                    <span>30 min</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-utensils"></i>
                    <span id="hero-servings">4 servings</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-fire"></i>
                    <span id="hero-calories">485 cal/serving</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap gap-3 mb-8">
            <button
              id="log-meal-btn"
              class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
              data-meal-id="${details.id}"
            >
              <i class="fa-solid fa-clipboard-list"></i>
              <span>Log This Meal</span>
            </button>
          </div>

          <!-- Main Content Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left Column - Ingredients & Instructions -->
            <div class="lg:col-span-2 space-y-8">
              <!-- Ingredients -->
              <div class="bg-white rounded-2xl shadow-lg p-6">
                <h2
                  class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"
                >
                  <i class="fa-solid fa-list-check text-emerald-600"></i>
                  Ingredients
                  <span class="text-sm font-normal text-gray-500 ml-auto"
                    >${details.ingredients.length + 1} items</span
                  >
                </h2>
                <div id= "demo" class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  ${displayIngredients(details.ingredients)}
                </div>
              </div>

              <!-- Instructions -->
              <div class="bg-white rounded-2xl shadow-lg p-6">
                <h2
                  class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"
                >
                  <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
                  Instructions
                </h2>
                <div id= "demo-instr" class="space-y-4">
                  
                  ${displayInstructions(details.instructions)}
                </div>
              </div>

              <!-- Video Section -->
              <div class="bg-white rounded-2xl shadow-lg p-6">
                <h2
                  class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"
                >
                  <i class="fa-solid fa-video text-red-500"></i>
                  Video Tutorial
                </h2>
                <div
                  class="relative aspect-video rounded-xl overflow-hidden bg-gray-100"
                >
                  <iframe
                    src="${convertToEmbedUrl(details.youtube)}"
                    class="absolute inset-0 w-full h-full"
                    frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  >
                  </iframe>
                </div>
              </div>
            </div>

            <!-- Right Column - Nutrition -->
            <div class="space-y-6">
              <!-- Nutrition Facts -->
              <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h2
                  class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"
                >
                  <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                  Nutrition Facts
                </h2>
                <div id="nutrition-facts-container">
                  <p class="text-sm text-gray-500 mb-4">Per serving</p>

                  <div
                    class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl"
                  >
                    <p class="text-sm text-gray-600">Calories per serving</p>
                    <p class="text-4xl font-bold text-emerald-600">485</p>
                    <p class="text-xs text-gray-500 mt-1">Total: 1940 cal</p>
                  </div>

                  <div class="space-y-4">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700">Protein</span>
                      </div>
                      <span class="font-bold text-gray-900">42g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-emerald-500 h-2 rounded-full"
                        style="width: 84%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700">Carbs</span>
                      </div>
                      <span class="font-bold text-gray-900">52g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-blue-500 h-2 rounded-full"
                        style="width: 17%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                      </div>
                      <span class="font-bold text-gray-900">8g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-purple-500 h-2 rounded-full"
                        style="width: 12%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                      </div>
                      <span class="font-bold text-gray-900">4g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-orange-500 h-2 rounded-full"
                        style="width: 14%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                      </div>
                      <span class="font-bold text-gray-900">12g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-pink-500 h-2 rounded-full"
                        style="width: 24%"
                      ></div>
                    </div>
                  </div>

                  <div class="mt-6 pt-6 border-t border-gray-100">
                    <h3 class="text-sm font-semibold text-gray-900 mb-3">
                      Vitamins & Minerals (% Daily Value)
                    </h3>
                    <div class="grid grid-cols-2 gap-3 text-sm">
                      <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin A</span>
                        <span class="font-medium">15%</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin C</span>
                        <span class="font-medium">25%</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Calcium</span>
                        <span class="font-medium">4%</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Iron</span>
                        <span class="font-medium">12%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `

    document.getElementById("MealDetail").innerHTML = cartoona

    const foodLogBtn = document.querySelector("#log-meal-btn")
    foodLogBtn.addEventListener("click", function(){
    addFood(details)
})

    document.getElementById("back-to-meals-btn").addEventListener("click", () => {
        document.getElementById("Meals&Recipes-section").classList.remove("hidden")
        document.getElementById("MealDetail").innerHTML = ""
    })
}

function displayIngredients(ingredients){
    let cartoona = ``
    for(let i = 0; i < ingredients.length; i++){
        cartoona += `
        <div
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
                    />
                    <span class="text-gray-700">
                      <span class="font-medium text-gray-900"
                        >${ingredients[i].measure}</span
                      >
                      ${ingredients[i].ingredient}
                    </span>
                  </div>
        `
    }

    return cartoona
}

function displayInstructions(instructions){
    let cartoona = ``
    for(let i = 0; i < instructions.length; i++){
        cartoona += `
        <div
                    class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div
                      class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
                    >
                      ${i + 1}
                    </div>
                    <p class="text-gray-700 leading-relaxed pt-2">
                      ${instructions[i]}
                    </p>
                  </div>
        `
    }

    return cartoona
}

async function getSearchMeal(term) {
    fetch(`https://nutriplan-api.vercel.app/api/meals/search?q=${term}&page=1&limit=25`).then((res) => {
        return res.json()
    }).then((response) => {
        displayAllRecipes(response.results)
    })
}

async function getProductCategories(){
    fetch("https://nutriplan-api.vercel.app/api/products/categories").then((res) => {
        return res.json()
    }).then((response) => {
        console.log("Categories response:", response)
        displayProductCategories(response.results)
    })
}

function displayProductCategories(categories){
    let cartoona = ``
    for(let i = 0; i < categories.length; i++){
        cartoona += `
        <button
                class="product-category-btn px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium whitespace-nowrap hover:bg-emerald-200 transition-all"
                data-category="${categories[i].name}"
              >
                <i class="fa-solid fa-cookie mr-1.5"></i>
                ${categories[i].name}
              </button>
        `
    }

    const grid = document.getElementById("product-categories")
    grid.innerHTML = cartoona;

    grid.querySelectorAll(".product-category-btn").forEach(card => {
        card.addEventListener("click", () => {
            getAllProducts(card.dataset.category)
        })
    })
}

async function getAllProducts(category){
    console.log("Category value:", category)
    fetch(`https://nutriplan-api.vercel.app/api/products/category/${category.toLowerCase()}`).then((res) => {
        return res.json()
    }).then((response) => {
        displayAllProducts(response.results)
    })
}

function displayAllProducts(products){
    let cartoona = ``
    for(let i = 0; i < products.length; i++){
        cartoona += `
        <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                data-barcode="${products[i].barcode}"
              >
                <div
                  class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
                >
                  <img
                    class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    src="${products[i].image}"
                    alt="${products[i].name}"
                    loading="lazy"
                  />

                  <!-- Nutri-Score Badge -->
                  <div
                    class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>

                  <!-- NOVA Badge -->
                  <div
                    class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
                    title="NOVA 2"
                  >
                    ${products[i].novaGroup}
                  </div>
                </div>

                <div class="p-4">
                  <p
                    class="text-xs text-emerald-600 font-semibold mb-1 truncate"
                  >
                    ${products[i].brand}
                  </p>
                  <h3
                    class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
                  >
                    ${products[i].name}
                  </h3>

                  <div
                    class="flex items-center gap-3 text-xs text-gray-500 mb-3"
                  >
                    <span
                      ><i class="fa-solid fa-weight-scale mr-1"></i>250g</span
                    >
                    <span
                      ><i class="fa-solid fa-fire mr-1"></i>350 kcal/100g</span
                    >
                  </div>

                  <!-- Mini Nutrition -->
                  <div class="grid grid-cols-4 gap-1 text-center">
                    <div class="bg-emerald-50 rounded p-1.5">
                      <p class="text-xs font-bold text-emerald-700">${products[i].nutrients.protein}g</p>
                      <p class="text-[10px] text-gray-500">Protein</p>
                    </div>
                    <div class="bg-blue-50 rounded p-1.5">
                      <p class="text-xs font-bold text-blue-700">${products[i].nutrients.carbs}g</p>
                      <p class="text-[10px] text-gray-500">Carbs</p>
                    </div>
                    <div class="bg-purple-50 rounded p-1.5">
                      <p class="text-xs font-bold text-purple-700">${products[i].nutrients.fat}g</p>
                      <p class="text-[10px] text-gray-500">Fat</p>
                    </div>
                    <div class="bg-orange-50 rounded p-1.5">
                      <p class="text-xs font-bold text-orange-700">${products[i].nutrients.sugar}g</p>
                      <p class="text-[10px] text-gray-500">Sugar</p>
                    </div>
                  </div>
                </div>
              </div>
        `
    }

    let grid = document.getElementById("products-grid")
    grid.innerHTML = cartoona

    grid.querySelectorAll(".product-card").forEach((card, index) => {
    card.addEventListener("click", function(){
        addProduct(products[index])   
    })
})

    // grid.querySelectorAll(".recipe-card").forEach(card => {
    //     card.addEventListener("click", () => {
    //         console.log("Card clicked, id:", card.dataset.mealId)
    //         getMealById(card.dataset.mealId)
    //     })
    // })

    
} 

async function getProductByBarcode(barcode){
    console.log("Category value:", barcode)
    fetch(`https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`).then((res) => {
        return res.json()
    }).then((response) => {
        displayBarcodeProduct(response.result)
    })
}

function displayBarcodeProduct(product){
    let cartoona = `
        <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                data-barcode="${product.barcode}"
              >
                <div
                  class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
                >
                  <img
                    class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                  />

                  <!-- Nutri-Score Badge -->
                  <div
                    class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${product.nutritionGrade}
                  </div>

                  <!-- NOVA Badge -->
                  <div
                    class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
                    title="NOVA 2"
                  >
                    ${product.novaGroup}
                  </div>
                </div>

                <div class="p-4">
                  <p
                    class="text-xs text-emerald-600 font-semibold mb-1 truncate"
                  >
                    ${product.brand}
                  </p>
                  <h3
                    class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
                  >
                    ${product.name}
                  </h3>

                  <div
                    class="flex items-center gap-3 text-xs text-gray-500 mb-3"
                  >
                    <span
                      ><i class="fa-solid fa-weight-scale mr-1"></i>250g</span
                    >
                    <span
                      ><i class="fa-solid fa-fire mr-1"></i>350 kcal/100g</span
                    >
                  </div>

                  <!-- Mini Nutrition -->
                  <div class="grid grid-cols-4 gap-1 text-center">
                    <div class="bg-emerald-50 rounded p-1.5">
                      <p class="text-xs font-bold text-emerald-700">${product.nutrients.protein}g</p>
                      <p class="text-[10px] text-gray-500">Protein</p>
                    </div>
                    <div class="bg-blue-50 rounded p-1.5">
                      <p class="text-xs font-bold text-blue-700">${product.nutrients.carbs}g</p>
                      <p class="text-[10px] text-gray-500">Carbs</p>
                    </div>
                    <div class="bg-purple-50 rounded p-1.5">
                      <p class="text-xs font-bold text-purple-700">${product.nutrients.fat}g</p>
                      <p class="text-[10px] text-gray-500">Fat</p>
                    </div>
                    <div class="bg-orange-50 rounded p-1.5">
                      <p class="text-xs font-bold text-orange-700">${product.nutrients.sugar}g</p>
                      <p class="text-[10px] text-gray-500">Sugar</p>
                    </div>
                  </div>
                </div>
              </div>
        `

    let grid = document.getElementById("products-grid")
    grid.innerHTML = cartoona

    // grid.querySelectorAll(".recipe-card").forEach(card => {
    //     card.addEventListener("click", () => {
    //         console.log("Card clicked, id:", card.dataset.mealId)
    //         getMealById(card.dataset.mealId)
    //     })
    // })

    
}

async function getProductByName(name){
    console.log("Category value:", name)
    fetch(`https://nutriplan-api.vercel.app/api/products/search?q=${name}&page=1&limit=24`).then((res) => {
        return res.json()
    }).then((response) => {
        displayAllProducts(response.results)
    })
}

function addFood(details){
    const alreadyLogged = loggedFood.some(meal => meal.id === details.id)
    
    if(alreadyLogged){
        return
    }

    loggedFood.push({
        id: details.id,
        name: details.name,
        thumbnail: details.thumbnail,
        category: details.category,
        loggedAt: new Date().toISOString()
    })

    localStorage.setItem("loggedFood", JSON.stringify(loggedFood))

    displayAllLoggedItems()
}

// function displayLoggedFood(){
//     if(loggedFood.length === 0){
//         document.getElementById("logged-items-list").innerHTML = `
//         <div class="text-center py-8 text-gray-500">
//             <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
//             <p class="font-medium">No meals logged today</p>
//             <p class="text-sm">Add meals from the Meals page or scan products</p>
//         </div>
//         `
//     } else {
//         let cartoona = ``
//         for(let i = 0; i < loggedFood.length; i++){
//             cartoona += `
//             <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl" data-meal-id="${loggedFood[i].id}">
//                 <div class="flex items-center gap-3">
//                     <img src="${loggedFood[i].thumbnail}" class="w-12 h-12 rounded-lg object-cover" />
//                     <div>
//                         <p class="font-semibold text-gray-900 text-sm">${loggedFood[i].name}</p>
//                         <p class="text-xs text-gray-500">${loggedFood[i].category}</p>
//                     </div>
//                 </div>
//                 <button class="remove-meal-btn text-red-500 hover:text-red-600" data-meal-id="${loggedFood[i].id}">
//                     <i class="fa-solid fa-trash"></i>
//                 </button>
//             </div>
//             `
//         }
//         const grid = document.getElementById("logged-items-list")
//         grid.innerHTML = cartoona

        
//         grid.querySelectorAll(".remove-meal-btn").forEach(btn => {
//             btn.addEventListener("click", () => {
//                 removeMeal(btn.dataset.mealId)
//             })
//         })
//     }

//     document.querySelector("#foodlog-section h4").textContent = `Logged Items (${loggedFood.length + loggedProduct.length})`
// }

function removeMeal(id){
    loggedFood = loggedFood.filter(meal => meal.id !== id)
    localStorage.setItem("loggedFood", JSON.stringify(loggedFood))
    displayLoggedFood()
}

document.querySelector("#clear-foodlog").addEventListener("click", function(){
    loggedFood = []
    loggedProduct = []
    localStorage.setItem("loggedFood", JSON.stringify(loggedFood))
    localStorage.setItem("loggedProduct", JSON.stringify(loggedProduct))
    displayAllLoggedItems()
})

document.querySelector("#logMeal").addEventListener("click", function(){
    document.getElementById("foodlog-section").classList.add("hidden")
    document.getElementById("Meals&Recipes-section").classList.remove("hidden")
})

document.querySelector("#productScan").addEventListener("click", function(){
    document.getElementById("foodlog-section").classList.add("hidden")
    document.getElementById("products-section").classList.remove("hidden")
})

function addProduct(product){
    const alreadyLogged = loggedProduct.some(meal => meal.barcode=== product.barcode)
    
    if(alreadyLogged){
        return
    }

    loggedProduct.push({
        barcode: product.barcode,
        name: product.name,
        image: product.image,
        brand: product.brand,
        loggedAt: new Date().toISOString()
    })

    localStorage.setItem("loggedProduct", JSON.stringify(loggedProduct))

    displayAllLoggedItems()
}

// function displayLoggedProduct(){
//     if(loggedProduct.length === 0){
//         document.getElementById("logged-items-list").innerHTML = `
//         <div class="text-center py-8 text-gray-500">
//             <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
//             <p class="font-medium">No meals logged today</p>
//             <p class="text-sm">Add meals from the Meals page or scan products</p>
//         </div>
//         `
//     } else {
//         let cartoona = ``
//         for(let i = 0; i < loggedProduct.length; i++){
//             cartoona += `
//             <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl" data-meal-id="${loggedProduct[i].barcode}">
//                 <div class="flex items-center gap-3">
//                     <img src="${loggedProduct[i].image}" class="w-12 h-12 rounded-lg object-cover" />
//                     <div>
//                         <p class="font-semibold text-gray-900 text-sm">${loggedProduct[i].name}</p>
//                         <p class="text-xs text-gray-500">${loggedProduct[i].brand}</p>
//                     </div>
//                 </div>
//                 <button class="remove-meal-btn text-red-500 hover:text-red-600" data-meal-id="${loggedProduct[i].barcode}">
//                     <i class="fa-solid fa-trash"></i>
//                 </button>
//             </div>
//             `
//         }
//         const grid = document.getElementById("logged-items-list")
//         grid.innerHTML = cartoona

        
//         grid.querySelectorAll(".remove-meal-btn").forEach(btn => {
//             btn.addEventListener("click", () => {
//                 removeMeal(btn.dataset.mealId)
//             })
//         })
//     }

//     document.querySelector("#foodlog-section h4").textContent = `Logged Items (${loggedFood.length + loggedProduct.length})`
// }

function removeProduct(barcode){
    loggedProduct = loggedProduct.filter(product => product.barcode !== barcode)
    localStorage.setItem("loggedProduct", JSON.stringify(loggedProduct))
    displayAllLoggedItems()
}

function displayAllLoggedItems(){
    const totalCount = loggedFood.length + loggedProduct.length

    if(totalCount === 0){
        document.getElementById("logged-items-list").innerHTML = `
        <div class="text-center py-8 text-gray-500">
            <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
            <p class="font-medium">No meals logged today</p>
            <p class="text-sm">Add meals from the Meals page or scan products</p>
        </div>
        `
    } else {
        let cartoona = ``

        for(let i = 0; i < loggedFood.length; i++){
            cartoona += `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div class="flex items-center gap-3">
                    <img src="${loggedFood[i].thumbnail}" class="w-12 h-12 rounded-lg object-cover" />
                    <div>
                        <p class="font-semibold text-gray-900 text-sm">${loggedFood[i].name}</p>
                        <p class="text-xs text-gray-500">${loggedFood[i].category}</p>
                    </div>
                </div>
                <button class="remove-meal-btn text-red-500 hover:text-red-600" data-meal-id="${loggedFood[i].id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
            `
        }

        for(let i = 0; i < loggedProduct.length; i++){
            cartoona += `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div class="flex items-center gap-3">
                    <img src="${loggedProduct[i].image}" class="w-12 h-12 rounded-lg object-cover" />
                    <div>
                        <p class="font-semibold text-gray-900 text-sm">${loggedProduct[i].name}</p>
                        <p class="text-xs text-gray-500">${loggedProduct[i].brand}</p>
                    </div>
                </div>
                <button class="remove-product-btn text-red-500 hover:text-red-600" data-barcode="${loggedProduct[i].barcode}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
            `
        }

        const grid = document.getElementById("logged-items-list")
        grid.innerHTML = cartoona

        grid.querySelectorAll(".remove-meal-btn").forEach(btn => {
            btn.addEventListener("click", () => removeMeal(btn.dataset.mealId))
        })

        grid.querySelectorAll(".remove-product-btn").forEach(btn => {
            btn.addEventListener("click", () => removeProduct(btn.dataset.barcode))
        })
    }

    document.querySelector("#foodlog-section h4").textContent = `Logged Items (${totalCount})`
}