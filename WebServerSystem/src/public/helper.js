/**
 * references:
 *  formatting time to sqlite's format:
 *    - https://www.sqlitetutorial.net/sqlite-date/
 *    - https://stackoverflow.com/questions/2013255/how-to-get-year-month-day-from-a-date-object
 *  authorization
 *    - https://stackoverflow.com/questions/62420833/trying-to-build-an-express-email-backend-api-with-authentication
 */

const { getUserRole } = require("../services/admin-services");
const { getAllFavourites, deleteFavourite } = require("../logic/favourites");
const recipesInterface = require("../external/recipesAPI/recipes-interface");

/**
 * function for checking if user is authorized
 * this function checks if the user is logged in and has an email that includes the string "admin"
 * @todo This should probably be done on the backend so no one can alter the behaviour of this function to gain unauthorized access
 */
const isAuthorized = async (req, res, next) => {
    const email = req.session.user?.email;
    const userRole = await getUserRole(email);
    console.log(userRole);

    if (userRole == "admin") {
        next();
    } else {
        console.log(email ? email + " is not authorized to access this page" : "No session available");

        res.redirect("/login");
    }
};

/**
 * Middleware to check if the user is logged in, if so, procedes, if not, redirects to the login page
 */
const isLoggedIn = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        console.log("User is not logged in");
        res.redirect("/login");
    }
};

/**
 * function for formatting date to sqlite's format
 * @param {*} date: Date object to format
 * @returns the formatted date
 * @todo Change function to not be gmt+6 - make it more general
 */
const formatDate = (date) => {
    if (!(date instanceof Date)) {
        throw new Error("Invalid Date object");
    }

    const gmtPlus6 = new Date(date.getTime() + 8 * 60 * 60 * 1000);

    const year = gmtPlus6.getUTCFullYear();
    const month = String(gmtPlus6.getUTCMonth() + 1).padStart(2, "0");
    const day = String(gmtPlus6.getUTCDate()).padStart(2, "0");
    const hours = String(gmtPlus6.getUTCHours()).padStart(2, "0");
    const minutes = String(gmtPlus6.getUTCMinutes()).padStart(2, "0");
    const seconds = String(gmtPlus6.getUTCSeconds()).padStart(2, "0");

    const result = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    return result;
};

/**
 * Function to retrieve the Just for you data section for the user control panel
 * @param userId: id of the user connected
 * @returns the array of objects retrieved
 * @todo evaluate the fact that this should be moved to the user-services.js or elsewhere
 *
 */
const getControlPanelRecipes = async (req) => {
    var data = [];

    // Return random recipes to the user
    let justForYouRecipes = await recipesInterface.getJFURecipes();

    justForYouRecipes.forEach((recipe) => {
        // TODO Calculate stars based on the adherence with user preferences
        recipe.stars = Math.floor(Math.random() * 5) + 1;
    });

    var justForYou = {
        section: "justForYou",
        recipes: justForYouRecipes
    };

    // Adding justForYou recipes to the array
    data.push(justForYou);

    //var favouritesRaw;
    // Favourites raw data from the DB
    const favouritesRaw = await getAllFavourites(req.session.user.id).then((result) => {
        return result;
    });

    var favouritesRecipes = [];

    if (favouritesRaw.length > 0) {
        for (const fav of favouritesRaw) {
            // Call the API to get the info
            if (isNaN(fav.recipe_id)) {
                let recipeAPI = await recipesInterface.getRecipesByUri(fav.recipe_id);
                console.log(recipeAPI);
                var recipeFrontEnd = {
                    imgUrl: recipeAPI[0].image,
                    recipeName: recipeAPI[0].name,
                    userId: fav.user_id,
                    recipeId: fav.recipe_id
                };
                favouritesRecipes.push(recipeFrontEnd);
            }
        }
    }

    //console.log(favouritesRecipes);

    var favourites = {
        section: "favourites",
        recipes: favouritesRecipes
    };

    data.push(favourites);

    return data;
};

/**
 * Converts a string such as "hello-test" into "Hello Test"
 * @param {string} string The string you'd like to turn into Title Case
 * @returns {string}
 */
function kebabToTitleCase(string) {
    return string
        .toLowerCase()
        .split("-")
        .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
        .join(" ");
}

module.exports = {
    formatDate,
    isAuthorized,
    isLoggedIn,
    getControlPanelRecipes,
    kebabToTitleCase
};
