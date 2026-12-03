
(() => {

    "use strict";

    const translations = {
        "AREA": "エリア",
        "TYPE": "種類",
        "CATEGORY": "種類",
        "ADDRESS": "住所",
        "PHONE": "電話番号",
        "TEL": "電話番号",
        "TRAIN": "電車",
        "BUS": "バス",
        "WALK": "徒歩",
        "CAR": "車",
        "ACCESS": "アクセス",
        "HOURS": "営業時間",
        "OPEN": "営業時間",
        "PRICE": "料金",
        "BUDGET": "予算",
        "CLOSED": "定休日・休業日",
        "PARKING": "駐車場",
        "SEASON": "おすすめ時期",
        "STAY TIME": "滞在時間",
        "CAR FREE": "車なしでの利用",
        "RESERVATION": "予約",
        "CHECK IN": "チェックイン",
        "CHECK-IN": "チェックイン",
        "CHECK OUT": "チェックアウト",
        "CHECK-OUT": "チェックアウト",
        "CHECK_IN": "チェックイン",
        "CHECK_OUT": "チェックアウト"
    };

    const knownLabels = [

        "チェックイン",
        "チェックアウト",
        "宿泊時間の案内",
        "受付時間",
        "営業時間",
        "定休日・休業日",
        "定休日",
        "休業日",
        "宿泊料金",
        "利用料金",
        "入場料金",
        "入場料",
        "料金",
        "予算",
        "駐車場",
        "アクセス",
        "交通アクセス",
        "電話番号",
        "住所",
        "エリア",
        "滞在時間",
        "所要時間",
        "おすすめ時期",
        "予約",
        "設備",
        "電車",
        "バス",
        "徒歩",
        "車",
        "種類",
        "ジャンル",

        ...Object.keys(translations)

    ].sort((a,b) => b.length-a.length);

    const escapedLabels = knownLabels.map(

        label => label.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        )

    );

    const labelPattern = new RegExp(

        "^\\s*(" +
        escapedLabels.join("|") +
        ")\\s*[：:]\\s*",

        "i"

    );

    const detailSelector = [
        ".detail-item",
        ".detail-box",
        ".hotel-detail-item",
        ".restaurant-detail-item"
    ].join(",");

    const metaSelector = [
        ".hotel-card-meta",
        ".restaurant-card-meta",
        ".spot-card-meta",
        ".facility-card-meta",
        ".favorite-card-meta",
        ".meal-card-meta",
        ".accommodation-card-meta",
        ".facility-meta"
    ].join(",");

    function translate(label) {

        const value = label.trim();

        return translations[
            value.toUpperCase()
        ] || value;
    }

    // Keep existing source links and dates.
    // Only remove the label and colon.

    function removePrefix(element,length) {

        const walker = document.createTreeWalker(

            element,
            NodeFilter.SHOW_TEXT

        );

        const nodes = [];

        let node;

        while(node = walker.nextNode()) {
            nodes.push(node);
        }

        let remaining = length;

        for(const text of nodes) {

            if(remaining <= 0) break;

            const size = text.nodeValue.length;

            if(size <= remaining) {

                text.nodeValue = "";
                remaining -= size;

            } else {

                text.nodeValue =
                    text.nodeValue.slice(remaining);

                remaining = 0;
            }
        }
    }

    function convertMeta(element) {

        if(
            element.dataset.fiuConverted === "1" ||
            element.closest(".fiu-grid") ||
            element.closest("[contenteditable]") ||
            element.querySelector(
                "button,input,select,textarea,iframe,form"
            )
        ) {
            return false;
        }

        const text = element.textContent || "";

        const match = text.match(labelPattern);

        if(!match) return false;

        const label = translate(match[1]);

        const heading = document.createElement("strong");

        heading.className = "fiu-label";

        heading.textContent = label;

        const value = document.createElement("div");

        value.className = "fiu-value";

        removePrefix(
            element,
            match[0].length
        );

        // Move existing nodes instead of recreating
        // HTML. Existing links remain intact.

        while(element.firstChild) {

            value.appendChild(
                element.firstChild
            );

        }

        element.appendChild(heading);
        element.appendChild(value);

        element.classList.add("fiu-item");

        if(
            label.includes("料金") ||
            label === "予算"
        ) {

            element.classList.add(
                "fiu-price"
            );

        }

        element.dataset.fiuConverted = "1";

        return true;
    }

    function convertPrice(element) {

        if(
            element.dataset.fiuConverted === "1" ||
            element.closest(".fiu-grid") ||
            element.querySelector("button,input")
        ) {

            return false;
        }

        const text = element.textContent.trim();

        if(!text.includes("円")) {
            return false;
        }

        const label = document.createElement("strong");

        label.className = "fiu-label";
        label.textContent = "宿泊料金";

        const value = document.createElement("div");

        value.className = "fiu-value";

        // Keep existing price information.

        const oldLabel = element.querySelector("small");

        if(
            oldLabel &&
            oldLabel.textContent.trim().toUpperCase()
            === "PRICE"
        ) {

            oldLabel.remove();

        }

        while(element.firstChild) {

            value.appendChild(
                element.firstChild
            );

        }

        element.appendChild(label);
        element.appendChild(value);

        element.classList.add(
            "fiu-item",
            "fiu-price"
        );

        element.dataset.fiuConverted = "1";

        return true;
    }

    function groupCards(parent) {

        if(
            !parent ||
            parent.classList.contains("fiu-grid")
        ) {
            return;
        }

        const children = Array.from(
            parent.children
        );

        let group = [];

        function flush() {

            if(!group.length) return;

            const grid = document.createElement("div");

            grid.className = "fiu-grid";

            parent.insertBefore(
                grid,
                group[0]
            );

            group.forEach(
                item => grid.appendChild(item)
            );

            group = [];
        }

        children.forEach(element => {

            if(
                element.dataset.fiuConverted === "1"
            ) {

                group.push(element);

            } else {

                flush();

            }
        });

        flush();
    }

    function improveExistingCards(root) {

        root.querySelectorAll(
            detailSelector
        ).forEach(card => {

            const heading = Array.from(
                card.children
            ).find(element =>

                element.tagName === "STRONG"

            );

            if(!heading) return;

            // Translate plain English headings
            // without changing the information.

            const original =
                heading.textContent.trim();

            const translated =
                translate(original);

            if(
                translated !== original &&
                heading.children.length === 0
            ) {

                heading.textContent = translated;
            }

        });
    }

    function apply(root=document) {

        const parents = new Set();

        root.querySelectorAll(
            metaSelector
        ).forEach(element => {

            if(convertMeta(element)) {

                parents.add(
                    element.parentElement
                );

            }

        });

        root.querySelectorAll(
            ".hotel-card-price,.hotel-price"
        ).forEach(element => {

            if(convertPrice(element)) {

                parents.add(
                    element.parentElement
                );

            }

        });

        // Group newly converted facility fields.

        parents.forEach(groupCards);

        // Preserve existing detail grid layouts.

        improveExistingCards(root);
    }

    function start() {

        let queued = false;

        const observer = new MutationObserver(
            records => {

                const changed = records.some(record =>

                    Array.from(record.addedNodes)
                        .some(node => node.nodeType === 1)

                );

                if(!changed || queued) return;

                queued = true;

                requestAnimationFrame(() => {

                    queued = false;

                    observer.disconnect();

                    try {

                        apply(document);

                    } finally {

                        observer.observe(
                            document.body,
                            {
                                childList:true,
                                subtree:true
                            }
                        );

                    }

                });

            }
        );

        apply(document);

        observer.observe(
            document.body,
            {
                childList:true,
                subtree:true
            }
        );

    }

    if(document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            start,
            {once:true}
        );

    } else {

        start();

    }

})();
