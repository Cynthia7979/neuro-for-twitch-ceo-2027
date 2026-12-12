// -- Force Light Mode ---

function forceLightMode() {
    const root = document.documentElement;
    if (root.classList.contains("tw-root--theme-dark")) {
        root.classList.replace("tw-root--theme-dark", "tw-root--theme-light");
    }
}

forceLightMode();

// Enforce whenever the HTML class list changes.
const themeObserver = new MutationObserver(forceLightMode);

themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"]
});

// -- Zalgo Text ---------
const INTENSITY = 5;

const MARKS = {
    above: [
        "\u0300", "\u0301", "\u0302", "\u0303",
        "\u0304", "\u0305", "\u0306", "\u0307",
        "\u0308", "\u0309", "\u030A", "\u030B",
        "\u030C", "\u030D", "\u030E", "\u030F"
    ],
    middle: [
        "\u0334", "\u0335", "\u0336",
        "\u0337", "\u0338"
    ],
    below: [
        "\u0316", "\u0317", "\u0318", "\u0319",
        "\u0323", "\u0324", "\u0325", "\u0326",
        "\u0329", "\u032A", "\u032B", "\u032C",
        "\u032D", "\u032E", "\u032F", "\u0330"
    ]
};

const pool = Object.values(MARKS).flat();
const processed = new WeakMap();

const EXCLUDED = [
    "script", "style", "noscript",
    "textarea", "input", "code", "pre",
    "[contenteditable]", "[hidden]"
].join(", ");

function zalgofy(text) {
    return Array.from(text, char => {
        if (!/[\p{L}\p{N}]/u.test(char)) {
            return char;
        }

        const count = 1 + Math.floor(
            Math.random() * INTENSITY
        );

        let result = char;

        for (let i = 0; i < count; i++) {
            result += pool[
                Math.floor(Math.random() * pool.length)
            ];
        }

        return result;
    }).join("");
}

function processTextNode(node) {
    const parent = node.parentElement;

    if (!parent || parent.closest(EXCLUDED)) return;
    if (!node.nodeValue.trim()) return;

    // Prevent repeated corruption of unchanged text.
    if (processed.get(node) === node.nodeValue) return;

    const transformed = zalgofy(node.nodeValue);

    processed.set(node, transformed);

    if (node.nodeValue !== transformed) {
        node.nodeValue = transformed;
    }
}

function processTree(root) {
    if (root.nodeType === Node.TEXT_NODE) {
        processTextNode(root);
        return;
    }

    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT
    );

    let node;

    while ((node = walker.nextNode())) {
        processTextNode(node);
    }
}

// Transform existing page content.
processTree(document.body);

// Transform dynamically generated content.
const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
        if (mutation.type === "characterData") {
            processTextNode(mutation.target);
        }

        for (const node of mutation.addedNodes) {
            processTree(node);
        }
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
});
