const API = "https://www.themealdb.com/api/json/v1/1"

const resultsEl = document.getElementById("results")
const detailEl = document.getElementById("detail")
const statusEl = document.getElementById("status")
const searchForm = document.getElementById("search-form")
const searchInput = document.getElementById("search-input")
const categoryFilter = document.getElementById("category-filter")

let allMeals = []


async function getCategories() {
  const res = await fetch(`${API}/categories.php`)
  const data = await res.json()
  return data.categories
}

// 1. Write getMealById(id). Fetch `${API}/lookup.php?i=${id}`, read the JSON,
//    and return data.meals[0] (lookup always returns an array of one meal).
async function getMealById(id) {
  const res = await fetch(`${API}/lookup.php?i=${id}`)
  const data = await res.json()
  return data.meals?.[0] ?? null
}

function renderMeals(meals) {
  // Empty state is handled for you: if nothing matched, show a message.
  if (meals.length === 0) {
    resultsEl.innerHTML = ""
    statusEl.textContent = "No recipes found. Try another search."
    return
  }
  statusEl.textContent = ""
  resultsEl.innerHTML = meals
    .map(
      (meal) => `
      <article class="recipe-card" data-id="${meal.idMeal}">
        <img class="recipe-card__img" src="${meal.strMealThumb}" alt="${meal.strMeal}" crossorigin="anonymous" />
        <div class="recipe-card__body">
          <h2 class="recipe-card__title">${meal.strMeal}</h2>
          <p class="recipe-card__meta">${meal.strCategory} · ${meal.strArea ?? "International"}</p>
        </div>
      </article>`,
    )
    .join("")
}

function renderFiltered() {
  const category = categoryFilter.value
  const meals = category
    ? allMeals.filter((meal) => meal.strCategory === category)
    : allMeals
  renderMeals(meals)
}

// 2. Write getIngredients(meal). TheMealDB stores ingredients as
//    strIngredient1..20 and strMeasure1..20, with empty strings for the slots
//    a recipe does not use. Loop i from 1 to 20 and:
//      - read meal[`strIngredient${i}`] and meal[`strMeasure${i}`]
//      - skip the slot if the ingredient is missing or blank
//      - otherwise push `${measure ?? ""} ${name}`.trim() onto an array
//    Return the array.
function getIngredients(meal) {
  const ingredients = []
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]?.trim()
    const measure = meal[`strMeasure${i}`]?.trim()
    if (!name) continue
    ingredients.push(`${measure ?? ""} ${name}`.trim())
  }
  return ingredients
}

// renderDetail is written for you: it builds the detail markup, shows the
// detail panel, and hides the results grid.
function renderDetail(meal) {
  const ingredients = getIngredients(meal)
  detailEl.innerHTML = `
    <button class="detail__back" type="button">← Back to results</button>
    <img class="detail__img" src="${meal.strMealThumb}" alt="${meal.strMeal}" crossorigin="anonymous" />
    <h2 class="detail__title">${meal.strMeal}</h2>
    <p class="detail__meta">${meal.strCategory} · ${meal.strArea ?? "International"}</p>
    <h3>Ingredients</h3>
    <ul class="detail__ingredients">
      ${ingredients.map((item) => `<li>${item}</li>`).join("")}
    </ul>
    <h3>Instructions</h3>
    <p class="detail__instructions">${meal.strInstructions}</p>`
  detailEl.hidden = false
  resultsEl.hidden = true
}

function showResults() {
  detailEl.hidden = true
  resultsEl.hidden = false
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault()
  statusEl.textContent = "Searching..."
  try {
    allMeals = await getMeals(searchInput.value)
    renderFiltered()
  } catch (error) {
    statusEl.textContent = "Something went wrong. Please try again."
  }
})

categoryFilter.addEventListener("change", () => {
  renderFiltered()
})

// 3. Open the detail view when a card is clicked. Add a click listener on
//    resultsEl (one listener covers every card, even cards added later):
//      - find the clicked card with event.target.closest(".recipe-card")
//      - if there is no card, return early
//      - set statusEl.textContent to a "Loading recipe..." message
//      - in a try: await getMealById(card.dataset.id), clear the status,
//        then renderDetail(meal)
//      - in a catch: set statusEl.textContent to an error message
resultsEl.addEventListener("click", async (event) => {
  const card = event.target.closest(".recipe-card")
  if (!card) return

  statusEl.textContent = "Loading recipe..."
  try {
    const meal = await getMealById(card.dataset.id)
    statusEl.textContent = ""
    renderDetail(meal)
  } catch (error) {
    statusEl.textContent = "Could not load recipe details. Please try again."
  }
})

// 4. Close the detail view. Add a click listener on detailEl: if the click hit
//    the back button (event.target.closest(".detail__back")), call showResults().
detailEl.addEventListener("click", (event) => {
  if (event.target.closest(".detail__back")) {
    showResults()
  }
})

async function init() {
  statusEl.textContent = "Loading recipes..."
  try {
    const [meals, categories] = await Promise.all([
      getMeals(""),
      getCategories(),
    ])
    allMeals = meals

    for (const category of categories) {
      const option = document.createElement("option")
      option.value = category.strCategory
      option.textContent = category.strCategory
      categoryFilter.append(option)
    }

    renderFiltered()
  } catch (error) {
    statusEl.textContent = "Could not load recipes. Please refresh the page."
  }
}

init()

