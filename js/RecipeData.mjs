const MEAL_BASE = 'https://www.themealdb.com/api/json/v1/1';
const WIKI_BASE = 'https://en.wikipedia.org/api/rest_v1/page/summary';

// throw on a bad status so callers can catch it instead of parsing an error page
async function convertToJson(response) {
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json();
}

export default class RecipeData {
    async searchByName(term) {
        const url = `${MEAL_BASE}/search.php?s=${encodeURIComponent(term)}`;
        const data = await convertToJson(await fetch(url));

        // TheMealDB sends null, not [], when nothing matches
        return data.meals === null ? [] : data.meals;
    }

    async getById(id) {
        const url = `${MEAL_BASE}/lookup.php?i=${encodeURIComponent(id)}`;
        const data = await convertToJson(await fetch(url));

        return data.meals === null ? null : data.meals[0];
    }

    async getCuisineSummary(area) {
        if (!area) {
            return null;
        }

        // meals report areas like "India", so "India cuisine" 404s and we try "Cuisine of India"
        const candidates = [`${area} cuisine`, `Cuisine of ${area}`];

        for (const candidate of candidates) {
            const url = `${WIKI_BASE}/${encodeURIComponent(candidate.replaceAll(' ', '_'))}`;
            const response = await fetch(url);

            if (!response.ok) {
                continue;
            }

            const data = await response.json();

            if (!data.extract) {
                continue;
            }

            return {
                title: data.title,
                extract: data.extract,
                link: data.content_urls ? data.content_urls.desktop.page : null
            };
        }

        return null;
    }
}
