// covers.js
var CACHE_KEY = "game_covers_v36_final";
var coverCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");

function saveCache() {
    localStorage.setItem(CACHE_KEY, JSON.stringify(coverCache));
}

function normalizeTitle(s) {
    return String(s || "").toLowerCase()
        .replace(/^gta/i, "grand theft auto")
        .replace(/^pes/i, "pro evolution soccer")
        .replace(/&/g, " and ")
        .replace(/['’]/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .replace(/\b(the|edition|remastered|hd|collection|special|goty|game of the year)\b/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function getCoverUrl(game) {
    if (coverCache[game.id]) return coverCache[game.id];

    // 1. نحاولو نجيبو من libretro (سيرفر مستقر)
    var repoPath = game.c === "x" ? "Microsoft_-_Xbox_360" : "Sony_-_PlayStation_2";
    var variants = [game.n, game.n.replace(/[:\-–—]/g, " ")];
    for (var i = 0; i < variants.length; i++) {
        var name = variants[i].replace(/&/g, "_").replace(/[\/:*?"<>|]/g, "_");
        var url = "https://raw.githubusercontent.com/libretro-thumbnails/" + repoPath + "/master/Named_Boxarts/" + encodeURIComponent(name) + ".png";
        if (!coverCache[game.id]) {
            coverCache[game.id] = url;
            saveCache();
            return url;
        }
    }

    // 2. إلا ما لقيناش، نرجعو لصورة افتراضية
    return "https://via.placeholder.com/300x400?text=" + encodeURIComponent(game.n);
}

function loadCover(card, game) {
    var url = getCoverUrl(game);
    var img = new Image();
    img.src = url;
    img.onload = function() {
        card.querySelector("img").src = url;
    };
    img.onerror = function() {
        // إلا طاحت الصورة، نحيدوها ونخليو النص
        card.classList.add("noimg");
    };
    card.querySelector("img").src = url;
}