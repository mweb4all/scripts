var extractFacebookPage = function(str) {
    var match = str.match(/facebook\.com\/(.+)/);
    if (!match) return null;
    var page = match[1];
    if (page.indexOf('p/') === 0) {
        page = page.slice(2);
    }
    if (page.indexOf('people/') === 0) {
        page = page.slice(7);
    }
    var nextSlash = page.indexOf('/');
    if (nextSlash !== -1) {
        page = page.slice(0, nextSlash);
    }
    return page;
};

const fbPages = require("./facebookPages.json");

fbPages.forEach(function(page) {
    console.log(extractFacebookPage(page.name));
});
console.log(fbPages.length);