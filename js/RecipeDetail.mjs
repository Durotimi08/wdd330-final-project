import { escapeHtml } from './RecipeList.mjs';

const MAX_INGREDIENTS = 20;

function buildIngredientList(meal) {
    const ingredients = [];

    // ingredients arrive as 20 numbered pairs, most of them empty
    for (let index = 1; index <= MAX_INGREDIENTS; index += 1) {
        const name = meal[`strIngredient${index}`];
        const measure = meal[`strMeasure${index}`];

        if (!name || name.trim() === '') {
            continue;
        }

        ingredients.push({
            name: name.trim(),
            measure: measure && measure.trim() !== '' ? measure.trim() : ''
        });
    }

    return ingredients;
}

function splitInstructions(instructions) {
    if (!instructions) {
        return [];
    }

    // the method is one string with inconsistent line breaks
    return instructions
        .split(/\r?\n+/)
        .map((line) => line.trim())
        .filter((line) => line !== '');
}

export default class RecipeDetail {
    constructor(sectionElement, contentElement, headingElement, recipeData) {
        this.sectionElement = sectionElement;
        this.contentElement = contentElement;
        this.headingElement = headingElement;
        this.recipeData = recipeData;
    }

    hide() {
        this.sectionElement.hidden = true;
        this.contentElement.innerHTML = '';
    }

    async show(meal) {
        const ingredients = buildIngredientList(meal);
        const steps = splitInstructions(meal.strInstructions);

        this.headingElement.textContent = meal.strMeal;
        this.sectionElement.hidden = false;
        this.contentElement.innerHTML = this.template(meal, ingredients, steps);
        this.sectionElement.scrollIntoView({ behavior: 'smooth', block: 'start' });

        const cuisine = await this.recipeData.getCuisineSummary(meal.strArea);
        const cuisineElement = this.contentElement.querySelector('#cuisine-background');

        if (!cuisineElement) {
            return;
        }


        cuisineElement.classList.remove('is-loading');

        if (!cuisine) {
            cuisineElement.textContent = `No background article was found for ${meal.strArea} cuisine.`;

            return;
        }

        cuisineElement.innerHTML = `
            <h4>${escapeHtml(cuisine.title)}</h4>
            <p>${escapeHtml(cuisine.extract)}</p>
            ${cuisine.link ? `<p><a href="${escapeHtml(cuisine.link)}" target="_blank" rel="noopener">Read more on Wikipedia</a></p>` : ''}
        `;
    }

    template(meal, ingredients, steps) {
        return `
            <div class="detail__layout">
                <img class="detail__image" src="${escapeHtml(meal.strMealThumb)}" alt="${escapeHtml(meal.strMeal)}" width="400" height="400">
                <div class="detail__body">
                    <p class="detail__meta">${escapeHtml(meal.strCategory)} &middot; ${escapeHtml(meal.strArea)}</p>

                    <h3>Ingredients (${ingredients.length})</h3>
                    <ul class="ingredient-list">
                        ${ingredients.map((item) => `<li><span class="ingredient-list__measure">${escapeHtml(item.measure)}</span> ${escapeHtml(item.name)}</li>`).join('')}
                    </ul>

                    <h3>Method</h3>
                    <ol class="step-list">
                        ${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
                    </ol>

                    <section class="cuisine" aria-labelledby="cuisine-heading">
                        <h3 id="cuisine-heading">About ${escapeHtml(meal.strArea)} cuisine</h3>
                        <div id="cuisine-background" class="cuisine__body is-loading">Loading background...</div>
                    </section>
                </div>
            </div>
        `;
    }
}

export { buildIngredientList, splitInstructions };
