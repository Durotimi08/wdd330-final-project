// escape API text before it goes into innerHTML
function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

function cardTemplate(meal, isFavourite) {
    return `
        <li class="recipe-card">
            <button type="button" class="recipe-card__open" data-id="${escapeHtml(meal.idMeal)}">
                <img class="recipe-card__image" src="${escapeHtml(meal.strMealThumb)}" alt="${escapeHtml(meal.strMeal)}" loading="lazy" width="300" height="300">
                <span class="recipe-card__name">${escapeHtml(meal.strMeal)}</span>
            </button>
            <p class="recipe-card__meta">${escapeHtml(meal.strCategory)} &middot; ${escapeHtml(meal.strArea)}</p>
            <button type="button" class="favourite-button${isFavourite ? ' is-favourite' : ''}" data-id="${escapeHtml(meal.idMeal)}" aria-pressed="${isFavourite}">
                ${isFavourite ? 'Saved' : 'Save'}
            </button>
        </li>
    `;
}

export default class RecipeList {
    constructor(listElement, favourites) {
        this.listElement = listElement;
        this.favourites = favourites;
        this.meals = [];
    }

    render(meals) {
        this.meals = meals;
        this.listElement.innerHTML = meals
            .map((meal) => cardTemplate(meal, this.favourites.has(meal.idMeal)))
            .join('');
    }

    clear() {
        this.meals = [];
        this.listElement.innerHTML = '';
    }

    findMeal(id) {
        return this.meals.find((meal) => meal.idMeal === id);
    }

    updateFavouriteButton(id, isFavourite) {
        const button = this.listElement.querySelector(`.favourite-button[data-id="${id}"]`);

        if (!button) {
            return;
        }

        button.classList.toggle('is-favourite', isFavourite);
        button.setAttribute('aria-pressed', String(isFavourite));
        button.textContent = isFavourite ? 'Saved' : 'Save';
    }
}

export { escapeHtml };
