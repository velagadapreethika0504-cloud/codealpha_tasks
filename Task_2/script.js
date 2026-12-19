
/* =====================================
   LUMIÈRE PHOTO GALLERY
===================================== */

const STORAGE_KEY = "lumiere_gallery_fixed_v1";

const samplePhotos = [
    { id: "nature-01", title: "Mountain Dreams", category: "Nature", url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900" },
    { id: "nature-02", title: "Green Forest", category: "Nature", url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=900" },
    { id: "nature-03", title: "Waterfall", category: "Nature", url: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900" },
    { id: "nature-04", title: "Ocean View", category: "Nature", url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=900" },
    { id: "nature-05", title: "Golden Sunset", category: "Nature", url: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900" },

    { id: "travel-01", title: "Mountain Journey", category: "Travel", url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900" },
    { id: "travel-02", title: "Beautiful Beach", category: "Travel", url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900" },
    { id: "travel-03", title: "City Lights", category: "Travel", url: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900" },
    { id: "travel-04", title: "Road Adventure", category: "Travel", url: "https://images.unsplash.com/photo-1464219789935-c2d9d9aba644?w=900" },

    { id: "people-01", title: "Portrait", category: "People", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900" },
    { id: "people-02", title: "Happy Moments", category: "People", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900" },
    { id: "people-03", title: "Natural Portrait", category: "People", url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900" },
    { id: "people-04", title: "Friendship", category: "People", url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900" },

    { id: "architecture-01", title: "Modern Building", category: "Architecture", url: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=900" },
    { id: "architecture-02", title: "City Architecture", category: "Architecture", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900" },
    { id: "architecture-03", title: "Interior Design", category: "Architecture", url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900" },

    { id: "other-01", title: "Coffee Time", category: "Other", url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900" },
    { id: "other-02", title: "Creative Workspace", category: "Other", url: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900" },
    { id: "other-03", title: "Beautiful Flowers", category: "Other", url: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900" },
    { id: "other-04", title: "Creative Art", category: "Other", url: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900" }
];

function loadPhotos() {
    let saved = [];

    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch (error) {
        console.error("Unable to load gallery:", error);
    }

    if (!Array.isArray(saved)) saved = [];

    const existingIds = new Set(saved.map(photo => String(photo.id)));

    const newSamples = samplePhotos
        .filter(photo => !existingIds.has(photo.id))
        .map(photo => ({
            ...photo,
            favorite: false,
            deleted: false
        }));

    const result = [...saved, ...newSamples];

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch (error) {
        console.error("Unable to save gallery:", error);
    }

    return result;
}

let photos = loadPhotos();
let selectedCategory = "All Photos";
let viewerPhotos = [];
let viewerIndex = 0;

const $ = id => document.getElementById(id);

function savePhotos() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
    } catch (error) {
        alert("Browser storage is full. Some changes could not be saved.");
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    $("toastContainer").appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

function activePhotos() {
    return photos.filter(photo => !photo.deleted);
}

/* PHOTO CARDS */

function createCard(photo) {
    const card = document.createElement("article");
    card.className = "photo-card";

    card.innerHTML = `
        <div class="photo-image-wrap">
            <img src="${escapeHTML(photo.url)}" alt="${escapeHTML(photo.title)}" loading="lazy">
            <button class="favorite-photo" type="button">
                ${photo.favorite ? "♥" : "♡"}
            </button>
        </div>
        <div class="photo-info">
            <h3>${escapeHTML(photo.title)}</h3>
            <p>${escapeHTML(photo.category)}</p>
        </div>
    `;

    const img = card.querySelector("img");

    img.addEventListener("error", () => {
        img.classList.add("image-error");
        img.parentElement.classList.add("image-unavailable");
    });

    card.querySelector(".favorite-photo").addEventListener("click", event => {
        event.stopPropagation();
        toggleFavorite(photo.id);
    });

    card.addEventListener("click", () => openViewer(photo.id));

    return card;
}

function displayPhotos(list, grid) {
    grid.innerHTML = "";

    if (!list.length) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>No photos found</h3>
                <p>Upload a photo or choose another category.</p>
            </div>
        `;
        return;
    }

    list.forEach(photo => grid.appendChild(createCard(photo)));
}

/* ALL PHOTOS */

function renderGallery() {
    let list = activePhotos();

    if (selectedCategory !== "All Photos") {
        list = list.filter(photo => photo.category === selectedCategory);
    }

    const query = $("searchInput").value.trim().toLowerCase();

    if (query) {
        list = list.filter(photo =>
            photo.title.toLowerCase().includes(query) ||
            photo.category.toLowerCase().includes(query)
        );
    }

    displayPhotos(list, $("photoGrid"));
    $("photoCount").textContent = `${list.length} photos`;
    $("pageTitle").textContent = selectedCategory;
}

function setCategory(category) {
    selectedCategory = category;

    document.querySelectorAll(".category").forEach(button => {
        button.classList.toggle("active", button.dataset.category === category);
    });

    showPage("all");
}

/* NAVIGATION */

function showPage(page) {
    const sections = {
        all: "allSection",
        explore: "exploreSection",
        albums: "albumsSection",
        favorites: "favoritesSection",
        trash: "trashSection"
    };

    Object.entries(sections).forEach(([key, id]) => {
        $(id).hidden = key !== page;
    });

    document.querySelectorAll(".side-link").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });

    if (page === "all") renderGallery();
    if (page === "explore") renderExplore();
    if (page === "albums") renderAlbums();
    if (page === "favorites") renderFavorites();
    if (page === "trash") renderTrash();
}

document.querySelectorAll(".side-link").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

/* CATEGORY BUTTONS */

document.querySelectorAll(".category").forEach(button => {
    button.addEventListener("click", () => {
        setCategory(button.dataset.category);
    });
});

/* EXPLORE */

function renderExplore() {
    const categories = [
        "Nature",
        "Travel",
        "People",
        "Architecture",
        "Other"
    ];

    const grid = $("exploreGrid");
    grid.innerHTML = "";

    categories.forEach(category => {
        const list = activePhotos().filter(photo => photo.category === category);
        const card = document.createElement("button");
        card.className = "explore-card";
        card.type = "button";

        const cover = list[0];

        card.innerHTML = `
            ${cover
                ? `<img src="${escapeHTML(cover.url)}" alt="${escapeHTML(category)}">`
                : `<div class="album-cover">✿</div>`}
            <h3>${escapeHTML(category)}</h3>
            <p>${list.length} photos · Explore collection</p>
        `;

        card.addEventListener("click", () => {
            setCategory(category);
        });

        grid.appendChild(card);
    });
}

/* ALBUMS */

function renderAlbums() {
    const grid = $("albumGrid");
    grid.innerHTML = "";

    ["Nature", "Travel", "People", "Architecture", "Other"].forEach(category => {
        const list = activePhotos().filter(photo => photo.category === category);
        const card = document.createElement("button");
        card.className = "album-card";
        card.type = "button";

        card.innerHTML = `
            <div class="album-cover">
                ${list.length
                    ? `<img src="${escapeHTML(list[0].url)}" alt="${escapeHTML(category)}">`
                    : "✿"}
            </div>
            <h3>${escapeHTML(category)}</h3>
            <p>${list.length} photos</p>
        `;

        card.addEventListener("click", () => setCategory(category));
        grid.appendChild(card);
    });
}

/* FAVORITES */

function toggleFavorite(id) {
    const photo = photos.find(item => item.id === id);
    if (!photo) return;

    photo.favorite = !photo.favorite;
    savePhotos();

    renderGallery();
    renderFavorites();

    showToast(photo.favorite ? "Added to favorites ♥" : "Removed from favorites");
}

function renderFavorites() {
    displayPhotos(
        activePhotos().filter(photo => photo.favorite),
        $("favoriteGrid")
    );
}

/* RECENTLY DELETED */

function moveToTrash(id) {
    const photo = photos.find(item => item.id === id);
    if (!photo) return;

    photo.deleted = true;
    savePhotos();
    closeViewer();
    renderGallery();
    renderTrash();

    showToast("Photo moved to Recently Deleted");
}

function renderTrash() {
    displayPhotos(
        photos.filter(photo => photo.deleted),
        $("trashGrid")
    );
}

function restorePhoto(id) {
    const photo = photos.find(item => item.id === id);
    if (!photo) return;

    photo.deleted = false;
    savePhotos();
    closeViewer();
    renderTrash();
    showToast("Photo restored");
}

function permanentlyDelete(id) {
    photos = photos.filter(photo => photo.id !== id);
    savePhotos();
    closeViewer();
    renderTrash();
    showToast("Photo permanently deleted");
}

$("emptyTrash").addEventListener("click", () => {
    if (!photos.some(photo => photo.deleted)) {
        showToast("Trash is already empty");
        return;
    }

    if (confirm("Permanently delete all photos in Recently Deleted?")) {
        photos = photos.filter(photo => !photo.deleted);
        savePhotos();
        renderTrash();
        showToast("Trash emptied");
    }
});

/* UPLOAD */

$("uploadInput").addEventListener("change", event => {
    Array.from(event.target.files || []).forEach(file => {
        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            photos.unshift({
                id: `upload-${Date.now()}-${Math.random()}`,
                title: file.name.replace(/\.[^/.]+$/, ""),
                category: "Other",
                url: reader.result,
                favorite: false,
                deleted: false
            });

            savePhotos();
            selectedCategory = "All Photos";
            document.querySelectorAll(".category").forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.category === "All Photos"
                );
            });

            showPage("all");
            showToast("Photo uploaded successfully");
        };

        reader.readAsDataURL(file);
    });

    event.target.value = "";
});

/* SEARCH */

$("searchInput").addEventListener("input", renderGallery);

/* VIEWER */

function openViewer(id) {
    const photo = photos.find(item => item.id === id);
    if (!photo) return;

    viewerPhotos = photo.deleted
        ? photos.filter(item => item.deleted)
        : activePhotos();

    viewerIndex = viewerPhotos.findIndex(item => item.id === id);

    updateViewer();
    $("viewer").classList.add("show");
}

function updateViewer() {
    const photo = viewerPhotos[viewerIndex];
    if (!photo) return;

    $("viewerImage").src = photo.url;
    $("viewerTitle").textContent = photo.title;

    const actions = $("viewerActions");
    actions.innerHTML = "";

    function addButton(label, callback) {
        const button = document.createElement("button");
        button.textContent = label;
        button.addEventListener("click", callback);
        actions.appendChild(button);
    }

    if (photo.deleted) {
        addButton("Restore", () => restorePhoto(photo.id));

        addButton("Delete Permanently", () => {
            if (confirm("Delete this photo permanently?")) {
                permanentlyDelete(photo.id);
            }
        });
    } else {
        addButton(photo.favorite ? "♥ Favorited" : "♡ Favorite", () => {
            photo.favorite = !photo.favorite;
            savePhotos();
            updateViewer();
            renderFavorites();
            renderGallery();
        });

        addButton("Download", () => {
            const link = document.createElement("a");
            link.href = photo.url;
            link.download = `${photo.title}.jpg`;
            link.click();
        });

        addButton("Move to Trash", () => moveToTrash(photo.id));
    }
}

function closeViewer() {
    $("viewer").classList.remove("show");
}

$("closeViewer").addEventListener("click", closeViewer);

function changeViewer(direction) {
    if (!viewerPhotos.length) return;

    viewerIndex =
        (viewerIndex + direction + viewerPhotos.length) %
        viewerPhotos.length;

    updateViewer();
}

$("nextPhoto").addEventListener("click", () => changeViewer(1));
$("previousPhoto").addEventListener("click", () => changeViewer(-1));

document.addEventListener("keydown", event => {
    if (!$("viewer").classList.contains("show")) return;

    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowRight") changeViewer(1);
    if (event.key === "ArrowLeft") changeViewer(-1);
});

/* START */

showPage("all");

console.log("Lumière gallery loaded.");
console.log("Total sample photos:", samplePhotos.length);
