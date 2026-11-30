# WDD 330 Final Project

Recipe Explorer — search recipes, view full details, save favourites.

## Stack

HTML, CSS and vanilla JavaScript with native ES modules. No framework, no
library, no build step.

## APIs

- TheMealDB — `https://www.themealdb.com/api/json/v1/1/search.php?s=<term>`
- Wikipedia REST — `https://en.wikipedia.org/api/rest_v1/page/summary/<title>`

Both are keyless and send CORS headers.

## Structure

    index.html
    css/style.css
    js/main.mjs
    js/mealService.mjs
    js/renderMeals.mjs
    js/favourites.mjs
    images/

## Commands

    npm install
    npm run lint
    npm run format

## Running locally

Native ES modules need a server, not a file:// open. Either:

    npx serve .

or use the VS Code Live Server extension.

## Links

- Working application:
- GitHub source:
- Trello board:
- Video walkthrough:
