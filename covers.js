// covers.js - الحل الجذري لمشكل أغلفة Xbox 360
var CACHE_KEY = "game_covers_v40_final";
var coverCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");

function saveCache() {
    localStorage.setItem(CACHE_KEY, JSON.stringify(coverCache));
}

// دالة مساعدة باش ننظفو سمية اللعبة
function cleanName(name) {
    return String(name || "").toLowerCase()
        .replace(/[:\-–—]/g, " ")
        .replace(/&/g, "and")
        .replace(/[^a-z0-9 ]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

// دالة البحث فـ XboxUnity
async function searchXboxUnity(gameName) {
    try {
        // XboxUnity كيستعمل TitleID، ولكن كاين طريقة للبحث بالسمية
        // هنا كنستعملو API ديال البحث ديالهم (إلا كان)
        // ولكن للأسف، XboxUnity ما عندوش API عام للبحث بالسمية.
        // هادشي علاش غادي نستعملو libretro كأساس، وXboxUnity كاحتياطي إلا لقينا TitleID.
        
        // هاد الدالة غادي ترجع رابط مباشر إلا لقا
        // ولكن حيت ما عندناش TitleID، غادي نستعملو libretro أولاً.
        return null; 
    } catch (e) {
        return null;
    }
}

// الدالة الرئيسية اللي كتجيب الغلاف
async function getCoverUrl(game) {
    // 1. إلا كان محفوظ فـ الكاش
    if (coverCache[game.id]) return coverCache[game.id];

    var clean = cleanName(game.n);
    var repo = game.c === "x" ? "Microsoft - Xbox 360" : "Sony - PlayStation 2";

    // 2. نحاولو نجيبو من libretro أولاً (سيرفر مستقر)
    var variants = [
        game.n,
        game.n.replace(/[:\-–—]/g, " "),
        clean
    ];

    for (var i = 0; i < variants.length; i++) {
        var name = variants[i].replace(/&/g, "_").replace(/[\/:*?"<>|]/g, "_");
        var url = "https://raw.githubusercontent.com/libretro-thumbnails/" + repo.replace(/ /g, "_") + "/master/Named_Boxarts/" + encodeURIComponent(name) + ".png";
        
        // كنتأكدو واش الرابط خدام
        var exists = await checkImage(url);
        if (exists) {
            coverCache[game.id] = url;
            saveCache();
            return url;
        }
    }

    // 3. إلا ما لقيناش، نستعملو صورة افتراضية
    return "https://via.placeholder.com/300x400?text=" + encodeURIComponent(game.n);
}

// دالة باش نتأكدو واش الصورة كاينة
function checkImage(url) {
    return new Promise(function(resolve) {
        var img = new Image();
        img.onload = function() { resolve(true); };
        img.onerror = function() { resolve(false); };
        img.src = url;
    });
}

// الدالة اللي كتحط الغلاف فـ الكارت
async function loadCover(card, game) {
    var url = await getCoverUrl(game);
    var img = card.querySelector("img");
    if (img) {
        img.src = url;
        img.onerror = function() {
            // إلا طاحت الصورة، نحيدوها ونخليو النص
            this.style.display = "none";
            card.classList.add("noimg");
        };
    }
}