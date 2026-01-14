const express = require("express");
const session = require("express-session");

const bodyParser = require("body-parser");
const path = require("path");

const { userContext } = require("../utilities/context");

const app = express();

// Initialize session middleware
app.use(
    session({
        secret: "secret-key",
        resave: false,
        saveUninitialized: true
    })
);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.set("view engine", "ejs");

const publicDir = path.join(__dirname, "../public");
app.use(express.static(publicDir));
app.use("/admin", express.static(publicDir));

// Middleware to add session email to locals
app.use((req, res, next) => {
    // Now access email via req.session.user.emails - you can access any property of the user other than password
    res.locals.user = req.session.user;
    next();
});

// Middleware to allow the user to be accessed from anywhere using the getUser function from context.js
app.use(userContext);

// Import routes
const commonRoutes = require("../routes/common");
const adminRoutes = require("../routes/admin");
const placeholderRoutes = require("../routes/placeholder-route");
const startMealRoutes = require("../routes/start-meal");
const recipes = require("../routes/recipes");
const recipe = require("../routes/recipe");
const ingredientsRoutes = require("../routes/ingredients");

// declaring routes
app.use("/placeholder", placeholderRoutes);
app.use("/admin", adminRoutes);
app.use("/startMeal", startMealRoutes);
app.use("/recipes", recipes);
app.use("/recipe", recipe);
app.use("/ingredients", ingredientsRoutes);
app.use("/", commonRoutes);

module.exports = app;
