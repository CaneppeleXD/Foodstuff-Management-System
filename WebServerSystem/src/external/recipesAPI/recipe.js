module.exports = class Recipe {
    constructor(name, uri, image, ingredients, yield_, type, url, imageBig) {
        this.name = name;
        this.uri = uri;
        this.image = image;
        this.ingredients = ingredients;
        this.yield = yield_;
        this.type = type;
        this.url = url;
        this.imageBig = imageBig;
    }
};
