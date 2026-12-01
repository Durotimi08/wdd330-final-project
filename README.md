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
    js/main.mjs            event wiring, search validation, page state
    js/RecipeData.mjs      fetch wrapper for both APIs
    js/RecipeList.mjs      renders the results grid
    js/RecipeDetail.mjs    renders a recipe, parses ingredients
    js/Favourites.mjs      localStorage wrapper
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

- Working application: https://wdd330.netlify.app/
- GitHub source: https://github.com/Durotimi08/wdd330-final-project
- Trello board: https://trello.com/b/h20tk2uO/wdd-330-final-project
- Video walkthrough:
