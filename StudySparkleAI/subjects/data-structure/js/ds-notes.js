/* =========================================
   STUDYSPARK AI — DATA STRUCTURES
   Navigation, Search, Sidebar & Videos
   Array + Linked List Integration
========================================= */

"use strict";

/* =========================================
   ELEMENTS
========================================= */

const notesPanel = document.getElementById("notesPanel");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
const mobileOverlay = document.getElementById("mobileOverlay");
const pageLayout = document.getElementById("pageLayout");

const videosMenuBtn = document.getElementById("videosMenuBtn");
const videosPanel = document.getElementById("videosPanel");
const videoGrid = document.getElementById("videoGrid");
const videoPlayer = document.getElementById("videoPlayer");
const videoTitle = document.getElementById("videoTitle");
const youtubeFrame = document.getElementById("youtubeFrame");
const closePlayerBtn = document.getElementById("closePlayerBtn");
const backToNotesBtn = document.getElementById("backToNotesBtn");
const pageNavigation = document.getElementById("pageNavigation");

let currentIndex = 0;
let currentView = "notes";

let arrayStylesLoaded = false;
let arrayScriptLoaded = false;
let arrayLoadToken = 0;

let linkedListStylesLoaded = false;
let linkedListLoadToken = 0;

/* =========================================
   FILE PATHS
   ds-notes.html is inside html folder.
========================================= */

const FILE_PATHS = {
    arrayHTML: "./ds-array.html",
    arrayCSS: "../css/array-notes.css",
    arrayJS: "../js/ds-array.js",

    linkedListHTML: "./ds-linked-list.html",
    linkedListCSS: "../css/ds-linked-list.css",
    linkedListJS: "../js/ds-linked-list.js"
};

/* =========================================
   YOUTUBE VIDEO DATA
========================================= */

const mainTopicVideos = [
    {
        title: "Arrays",
        description: "Learn array concepts, operations and examples.",
        search: "data structures arrays tutorial",
        videoId: ""
    },
    {
        title: "Linked List",
        description: "Understand linked lists, nodes and operations.",
        search: "linked list data structure tutorial",
        videoId: ""
    },
    {
        title: "Stack",
        description: "Learn stack operations, push and pop.",
        search: "stack data structure tutorial",
        videoId: ""
    },
    {
        title: "Queue",
        description: "Understand queue operations and types.",
        search: "queue data structure tutorial",
        videoId: ""
    },
    {
        title: "Tree",
        description: "Explore binary trees and tree traversal.",
        search: "tree data structure tutorial",
        videoId: ""
    },
    {
        title: "Graph",
        description: "Learn graph representation, BFS and DFS.",
        search: "graph data structure BFS DFS tutorial",
        videoId: ""
    }
];

/* =========================================
   SIDEBAR OPEN / CLOSE
========================================= */

function isMobileView() {
    return window.matchMedia("(max-width: 900px)").matches;
}

function openSidebar() {
    if (!sidebar || !mobileOverlay || !menuBtn) return;

    if (isMobileView()) {
        sidebar.classList.add("open");
        mobileOverlay.classList.add("show");
        document.body.classList.add("menu-open");

        menuBtn.setAttribute("aria-expanded", "true");
        mobileOverlay.setAttribute("aria-hidden", "false");
    } else {
        pageLayout?.classList.remove("sidebar-collapsed");
        menuBtn.setAttribute("aria-expanded", "true");
    }
}

function closeSidebar() {
    if (!sidebar || !mobileOverlay || !menuBtn) return;

    if (isMobileView()) {
        sidebar.classList.remove("open");
        mobileOverlay.classList.remove("show");
        document.body.classList.remove("menu-open");

        menuBtn.setAttribute("aria-expanded", "false");
        mobileOverlay.setAttribute("aria-hidden", "true");
    } else {
        pageLayout?.classList.add("sidebar-collapsed");
        menuBtn.setAttribute("aria-expanded", "false");
    }
}

function toggleSidebar() {
    if (!sidebar || !menuBtn) return;

    if (isMobileView()) {
        sidebar.classList.contains("open")
            ? closeSidebar()
            : openSidebar();
    } else {
        const collapsed =
            pageLayout.classList.toggle("sidebar-collapsed");

        menuBtn.setAttribute(
            "aria-expanded",
            String(!collapsed)
        );
    }
}

menuBtn?.addEventListener("click", toggleSidebar);
sidebarCloseBtn?.addEventListener("click", closeSidebar);
mobileOverlay?.addEventListener("click", closeSidebar);

window.addEventListener("resize", () => {
    if (!sidebar || !mobileOverlay) return;

    if (!isMobileView()) {
        sidebar.classList.remove("open");
        mobileOverlay.classList.remove("show");
        document.body.classList.remove("menu-open");

        mobileOverlay.setAttribute("aria-hidden", "true");
    } else {
        pageLayout?.classList.remove("sidebar-collapsed");
    }
});

/* =========================================
   TOPIC DROPDOWNS
========================================= */

document.querySelectorAll(".group-heading").forEach(button => {
    const groupId = button.getAttribute("aria-controls");
    const group = document.getElementById(groupId);

    if (!group) return;

    const expanded =
        button.getAttribute("aria-expanded") !== "false";

    group.classList.toggle("is-collapsed", !expanded);

    button.addEventListener("click", () => {
        const isExpanded =
            button.getAttribute("aria-expanded") === "true";

        button.setAttribute(
            "aria-expanded",
            String(!isExpanded)
        );

        group.classList.toggle("is-collapsed", isExpanded);
    });
});

/* =========================================
   TOPIC HELPERS
========================================= */

function getTopicIndexById(noteId) {
    return topics.findIndex(topic => topic.id === noteId);
}

function setActiveTopic(index) {
    document.querySelectorAll("[data-note]").forEach(button => {
        button.classList.remove("active");
    });

    const topic = topics[index];

    if (!topic) return;

    const activeButton = document.querySelector(
        `[data-note="${topic.id}"]`
    );

    if (!activeButton) return;

    activeButton.classList.add("active");

    const group = activeButton.closest(".topic-group");

    if (group && group.classList.contains("is-collapsed")) {
        group.classList.remove("is-collapsed");

        const groupButton = document.querySelector(
            `[aria-controls="${group.id}"]`
        );

        groupButton?.setAttribute("aria-expanded", "true");
    }

    activeButton.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

function setActiveExternalTopic(noteId) {
    document.querySelectorAll("[data-note]").forEach(button => {
        button.classList.toggle(
            "active",
            button.getAttribute("data-note") === noteId
        );
    });
}

/* =========================================
   NAVIGATION STATE
========================================= */

function updateNavigation() {
    const total = topics.length;

    if (prevBtn) {
        prevBtn.disabled = currentIndex <= 0;
    }

    if (nextBtn) {
        nextBtn.disabled = currentIndex >= total - 1;
    }

    if (progressText) {
        progressText.textContent =
            `Topic ${currentIndex + 1} of ${total}`;
    }

    if (progressFill) {
        const percentage = total > 0
            ? ((currentIndex + 1) / total) * 100
            : 0;

        progressFill.style.width = `${percentage}%`;
    }
}

/* =========================================
   VIDEO PLAYER HELPERS
========================================= */

function closeVideoPlayer() {
    if (videoPlayer) videoPlayer.hidden = true;
    if (youtubeFrame) youtubeFrame.src = "";
}

/* =========================================
   HTML ESCAPE
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

/* =========================================
   RENDER NORMAL DS NOTES
========================================= */

function renderTopic(index) {
    if (!Array.isArray(topics) || topics.length === 0) {
        notesPanel.innerHTML = `
            <div class="notes-loading-placeholder">
                <div class="loading-icon">📘</div>
                <h2>No notes available</h2>
                <p>Please check your topics array.</p>
            </div>
        `;
        return;
    }

    if (index < 0 || index >= topics.length) return;

    arrayLoadToken++;
    linkedListLoadToken++;

    currentIndex = index;
    currentView = "notes";

    const topic = topics[currentIndex];

    notesPanel.hidden = false;
    videosPanel.hidden = true;
    pageNavigation.hidden = false;
    searchResults.hidden = true;

    notesPanel.innerHTML = `
        <div class="notes-topic-heading">
            <div class="welcome-badge">
                <span class="badge-dot"></span>
                DATA STRUCTURES NOTES
            </div>

            <h1>${escapeHTML(topic.title)}</h1>
        </div>

        <div class="notes-topic-content">
            ${topic.content}
        </div>
    `;

    setActiveTopic(currentIndex);
    updateNavigation();

    if (searchInput) searchInput.value = "";

    closeVideoPlayer();

    if (isMobileView()) closeSidebar();
}

/* =========================================
   PREVIOUS / NEXT BUTTONS
========================================= */

prevBtn?.addEventListener("click", () => {
    if (currentIndex > 0) {
        renderTopic(currentIndex - 1);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
});

nextBtn?.addEventListener("click", () => {
    if (currentIndex < topics.length - 1) {
        renderTopic(currentIndex + 1);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
});

/* =========================================
   ARRAY TOPIC CONFIGURATION
========================================= */

const externalTopicLinks = {
    "array-all": {
        title: "Array",
        all: true
    },

    "array-intro": {
        title: "Introduction to Array",
        section: '[data-array-topic="array-intro"]'
    },

    "array-types": {
        title: "Types of Array",
        section: '[data-array-topic="array-types"]'
    },

    "array-access": {
        title: "Array Index and Accessing Elements",
        section: '[data-array-topic="array-access"]'
    },

    "array-insert": {
        title: "Insertion",
        section: "#array-insertion",
        parent: true
    },

    "array-delete": {
        title: "Deletion",
        section: "#array-deletion",
        parent: true
    },

    "array-search": {
        title: "Searching",
        section: "#array-searching",
        parent: true
    },

    "array-sort": {
        title: "Sorting an Array",
        section: '[data-array-topic="array-sort"]'
    },

    "array-pros": {
        title: "Advantages of Array",
        section: '[data-array-topic="array-pros"]'
    }
};

/* =========================================
   LINKED LIST TOPIC CONFIGURATION
========================================= */

const linkedListTopicLinks = {
    "linked-intro": "#intro",
    "linked-types": "#types",
    "linked-insert": "#operations",
    "linked-delete": "#operations",
    "linked-traverse": "#algorithms"
};

/* =========================================
   LOAD EXTERNAL CSS
========================================= */

async function loadScopedStyles({
    url,
    styleId,
    scopeClass,
    extraCSS = ""
}) {
    if (document.getElementById(styleId)) return;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(
            `CSS file not found: ${url} (${response.status})`
        );
    }

    let css = await response.text();

    const importMatch = css.match(
        /@import\s+url\((['"]?)(.*?)\1\)\s*;/i
    );

    if (importMatch) {
        const fontLink = document.createElement("link");
        fontLink.rel = "stylesheet";
        fontLink.href = importMatch[2];
        document.head.appendChild(fontLink);

        css = css.replace(importMatch[0], "");
    }

    const style = document.createElement("style");
    style.id = styleId;

    style.textContent = `
        @scope (.${scopeClass}) {
            ${css}
        }

        ${extraCSS}
    `;

    document.head.appendChild(style);
}

/* =========================================
   LOAD ARRAY CSS
========================================= */

async function loadArrayStyles() {
    if (arrayStylesLoaded) return;

    await loadScopedStyles({
        url: FILE_PATHS.arrayCSS,
        styleId: "arrayNotesScopedStyles",
        scopeClass: "array-notes-scope",
        extraCSS: `
            .array-notes-scope .layout {
                grid-template-columns: minmax(0, 1fr);
                width: 100%;
            }
        `
    });

    arrayStylesLoaded = true;
}

/* =========================================
   LOAD ARRAY JAVASCRIPT
========================================= */

async function loadArrayScript() {
    if (arrayScriptLoaded) return;

    await new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src = FILE_PATHS.arrayJS;

        script.onload = () => {
            arrayScriptLoaded = true;
            resolve();
        };

        script.onerror = () => {
            reject(
                new Error(
                    `Array JS file not found: ${FILE_PATHS.arrayJS}`
                )
            );
        };

        document.body.appendChild(script);
    });
}

/* =========================================
   EXTRACT ARRAY CONTENT
========================================= */

function extractArrayContent(parsed, topic) {
    if (topic.all) {
        const hero = parsed.querySelector(".hero");
        const layout = parsed.querySelector(".layout");

        if (!layout) {
            throw new Error(
                "Array layout was not found in ds-array.html."
            );
        }

        const layoutCopy = layout.cloneNode(true);

        layoutCopy.querySelector(".side")?.remove();

        return `
            ${hero ? hero.outerHTML : ""}
            ${layoutCopy.outerHTML}
        `;
    }

    const selectedElement = parsed.querySelector(topic.section);

    if (!selectedElement) {
        throw new Error(
            `Array section not found: ${topic.title}`
        );
    }

    if (topic.parent) {
        const parentSection =
            selectedElement.closest("section");

        if (parentSection) {
            return parentSection.outerHTML;
        }

        let content = selectedElement.outerHTML;
        let element = selectedElement.nextElementSibling;

        const headingLevel = /^H[1-6]$/.test(
            selectedElement.tagName
        )
            ? Number(selectedElement.tagName.substring(1))
            : 6;

        while (element) {
            if (
                /^H[1-6]$/.test(element.tagName) &&
                Number(element.tagName.substring(1)) <= headingLevel
            ) {
                break;
            }

            content += element.outerHTML;
            element = element.nextElementSibling;
        }

        return content;
    }

    return selectedElement.outerHTML;
}

/* =========================================
   LOAD ARRAY NOTES IN SAME DS PAGE
========================================= */

async function loadExternalTopic(noteId) {
    const topic = externalTopicLinks[noteId];

    if (!topic) return false;

    const thisLoad = ++arrayLoadToken;

    linkedListLoadToken++;

    currentView = "notes";

    notesPanel.hidden = false;
    videosPanel.hidden = true;
    searchResults.hidden = true;
    pageNavigation.hidden = true;

    notesPanel.innerHTML = `
        <div class="notes-loading-placeholder">
            <div class="loading-icon">📘</div>
            <h2>Loading Array Notes...</h2>
        </div>
    `;

    try {
        await loadArrayStyles();

        if (thisLoad !== arrayLoadToken) return true;

        const response = await fetch(FILE_PATHS.arrayHTML);

        if (!response.ok) {
            throw new Error(
                `Array HTML file not found: ${FILE_PATHS.arrayHTML} (${response.status})`
            );
        }

        const htmlText = await response.text();

        const parsed = new DOMParser().parseFromString(
            htmlText,
            "text/html"
        );

        const contentHTML = extractArrayContent(
            parsed,
            topic
        );

        if (thisLoad !== arrayLoadToken) return true;

        notesPanel.innerHTML = `
            <div class="array-notes-scope">
                ${contentHTML}
            </div>
        `;

        await loadArrayScript();

        if (thisLoad !== arrayLoadToken) return true;

        setActiveExternalTopic(noteId);

        if (searchInput) searchInput.value = "";

        closeVideoPlayer();

        if (typeof window.initArrayNotes === "function") {
            window.initArrayNotes();
        }

        if (isMobileView()) closeSidebar();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        return true;

    } catch (error) {
        if (thisLoad !== arrayLoadToken) return true;

        console.error("Array Notes Error:", error);

        notesPanel.innerHTML = `
            <div class="notes-loading-placeholder">
                <div class="loading-icon">⚠️</div>
                <h2>Unable to load Array Notes</h2>
                <p>${escapeHTML(error.message)}</p>
                <p>Please check the Array HTML, CSS and JS file paths.</p>
            </div>
        `;

        return true;
    }
}

/* =========================================
   LOAD LINKED LIST CSS
========================================= */

async function loadLinkedListStyles() {
    if (linkedListStylesLoaded) return;

    await loadScopedStyles({
        url: FILE_PATHS.linkedListCSS,
        styleId: "linkedListScopedStyles",
        scopeClass: "linked-list-notes-scope",
        extraCSS: `
            .linked-list-notes-scope .page-shell {
                width: 100%;
                max-width: 100%;
                margin: 0;
                padding: 20px;
            }

            .linked-list-notes-scope .content-layout {
                display: block;
            }

            .linked-list-notes-scope .contents-card {
                display: none;
            }

            .linked-list-notes-scope .notes-content {
                width: 100%;
                max-width: 100%;
            }
        `
    });

    linkedListStylesLoaded = true;
}

/* =========================================
   LOAD LINKED LIST JAVASCRIPT
   The Linked List script supplied earlier is
   a self-running IIFE, not an initializer.
========================================= */

async function runLinkedListScript() {
    return new Promise((resolve, reject) => {
        const oldScript = document.getElementById(
            "linkedListRuntimeScript"
        );

        oldScript?.remove();

        const script = document.createElement("script");

        script.id = "linkedListRuntimeScript";
        script.src = FILE_PATHS.linkedListJS;

        script.onload = () => resolve();

        script.onerror = () => {
            reject(
                new Error(
                    `Linked List JS file not found: ${FILE_PATHS.linkedListJS}`
                )
            );
        };

        document.body.appendChild(script);
    });
}

/* =========================================
   LOAD LINKED LIST NOTES IN SAME DS PAGE
========================================= */

async function loadLinkedListTopic(noteId) {
    const sectionSelector = linkedListTopicLinks[noteId];

    if (!sectionSelector) return false;

    const thisLoad = ++linkedListLoadToken;

    arrayLoadToken++;

    currentView = "notes";

    notesPanel.hidden = false;
    videosPanel.hidden = true;
    searchResults.hidden = true;
    pageNavigation.hidden = true;

    notesPanel.innerHTML = `
        <div class="notes-loading-placeholder">
            <div class="loading-icon">📘</div>
            <h2>Loading Linked List Notes...</h2>
        </div>
    `;

    try {
        await loadLinkedListStyles();

        if (thisLoad !== linkedListLoadToken) return true;

        const response = await fetch(FILE_PATHS.linkedListHTML);

        if (!response.ok) {
            throw new Error(
                `Linked List HTML file not found: ${FILE_PATHS.linkedListHTML} (${response.status})`
            );
        }

        const html = await response.text();

        const parsed = new DOMParser().parseFromString(
            html,
            "text/html"
        );

        const hero = parsed.querySelector(".hero");
        const article = parsed.querySelector(".notes-content");

        if (!article) {
            throw new Error(
                "Linked List .notes-content was not found."
            );
        }

        if (thisLoad !== linkedListLoadToken) return true;

        notesPanel.innerHTML = `
            <div class="linked-list-notes-scope">
                <div class="page-shell">
                    ${hero ? hero.outerHTML : ""}

                    <div class="content-layout">
                        ${article.outerHTML}
                    </div>
                </div>
            </div>
        `;

        setActiveExternalTopic(noteId);

        if (searchInput) searchInput.value = "";

        closeVideoPlayer();

        if (isMobileView()) closeSidebar();

        await runLinkedListScript();

        if (thisLoad !== linkedListLoadToken) return true;

        requestAnimationFrame(() => {
            const target = notesPanel.querySelector(sectionSelector);

            target?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        return true;

    } catch (error) {
        if (thisLoad !== linkedListLoadToken) return true;

        console.error("Linked List Notes Error:", error);

        notesPanel.innerHTML = `
            <div class="notes-loading-placeholder">
                <div class="loading-icon">⚠️</div>
                <h2>Unable to load Linked List Notes</h2>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

        return true;
    }
}

/* =========================================
   SIDEBAR TOPIC BUTTONS
========================================= */

document.querySelectorAll("[data-note]").forEach(button => {
    button.addEventListener("click", async () => {
        const noteId = button.getAttribute("data-note");

        if (await loadLinkedListTopic(noteId)) return;

        if (await loadExternalTopic(noteId)) return;

        arrayLoadToken++;
        linkedListLoadToken++;

        const index = getTopicIndexById(noteId);

        if (index !== -1) {
            renderTopic(index);
        }
    });
});

/* =========================================
   SEARCH TOPICS
========================================= */

function showSearchResults(query) {
    const normalizedQuery = query.toLowerCase().trim();

    if (!normalizedQuery) {
        searchResults.hidden = true;
        renderTopic(currentIndex);
        return;
    }

    const matches = topics
        .map((topic, index) => ({
            topic,
            index
        }))
        .filter(item => {
            const titleMatch =
                item.topic.title.toLowerCase().includes(normalizedQuery);

            const contentText = item.topic.content
                .replace(/<[^>]*>/g, " ")
                .toLowerCase();

            return titleMatch ||
                contentText.includes(normalizedQuery);
        });

    notesPanel.hidden = true;
    videosPanel.hidden = true;
    pageNavigation.hidden = true;
    searchResults.hidden = false;

    if (matches.length === 0) {
        searchResults.innerHTML = `
            <h2>No topics found</h2>
            <p>Try another keyword, such as Array, Stack, Queue or Tree.</p>
        `;
        return;
    }

    searchResults.innerHTML = `
        <h2>Search Results</h2>
        <p>Found ${matches.length} matching topic(s).</p>

        ${matches.map(item => `
            <button
                type="button"
                class="topic-result-card"
                data-result-index="${item.index}"
            >
                <span class="topic-result-icon">📘</span>

                <span class="topic-result-info">
                    <strong>${escapeHTML(item.topic.title)}</strong>
                    <small>Open topic notes</small>
                </span>

                <span class="topic-result-arrow">→</span>
            </button>
        `).join("")}
    `;

    searchResults
        .querySelectorAll("[data-result-index]")
        .forEach(button => {
            button.addEventListener("click", () => {
                const index = Number(
                    button.getAttribute("data-result-index")
                );

                renderTopic(index);
            });
        });
}

searchInput?.addEventListener("input", event => {
    showSearchResults(event.target.value);
});

/* =========================================
   KEYBOARD SHORTCUTS
========================================= */

document.addEventListener("keydown", event => {
    const activeElement = document.activeElement;

    const typing = activeElement && (
        activeElement.tagName === "INPUT" ||
        activeElement.tagName === "TEXTAREA" ||
        activeElement.isContentEditable
    );

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {
        event.preventDefault();
        searchInput?.focus();
        return;
    }

    if (typing || currentView !== "notes") return;

    if (
        event.key === "ArrowRight" &&
        currentIndex < topics.length - 1
    ) {
        renderTopic(currentIndex + 1);
    }

    if (
        event.key === "ArrowLeft" &&
        currentIndex > 0
    ) {
        renderTopic(currentIndex - 1);
    }

    if (event.key === "Escape") {
        closeSidebar();
    }
});

/* =========================================
   VIDEO PLAYER
========================================= */

function openVideoPlayer(video) {
    if (!video) return;

    if (!video.videoId) {
        const searchURL =
            "https://www.youtube.com/results?search_query=" +
            encodeURIComponent(video.search || video.title);

        window.open(
            searchURL,
            "_blank",
            "noopener,noreferrer"
        );

        return;
    }

    if (!videoTitle || !youtubeFrame || !videoPlayer) return;

    videoTitle.textContent = video.title;

    youtubeFrame.src =
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(video.videoId) +
        "?autoplay=1&rel=0";

    videoPlayer.hidden = false;

    videoPlayer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

/* =========================================
   RENDER VIDEO CARDS
========================================= */

function renderVideoCards() {
    if (!videoGrid) return;

    videoGrid.innerHTML = mainTopicVideos.map((video, index) => {
        const initial = escapeHTML(
            video.title.substring(0, 2).toUpperCase()
        );

        const thumbnail = video.videoId
            ? `
                <img
                    src="https://img.youtube.com/vi/${encodeURIComponent(video.videoId)}/hqdefault.jpg"
                    alt="${escapeHTML(video.title)} video thumbnail"
                    loading="lazy"
                >
            `
            : `
                <span class="video-placeholder">${initial}</span>
            `;

        return `
            <article class="video-card">

                <button
                    type="button"
                    class="video-thumbnail"
                    data-video-index="${index}"
                    aria-label="Watch ${escapeHTML(video.title)} video"
                >
                    ${thumbnail}
                    <span class="play-icon">▶</span>
                </button>

                <div class="video-card-content">
                    <h3>${escapeHTML(video.title)}</h3>
                    <p>${escapeHTML(video.description)}</p>

                    <span class="video-card-tag">
                        DATA STRUCTURES
                    </span>
                </div>

            </article>
        `;
    }).join("");

    videoGrid
        .querySelectorAll("[data-video-index]")
        .forEach(button => {
            button.addEventListener("click", () => {
                const index = Number(
                    button.getAttribute("data-video-index")
                );

                openVideoPlayer(mainTopicVideos[index]);
            });
        });
}

/* =========================================
   OPEN VIDEO LIBRARY
========================================= */

videosMenuBtn?.addEventListener("click", () => {
    arrayLoadToken++;
    linkedListLoadToken++;

    currentView = "videos";

    notesPanel.hidden = true;
    videosPanel.hidden = false;
    searchResults.hidden = true;
    pageNavigation.hidden = true;

    document.querySelectorAll("[data-note]").forEach(button => {
        button.classList.remove("active");
    });

    renderVideoCards();

    if (isMobileView()) closeSidebar();

    videosPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

/* =========================================
   BACK TO NOTES
========================================= */

backToNotesBtn?.addEventListener("click", () => {
    arrayLoadToken++;
    linkedListLoadToken++;

    renderTopic(currentIndex);

    notesPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

/* =========================================
   CLOSE VIDEO
========================================= */

closePlayerBtn?.addEventListener("click", closeVideoPlayer);

/* =========================================
   INITIALIZE PAGE
========================================= */

if (Array.isArray(topics) && topics.length > 0) {
    renderTopic(0);
} else if (notesPanel) {
    notesPanel.innerHTML = `
        <div class="notes-loading-placeholder">
            <div class="loading-icon">⚠️</div>
            <h2>Topics could not be loaded</h2>
            <p>Check the topics array in ds-notes.js.</p>
        </div>
    `;
}

renderVideoCards();

console.log(
    "StudySpark AI Data Structures page initialized."
);