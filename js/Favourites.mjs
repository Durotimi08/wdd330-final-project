const STORAGE_KEY = 'recipe-explorer-favourites';

export default class Favourites {
    constructor() {
        this.items = this.read();
    }

    read() {
        // localStorage can throw in private browsing, so never let it break page load
        try {
            const raw = localStorage.getItem(STORAGE_KEY);

            if (!raw) {
                return [];
            }

            const parsed = JSON.parse(raw);

            // guard against a hand-edited or corrupted value
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
        } catch (error) {
            return;
        }
    }

    has(id) {
        return this.items.some((item) => item.id === id);
    }

    add(meal) {
        if (this.has(meal.idMeal)) {
            return;
        }

        this.items.push({
            id: meal.idMeal,
            name: meal.strMeal,
            thumbnail: meal.strMealThumb
        });

        this.save();
    }

    remove(id) {
        this.items = this.items.filter((item) => item.id !== id);
        this.save();
    }

    toggle(meal) {
        if (this.has(meal.idMeal)) {
            this.remove(meal.idMeal);

            return false;
        }

        this.add(meal);

        return true;
    }

    count() {
        return this.items.length;
    }
}
