
(() => {

    "use strict";

    const map = document.querySelector(
        ".destination-map .official-saitama-map"
    );

    if (!map) return;

    const information = {

        chichibu: {
            name: "秩父地方",
            description: "自然・神社・伝統文化"
        },

        kawagoe: {
            name: "川越",
            description: "小江戸・歴史・街歩き"
        },

        hanno: {
            name: "飯能",
            description: "森林・清流・アウトドア"
        }

    };

    const tooltip = document.createElement("div");

    tooltip.id = "region-map-tooltip";
    tooltip.hidden = true;
    tooltip.setAttribute("role", "tooltip");

    tooltip.innerHTML = `
        <strong class="rmt-name"></strong>
        <span class="rmt-description"></span>
        <span class="rmt-action">
            この地域を知る →
        </span>
    `;

    document.body.appendChild(tooltip);

    const title = tooltip.querySelector(".rmt-name");

    const description = tooltip.querySelector(
        ".rmt-description"
    );

    let currentRegion = null;

    function position(x, y) {

        const gap = 16;
        const margin = 10;

        const width = tooltip.offsetWidth;
        const height = tooltip.offsetHeight;

        let left = x + gap;
        let top = y + gap;

        if (left + width > window.innerWidth - margin) {
            left = x - width - gap;
        }

        if (top + height > window.innerHeight - margin) {
            top = y - height - gap;
        }

        left = Math.max(
            margin,
            Math.min(
                left,
                window.innerWidth - width - margin
            )
        );

        top = Math.max(
            margin,
            Math.min(
                top,
                window.innerHeight - height - margin
            )
        );

        tooltip.style.left = left + "px";
        tooltip.style.top = top + "px";
    }

    function show(region, x, y) {

        const item = information[
            region.dataset.region
        ];

        if (!item) return;

        currentRegion = region;

        title.textContent = item.name;

        description.textContent =
            item.description;

        tooltip.hidden = false;

        region.setAttribute(
            "aria-describedby",
            tooltip.id
        );

        position(x, y);
    }

    function hide() {

        tooltip.hidden = true;

        if (currentRegion) {
            currentRegion.removeAttribute(
                "aria-describedby"
            );
        }

        currentRegion = null;
    }

    map.querySelectorAll(
        ".map-region[data-region]"
    ).forEach(region => {

        // Avoid a duplicate native SVG tooltip.
        region.querySelectorAll("title").forEach(
            item => item.remove()
        );

        region.addEventListener(
            "pointerenter",
            event => {

                if (event.pointerType === "touch") {
                    return;
                }

                show(
                    region,
                    event.clientX,
                    event.clientY
                );
            }
        );

        region.addEventListener(
            "pointermove",
            event => {

                if (
                    !tooltip.hidden &&
                    event.pointerType !== "touch"
                ) {
                    position(
                        event.clientX,
                        event.clientY
                    );
                }
            }
        );

        region.addEventListener(
            "pointerleave",
            hide
        );

        region.addEventListener(
            "focus",
            () => {

                const rect =
                    region.getBoundingClientRect();

                show(
                    region,
                    rect.left + rect.width / 2,
                    rect.top + rect.height / 2
                );
            }
        );

        region.addEventListener("blur", hide);

        // Keep the existing navigation.
        region.addEventListener("click", hide);

    });

    const container = map.closest(
        ".destination-map"
    );

    if (
        container &&
        !container.querySelector(".region-map-guide")
    ) {

        const guide = document.createElement("p");

        guide.className = "region-map-guide";

        guide.textContent =
            "地図の地域を選ぶと、観光情報をご覧いただけます。";

        container.appendChild(guide);
    }

    window.addEventListener("scroll", hide, {
        passive: true
    });

    window.addEventListener("resize", hide);

    window.addEventListener("pagehide", hide);

    document.addEventListener(
        "keydown",
        event => {
            if (event.key === "Escape") hide();
        }
    );

})();
