PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS users (
    'id' INTEGER PRIMARY KEY AUTOINCREMENT,
    'email' TEXT UNIQUE NOT NULL,
    'forename' TEXT NOT NULL,
    'surname' TEXT NOT NULL,
    'password' TEXT NOT NULL,
    'role' TEXT DEFAULT 'user' NOT NULL
);

CREATE TABLE IF NOT EXISTS storage (
    'id' INTEGER PRIMARY KEY AUTOINCREMENT,
    'user_id' INTEGER NOT NULL,
    'name' TEXT NOT NULL,

    FOREIGN KEY ('user_id') REFERENCES users('id')
);

CREATE TABLE IF NOT EXISTS ingredients (
    'id' INTEGER PRIMARY KEY AUTOINCREMENT,
    'user_id' INTEGER NOT NULL,
    'storage_id' INTEGER,
    'name' TEXT NOT NULL,
    'amount' INTEGER DEFAULT 0,

    FOREIGN KEY ('user_id') REFERENCES users('id'),
    FOREIGN KEY ('storage_id') REFERENCES storage('id')
);

CREATE TABLE IF NOT EXISTS recipes_ingredients (
    'ingredient_id' TEXT NOT NULL,
    'recipe_id' INTEGER NOT NULL,

    PRIMARY KEY ('ingredient_id', 'recipe_id'),
    FOREIGN KEY ('ingredient_id') REFERENCES ingredients('id'),
    FOREIGN KEY ('recipe_id') REFERENCES recipes('id')
);

CREATE TABLE IF NOT EXISTS recipes (
    'id' INTEGER PRIMARY KEY AUTOINCREMENT,
    'user_id' INTEGER NOT NULL,
    'name' TEXT NOT NULL,

    FOREIGN KEY ('user_id') REFERENCES users('id')
);

CREATE TABLE IF NOT EXISTS recipe_instructions (
    'id' INTEGER PRIMARY KEY AUTOINCREMENT,
    'recipe_id' INTEGER NOT NULL,
    'step_number' INTEGER NOT NULL,
    'instruction' TEXT NOT NULL,

    FOREIGN KEY ('recipe_id') REFERENCES recipes('id')
);

CREATE TABLE IF NOT EXISTS favourites (
    'user_id' INTEGER NOT NULL,
    'recipe_id' TEXT NOT NULL,
    'recipe_class_id' INTEGER DEFAULT 0 NOT NULL,

    PRIMARY KEY ('user_id', 'recipe_id'),
    FOREIGN KEY ('user_id') REFERENCES users('id')
);

-- Test users password is "Test"
INSERT INTO users ('email', 'forename', 'surname', 'password', 'role') VALUES ('admin@admin.com', 'Admin', 'User', '$2b$10$R01s9OeM/4AH.DxHhQBo2.26XaTx2ifCAtSWLDA3/u6w7SSQvBo2G', 'admin');
INSERT INTO users ('email', 'forename', 'surname', 'password') VALUES ('tester@example.com', 'Test', 'User', '$2b$10$/Q2kv9G3mavo2C7bgKkPbOMNqJn/ZbsEloGhHwsO2vMUxwFvTeXZ2');

INSERT INTO storage ('user_id', 'name') VALUES (1, 'Big Cupboard');
INSERT INTO storage ('user_id', 'name') VALUES (1, 'Sink');
INSERT INTO storage ('user_id', 'name') VALUES (2, 'Bread Bin');
INSERT INTO storage ('user_id', 'name') VALUES (2, 'Fridge');
INSERT INTO storage ('user_id', 'name') VALUES (2, 'Shelf');

INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (1, 1, 'Vegetable Instant Noodles', 2);
INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (1, 1, 'Chicken Instant Noodles', 1);
INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (1, 2, 'Water', NULL);
INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (2, 3, 'Bread', 3);
INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (2, 4, 'Cheese', 1);
INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (2, 4, 'Cucumber', 2);
INSERT INTO ingredients ('user_id', 'storage_id', 'name', 'amount') VALUES (2, 5, 'Salt', 1);

INSERT INTO recipes ('user_id', 'name') VALUES (1, 'Koka Chicken Instant Noodles');
INSERT INTO recipes ('user_id', 'name') VALUES (2, 'Cheese and Cucumber Sandwich');

INSERT INTO recipes_ingredients ('recipe_id', 'ingredient_id') VALUES (1, 3);
INSERT INTO recipes_ingredients ('recipe_id', 'ingredient_id') VALUES (1, 2);
INSERT INTO recipes_ingredients ('recipe_id', 'ingredient_id') VALUES (2, 5);
INSERT INTO recipes_ingredients ('recipe_id', 'ingredient_id') VALUES (2, 6);
INSERT INTO recipes_ingredients ('recipe_id', 'ingredient_id') VALUES (2, 7);

INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (1, 1, 'Boil water on the hob');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (1, 2, 'Boil the noodles inside the water until cooked (2 minutes)');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (1, 3, 'Pour the contents of the included seasoning into the noodles');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (1, 4, 'Stir well before turning off the heat');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (2, 1, 'Cut the cucumber into circle slices');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (2, 2, 'Cut the cheese into slices');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (2, 3, 'Cover a slice of bread with one layer of the sliced cucumber');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (2, 4, 'Now cover the cucumber with a layer of the sliced cheese');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (2, 5, 'Sprinkle some salt onto it');
INSERT INTO recipe_instructions ('recipe_id', 'step_number', 'instruction') VALUES (2, 6, 'Finish the sandwich with the final slice of bread');

-- TODO load demo values for the API version
-- These commented-out queries were causing foreign key errors, so they are temporarily commented-out
-- INSERT INTO favourites ('user_id','recipe_id','recipe_class_id') VALUES (1, '9999', 0);
INSERT INTO favourites ('user_id','recipe_id','recipe_class_id') VALUES (1, '1', 1);
-- INSERT INTO favourites ('user_id','recipe_id','recipe_class_id') VALUES (1, 'API Recipe UUID', 2);
-- INSERT INTO favourites ('user_id','recipe_id','recipe_class_id') VALUES (2, '9999', 0);
INSERT INTO favourites ('user_id','recipe_id','recipe_class_id') VALUES (2, '2', 1);
-- INSERT INTO favourites ('user_id','recipe_id','recipe_class_id') VALUES (2, 'API Recipe UUID', 2);

COMMIT;

-- Queries to retrieve information: use utility functions already written
