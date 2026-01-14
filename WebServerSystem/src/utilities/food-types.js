const types = [
    {
        name: "american",
        edamanApiId: "American",
        description: "American Food"
    },
    {
        name: "asian",
        edamanApiId: "Asian",
        description: "Asian Food"
    },
    {
        name: "british",
        edamanApiId: "British",
        description: "British Food"
    },
    {
        name: "caribbean",
        edamanApiId: "Caribbean",
        description: "Caribbean Food"
    },
    {
        name: "central-europe",
        edamanApiId: "Central Europe",
        description: "Central Europe Food"
    },
    {
        name: "chinese",
        edamanApiId: "Chinese",
        description: "Chinese Food"
    },
    {
        name: "eastnern-europe",
        edamanApiId: "Eastnern Europe",
        description: "Eastnern Europe Food"
    },
    {
        name: "french",
        edamanApiId: "French",
        description: "French Food"
    },
    {
        name: "indian",
        edamanApiId: "Indian",
        description: "Indian Food"
    },
    {
        name: "italian",
        edamanApiId: "Italian",
        description: "Italian Food"
    },
    {
        name: "japanese",
        edamanApiId: "Japanese",
        description: "Japanese Food"
    },
    {
        name: "kosher",
        edamanApiId: "Kosher",
        description: "Kosher Food"
    },
    {
        name: "mediterranean",
        edamanApiId: "Mediterranean",
        description: "Mediterranean Food"
    },
    {
        name: "mexican",
        edamanApiId: "Mexican",
        description: "Mexican Food"
    },
    {
        name: "middle-eastnern",
        edamanApiId: "Middle Eastnern",
        description: "Middle Eastnern Food"
    },
    {
        name: "nordic",
        edamanApiId: "Nordic",
        description: "Nordic Food"
    },
    {
        name: "south-american",
        edamanApiId: "South American",
        description: "South American Food"
    },
    {
        name: "south-east-asian",
        edamanApiId: "South East Asian",
        description: "South East Asian Food"
    }
];

/**
 * Get ingredient from anywhere
 * @param {string} name The type name to find for
 * @returns {object|undefined} Returns the ingredient object or undefined if none was found
 */
const findByName = (name) => {
    for (let type of types) {
        if (type.name === name) return type;
    }
    return;
};

module.exports = { types, findByName };
