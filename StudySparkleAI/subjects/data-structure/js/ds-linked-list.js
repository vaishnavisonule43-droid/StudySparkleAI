/* =========================================
   STUDYSPARK AI — LINKED LIST NOTES
   Dynamic Initializer for DS Notes Page
========================================= */

(function () {
    "use strict";

    let cleanupLinkedListNotes = null;

    window.initLinkedListNotes = function (root) {
        if (!root) return;

        // Clean up previous initialization.
        if (cleanupLinkedListNotes) {
            cleanupLinkedListNotes();
        }

        const controller = new AbortController();
        const signal = controller.signal;

        const $ = (selector) => root.querySelector(selector);
        const $$ = (selector) => [...root.querySelectorAll(selector)];

        let sectionObserver = null;
        let animationToken = 0;

        /* =========================================
           1. READING PROGRESS
        ========================================= */

        const progressLine = $("#readingProgress");
        const readPercent = $("#readPercent");
        const readBar = $("#readBar");

        function updateReadingProgress() {
            const rect = root.getBoundingClientRect();
            const totalHeight = root.scrollHeight;

            const visibleHeight = Math.max(
                0,
                Math.min(window.innerHeight, rect.bottom) -
                Math.max(0, rect.top)
            );

            const progress = totalHeight > 0
                ? Math.min(
                    100,
                    Math.max(
                        0,
                        ((window.scrollY - (window.scrollY + rect.top)) /
                            Math.max(1, totalHeight - visibleHeight)) * 100
                    )
                )
                : 0;

            if (progressLine) {
                progressLine.style.width = `${progress}%`;
            }

            if (readPercent) {
                readPercent.textContent = `${Math.round(progress)}%`;
            }

            if (readBar) {
                readBar.style.width = `${progress}%`;
            }
        }

        window.addEventListener("scroll", updateReadingProgress, {
            passive: true,
            signal
        });

        window.addEventListener("resize", updateReadingProgress, {
            signal
        });

        /* =========================================
           2. ACTIVE TABLE OF CONTENTS
        ========================================= */

        const navLinks = $$("#contentsNav a");
        const sections = $$(".note-section");

        if ("IntersectionObserver" in window && sections.length) {
            sectionObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;

                        navLinks.forEach((link) => {
                            const active =
                                link.getAttribute("href") ===
                                `#${entry.target.id}`;

                            link.classList.toggle("active", active);

                            link.setAttribute(
                                "aria-current",
                                active ? "location" : "false"
                            );
                        });
                    });
                },
                {
                    rootMargin: "-22% 0px -65% 0px",
                    threshold: 0
                }
            );

            sections.forEach((section) => {
                sectionObserver.observe(section);
            });
        }

        /* =========================================
           3. BACK TO TOP
        ========================================= */

        const topButton = $("#backToTop");

        topButton?.addEventListener("click", () => {
            root.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, { signal });

        /* =========================================
           4. MOTION TOGGLE
        ========================================= */

        const motionToggle = $("#motionToggle");

        motionToggle?.addEventListener("click", () => {
            const motionOff = root.classList.toggle("motion-off");

            motionToggle.textContent = motionOff
                ? "Motion: Off"
                : "Motion: On";

            motionToggle.setAttribute(
                "aria-pressed",
                String(motionOff)
            );
        }, { signal });

        /* =========================================
           5. COPY CODE BUTTONS
        ========================================= */

        async function copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }

            const helper = document.createElement("textarea");

            helper.value = text;
            helper.setAttribute("readonly", "");
            helper.style.position = "fixed";
            helper.style.left = "-9999px";

            document.body.appendChild(helper);

            helper.select();
            helper.setSelectionRange(0, helper.value.length);

            let copied = false;

            try {
                copied = document.execCommand("copy");
            } catch (error) {
                copied = false;
            }

            helper.remove();

            return copied;
        }

        $$(".copy-btn").forEach((button) => {
            button.addEventListener("click", async () => {
                const text = button.dataset.copy || "";
                const oldText = button.textContent;

                if (!text.trim()) {
                    button.textContent = "No code!";

                    window.setTimeout(() => {
                        button.textContent = oldText;
                    }, 1400);

                    return;
                }

                try {
                    const copied = await copyText(text);

                    button.textContent = copied
                        ? "Copied!"
                        : "Copy failed";
                } catch (error) {
                    button.textContent = "Copy failed";
                }

                window.setTimeout(() => {
                    button.textContent = oldText;
                }, 1400);
            }, { signal });
        });

        /* =========================================
           6. LINKED LIST TYPES CONFIGURATION
        ========================================= */

        const typeConfig = {
            singly: {
                label: "TYPE 01",
                title: "Singly Linked List",
                description:
                    "Each node points to the next node. The final node points to NULL.",
                facts: [
                    "One next pointer",
                    "Forward traversal",
                    "Last next = NULL"
                ],
                links: ["next"],
                circular: false,
                doubly: false
            },

            doubly: {
                label: "TYPE 02",
                title: "Doubly Linked List",
                description:
                    "Each node points forward and backward, so traversal works in both directions.",
                facts: [
                    "prev + next pointers",
                    "Forward and backward",
                    "Extra pointer memory"
                ],
                links: ["prev", "next"],
                circular: false,
                doubly: true
            },

            circularSingly: {
                label: "TYPE 03",
                title: "Circular Singly Linked List",
                description:
                    "The final node links back to the first node, creating a loop instead of ending at NULL.",
                facts: [
                    "One next pointer",
                    "Tail next = head",
                    "Loop until head repeats"
                ],
                links: ["next"],
                circular: true,
                doubly: false
            },

            circularDoubly: {
                label: "TYPE 04",
                title: "Circular Doubly Linked List",
                description:
                    "The next and previous links form a circle in both directions.",
                facts: [
                    "prev + next pointers",
                    "Tail next = head",
                    "Head prev = tail"
                ],
                links: ["prev", "next"],
                circular: true,
                doubly: true
            }
        };

        const typeVisual = $("#typeVisual");
        const typeTitle = $("#typeTitle");
        const typeLabel = $("#typeLabel");
        const typeDescription = $("#typeDescription");
        const typeFacts = $("#typeFacts");

        /* =========================================
           7. TYPE VISUALIZER
        ========================================= */

        function makeArrow(text, backward = false) {
            const arrow = document.createElement("span");

            arrow.className =
                `type-arrow${backward ? " backward" : ""}`;

            arrow.textContent = text;
            arrow.setAttribute("aria-hidden", "true");

            return arrow;
        }

        function renderType(type) {
            const config = typeConfig[type] || typeConfig.singly;

            if (typeTitle) typeTitle.textContent = config.title;
            if (typeLabel) typeLabel.textContent = config.label;

            if (typeDescription) {
                typeDescription.textContent = config.description;
            }

            if (typeFacts) {
                typeFacts.replaceChildren();

                config.facts.forEach((fact) => {
                    const chip = document.createElement("span");
                    chip.textContent = fact;
                    typeFacts.appendChild(chip);
                });
            }

            if (!typeVisual) return;

            typeVisual.replaceChildren();

            const fragment = document.createDocumentFragment();

            const start = document.createElement("span");

            start.className = "type-null";

            start.textContent = config.doubly
                ? (config.circular ? "↶ loop" : "NULL")
                : "HEAD →";

            fragment.appendChild(start);

            if (config.doubly) {
                fragment.appendChild(makeArrow("↔", true));
            }

            [10, 20, 30].forEach((value, index) => {
                const node = document.createElement("div");

                node.className = "type-node";
                node.style.animationDelay = `${index * 100}ms`;

                const data = document.createElement("span");

                data.className = "type-data";
                data.textContent = value;

                node.appendChild(data);

                config.links.forEach((linkName) => {
                    const link = document.createElement("span");

                    link.className = "type-link";
                    link.textContent = linkName;

                    node.appendChild(link);
                });

                fragment.appendChild(node);

                if (index < 2) {
                    fragment.appendChild(
                        makeArrow(
                            config.doubly ? "↔" : "→",
                            config.doubly
                        )
                    );
                }
            });

            if (config.circular) {
                const loop = document.createElement("div");

                loop.className = "type-loop";
                loop.setAttribute("aria-hidden", "true");

                fragment.appendChild(loop);

                const loopTag = document.createElement("span");

                loopTag.className = "type-null";
                loopTag.textContent = "last ↻ head";

                fragment.appendChild(loopTag);
            } else {
                fragment.appendChild(makeArrow("→"));

                const nullTag = document.createElement("span");

                nullTag.className = "type-null";
                nullTag.textContent = "NULL";

                fragment.appendChild(nullTag);
            }

            typeVisual.appendChild(fragment);
        }

        $$(".type-tab").forEach((tab) => {
            tab.addEventListener("click", () => {
                $$(".type-tab").forEach((item) => {
                    const active = item === tab;

                    item.classList.toggle("active", active);

                    item.setAttribute(
                        "aria-selected",
                        String(active)
                    );
                });

                renderType(tab.dataset.type);
            }, { signal });
        });

        renderType("singly");

        /* =========================================
           8. SIMULATOR ELEMENTS
        ========================================= */

        const listElement = $("#simList");
        const nodeValueInput = $("#nodeValue");
        const nodeCount = $("#nodeCount");
        const emptyMessage = $("#emptyMessage");
        const simMessage = $("#simMessage");

        const addEndBtn = $("#addEndBtn");
        const addStartBtn = $("#addStartBtn");
        const deleteStartBtn = $("#deleteStartBtn");
        const deleteEndBtn = $("#deleteEndBtn");
        const searchBtn = $("#searchBtn");
        const updateBtn = $("#updateBtn");
        const traverseBtn = $("#traverseBtn");
        const resetBtn = $("#resetBtn");

        let values = [10, 20, 30, 40];
        let selectedIndex = null;

        /* =========================================
           9. SIMULATOR HELPERS
        ========================================= */

        function showMessage(message) {
            if (simMessage) {
                simMessage.textContent = message;
            }
        }

        function stopTraversal() {
            animationToken++;
        }

        /* =========================================
           10. RENDER LINKED LIST
        ========================================= */

        function renderList(visitIndex = null) {
            if (!listElement) return;

            if (
                selectedIndex !== null &&
                (selectedIndex < 0 ||
                    selectedIndex >= values.length)
            ) {
                selectedIndex = null;
            }

            listElement.replaceChildren();

            const fragment = document.createDocumentFragment();

            values.forEach((value, index) => {
                const item = document.createElement("div");

                item.className = "sim-node";
                item.style.animationDelay =
                    `${Math.min(index * 45, 300)}ms`;

                const box = document.createElement("button");

                box.type = "button";
                box.className = "sim-node-box";

                if (selectedIndex === index) {
                    box.classList.add("selected");
                }

                if (visitIndex === index) {
                    box.classList.add("visiting");
                }

                box.setAttribute(
                    "aria-label",
                    `Select node ${value} at position ${index + 1}`
                );

                const strong = document.createElement("strong");
                strong.textContent = value;

                const small = document.createElement("small");
                small.textContent = `NODE ${index + 1}`;

                box.append(strong, small);

                box.addEventListener("click", () => {
                    stopTraversal();

                    selectedIndex = index;

                    renderList();

                    showMessage(
                        `Selected node ${value} at position ${index + 1}. Enter a new value and choose Update selected to change it.`
                    );
                }, { signal });

                item.appendChild(box);

                const arrow = document.createElement("span");

                arrow.className = "sim-arrow";

                arrow.textContent =
                    index === values.length - 1
                        ? "→ NULL"
                        : "→";

                item.appendChild(arrow);

                fragment.appendChild(item);
            });

            listElement.appendChild(fragment);

            if (nodeCount) {
                nodeCount.textContent = values.length;
            }

            if (emptyMessage) {
                emptyMessage.hidden = values.length !== 0;
            }

            listElement.hidden = values.length === 0;
        }

        /* =========================================
           11. INPUT VALIDATION
        ========================================= */

        function getInputValue() {
            if (!nodeValueInput) {
                showMessage("Input field not found.");
                return null;
            }

            const input = nodeValueInput.value.trim();

            if (input === "") {
                showMessage("Please enter an integer value first.");
                nodeValueInput.focus();
                return null;
            }

            const value = Number(input);

            if (!Number.isSafeInteger(value)) {
                showMessage(
                    "Please enter a valid whole number, such as 25."
                );

                nodeValueInput.focus();
                return null;
            }

            return value;
        }

        /* =========================================
           12. INSERT AT END
        ========================================= */

        addEndBtn?.addEventListener("click", () => {
            const value = getInputValue();

            if (value === null) return;

            stopTraversal();

            values.push(value);
            selectedIndex = values.length - 1;

            renderList();

            showMessage(
                `Node ${value} inserted at the end.`
            );
        }, { signal });

        /* =========================================
           13. INSERT AT BEGINNING
        ========================================= */

        addStartBtn?.addEventListener("click", () => {
            const value = getInputValue();

            if (value === null) return;

            stopTraversal();

            values.unshift(value);
            selectedIndex = 0;

            renderList();

            showMessage(
                `Node ${value} inserted at the beginning.`
            );
        }, { signal });

        /* =========================================
           14. DELETE FROM BEGINNING
        ========================================= */

        deleteStartBtn?.addEventListener("click", () => {
            stopTraversal();

            if (values.length === 0) {
                showMessage("The list is already empty.");
                return;
            }

            const removed = values.shift();

            selectedIndex = null;

            renderList();

            showMessage(
                `Deleted first node (${removed}). ${
                    values.length
                        ? `Head now points to ${values[0]}.`
                        : "The list is empty."
                }`
            );
        }, { signal });

        /* =========================================
           15. DELETE FROM END
        ========================================= */

        deleteEndBtn?.addEventListener("click", () => {
            stopTraversal();

            if (values.length === 0) {
                showMessage("The list is already empty.");
                return;
            }

            const removed = values.pop();

            selectedIndex = null;

            renderList();

            showMessage(
                `Deleted last node (${removed}). ${
                    values.length
                        ? `Node ${values[values.length - 1]} now points to NULL.`
                        : "The list is now empty."
                }`
            );
        }, { signal });

        /* =========================================
           16. SEARCH NODE
        ========================================= */

        searchBtn?.addEventListener("click", () => {
            const key = getInputValue();

            if (key === null) return;

            stopTraversal();

            const foundIndex = values.indexOf(key);

            if (foundIndex === -1) {
                selectedIndex = null;

                renderList();

                showMessage(
                    `Value ${key} was not found in the list.`
                );

                return;
            }

            selectedIndex = foundIndex;

            renderList(foundIndex);

            showMessage(
                `Found ${key} at position ${foundIndex + 1}.`
            );
        }, { signal });

        /* =========================================
           17. UPDATE SELECTED NODE
        ========================================= */

        updateBtn?.addEventListener("click", () => {
            const value = getInputValue();

            if (value === null) return;

            stopTraversal();

            if (
                selectedIndex === null ||
                selectedIndex < 0 ||
                selectedIndex >= values.length
            ) {
                showMessage(
                    "First click a node to select it, then enter the new value."
                );

                return;
            }

            const oldValue = values[selectedIndex];

            values[selectedIndex] = value;

            const updatedIndex = selectedIndex;

            renderList(updatedIndex);

            showMessage(
                `Updated node value from ${oldValue} to ${value} at position ${updatedIndex + 1}.`
            );
        }, { signal });

        /* =========================================
           18. TRAVERSE LINKED LIST
        ========================================= */

        traverseBtn?.addEventListener("click", async () => {
            stopTraversal();

            const token = animationToken;

            if (values.length === 0) {
                showMessage(
                    "The list is empty. Add nodes before traversing."
                );

                return;
            }

            selectedIndex = null;

            renderList();

            showMessage("Traversal started at HEAD...");

            const totalNodes = values.length;

            for (let i = 0; i < totalNodes; i++) {
                if (token !== animationToken) return;

                renderList(i);

                showMessage(
                    `Visiting node ${values[i]} at position ${i + 1}...`
                );

                await new Promise((resolve) => {
                    window.setTimeout(resolve, 650);
                });
            }

            if (token !== animationToken) return;

            renderList();

            showMessage(
                `Traversal complete. Visited ${totalNodes} node(s), then reached NULL.`
            );
        }, { signal });

        /* =========================================
           19. RESET LINKED LIST
        ========================================= */

        resetBtn?.addEventListener("click", () => {
            stopTraversal();

            values = [10, 20, 30, 40];
            selectedIndex = null;

            if (nodeValueInput) {
                nodeValueInput.value = "";
            }

            renderList();

            showMessage(
                "List reset to 10 → 20 → 30 → 40 → NULL."
            );
        }, { signal });

        /* =========================================
           20. INITIALIZE SIMULATOR
        ========================================= */

        renderList();
        updateReadingProgress();

        /* =========================================
           21. CLEANUP
        ========================================= */

        cleanupLinkedListNotes = function () {
            controller.abort();

            if (sectionObserver) {
                sectionObserver.disconnect();
            }

            stopTraversal();
        };

        return cleanupLinkedListNotes;
    };
})();