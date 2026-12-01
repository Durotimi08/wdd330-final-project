import RecipeData from './RecipeData.mjs';
import Favourites from './Favourites.mjs';
import RecipeList from './RecipeList.mjs';
import RecipeDetail from './RecipeDetail.mjs';

const MIN_SEARCH_LENGTH = 2;

const recipeData = new RecipeData();
const favourites = new Favourites();

const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const statusMessage = document.querySelector('#status-message');
const resultsList = document.querySelector('#results');
const resultsHeading = document.querySelector('#results-heading');
const favouritesToggle = document.querySelector('#favourites-toggle');
const detailSection = document.querySelector('#detail-section');
const detailContent = document.querySelector('#detail-content');
const detailHeading = document.querySelector('#detail-heading');

const recipeList = new RecipeList(resultsList, favourites);
const recipeDetail = new RecipeDetail(detailSection, detailContent, detailHeading, recipeData);

let showingFavouritesOnly = false;

function setStatus(message, state) {
    statusMessage.textContent = message;
    statusMessage.classList.remove('is-error', 'is-loading');

    if (state) {
        statusMessage.classList.add(state);
    }
}

function validateSearchTerm(term) {
    const trimmed = term.trim();

    if (trimmed === '') {
        return { valid: false, message: 'Please type something to search for.' };
    }

    if (trimmed.length < MIN_SEARCH_LENGTH) {
        return { valid: false, message: `Please use at least ${MIN_SEARCH_LENGTH} characters.` };
    }

    // block symbols that would only ever return no results
    if (!/^[a-zA-Z0-9 '-]+$/.test(trimmed)) {
        return { valid: false, message: 'Please use letters, numbers, spaces, apostrophes or hyphens only.' };
    }

    return { valid: true, term: trimmed };
}

async function runSearch(term) {
    setStatus(`Searching for "${term}"...`, 'is-loading');
    resultsHeading.textContent = 'Recipes';
    recipeDetail.hide();

    try {
        const meals = await recipeData.searchByName(term);

        if (meals.length === 0) {
            recipeList.clear();
            setStatus(`No recipes found for "${term}". Try another word.`);

            return;
        }

        recipeList.render(meals);
        setStatus(`${meals.length} recipe${meals.length === 1 ? '' : 's'} found for "${term}".`);
    } catch (error) {
        recipeList.clear();
        setStatus('Could not reach the recipe service. Please try again.', 'is-error');
    }
}

async function showFavourites() {
    recipeDetail.hide();
    resultsHeading.textContent = 'Your favourites';

    if (favourites.count() === 0) {
        recipeList.clear();
        setStatus('You have not saved any favourites yet.');

        return;
    }

    setStatus('Loading your favourites...', 'is-loading');

    try {
        const meals = [];

        // only ids are stored, so each saved recipe is fetched again
        for (const item of favourites.items) {
            const meal = await recipeData.getById(item.id);

            if (meal) {
                meals.push(meal);
            }
        }

        recipeList.render(meals);
        setStatus(`${meals.length} saved recipe${meals.length === 1 ? '' : 's'}.`);
    } catch (error) {
        recipeList.clear();
        setStatus('Could not load your favourites. Please try again.', 'is-error');
    }
}

async function openRecipe(id) {
    let meal = recipeList.findMeal(id);

    if (!meal) {
        meal = await recipeData.getById(id);
    }

    if (!meal) {
        setStatus('That recipe could not be loaded.', 'is-error');

        return;
    }

    await recipeDetail.show(meal);
}

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = validateSearchTerm(searchInput.value);

    if (!result.valid) {
        searchInput.classList.add('is-invalid');
        setStatus(result.message, 'is-error');

        return;
    }

    searchInput.classList.remove('is-invalid');
    showingFavouritesOnly = false;
    favouritesToggle.setAttribute('aria-pressed', 'false');
    favouritesToggle.textContent = 'Show favourites only';
    runSearch(result.term);
});

searchInput.addEventListener('focus', () => {
    searchInput.classList.add('is-focused');
});

searchInput.addEventListener('blur', () => {
    searchInput.classList.remove('is-focused');
});

searchInput.addEventListener('input', () => {
    searchInput.classList.remove('is-invalid');
});

resultsList.addEventListener('click', (event) => {
    // one listener on the list, because cards are replaced on every search
    const openButton = event.target.closest('.recipe-card__open');

    if (openButton) {
        openRecipe(openButton.dataset.id);

        return;
    }

    const favouriteButton = event.target.closest('.favourite-button');

    if (!favouriteButton) {
        return;
    }

    const id = favouriteButton.dataset.id;
    const meal = recipeList.findMeal(id);

    if (!meal) {
        return;
    }

    const isFavourite = favourites.toggle(meal);

    recipeList.updateFavouriteButton(id, isFavourite);

    if (showingFavouritesOnly && !isFavourite) {
        showFavourites();
    }
});

favouritesToggle.addEventListener('click', () => {
    showingFavouritesOnly = !showingFavouritesOnly;
    favouritesToggle.setAttribute('aria-pressed', String(showingFavouritesOnly));
    favouritesToggle.textContent = showingFavouritesOnly ? 'Back to search results' : 'Show favourites only';

    if (showingFavouritesOnly) {
        showFavourites();

        return;
    }

    const result = validateSearchTerm(searchInput.value);

    if (result.valid) {
        runSearch(result.term);

        return;
    }

    recipeList.clear();
    resultsHeading.textContent = 'Recipes';
    setStatus('Search for a recipe to get started.');
});

document.addEventListener('DOMContentLoaded', () => {
    if (favourites.count() > 0) {
        setStatus(`Welcome back — you have ${favourites.count()} saved recipe${favourites.count() === 1 ? '' : 's'}.`);

        return;
    }

    setStatus('Search for a recipe to get started.');
});
