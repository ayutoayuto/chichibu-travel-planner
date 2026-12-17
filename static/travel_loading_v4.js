
(() => {

    "use strict";

    const overlay = document.getElementById(
        "planLoadingOverlay"
    );

    const form = document.getElementById(
        "tripPlannerForm"
    );

    if (!overlay || !form) return;

    const svg = overlay.querySelector(
        ".lv4-landscape"
    );

    const layers = {

        mountain: document.getElementById(
            "lv4-mountain-layer"
        ),

        forest: document.getElementById(
            "lv4-forest-layer"
        ),

        landmark: document.getElementById(
            "lv4-landmark-layer"
        ),

        road: document.getElementById(
            "lv4-road-layer"
        ),

        foreground: document.getElementById(
            "lv4-foreground-layer"
        )

    };

    const car = document.getElementById(
        "lv4-car-position"
    );

    const body = document.getElementById(
        "lv4-car-body"
    );

    const luggage = document.getElementById(
        "lv4-luggage"
    );

    const wheels = svg.querySelectorAll(
        ".lv4-wheel"
    );

    const label = document.getElementById(
        "lv4-region-name"
    );

    const locationBox = overlay.querySelector(
        ".lv4-location"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const names = {
        chichibu: "秩父地方",
        hanno: "飯能",
        kawagoe: "川越"
    };

    const order = [
        "chichibu",
        "hanno",
        "kawagoe"
    ];

    const TILE = 900;

    let frame = null;
    let previous = 0;
    let time = 0;
    let distance = 0;
    let wheelRotation = 0;
    let activeRegions = [];
    let groups = {};

    function getRegions() {

        const data = new FormData(form);

        const selected = data.getAll(
            "target_regions"
        );

        const region = data.get("region_code");

        const values = selected.length
            ? selected
            : [region];

        const filtered = order.filter(
            key => values.includes(key)
        );

        return filtered.length
            ? filtered
            : order.slice();
    }

    function use(id,x,y,scale=1) {

        return `<use href="#${id}"
            transform="translate(${x} ${y})
                       scale(${scale})"/>`;
    }

    function mountains(region) {

        const tones = region === "kawagoe"
            ? ["#b2c1aa","#c9d2bd"]
            : ["#849e89","#b3c3ac"];

        return `
        <path d="
            M0 215
            L70 161
            L150 97
            L215 136
            L295 56
            L340 91
            L385 150
            L460 120
            L530 175
            L620 87
            L700 127
            L790 164
            L900 215
            V350 H0Z"
            fill="${tones[1]}"/>

        <path d="
            M0 233
            L110 160
            L200 193
            L295 103
            L378 196
            L492 144
            L570 184
            L690 134
            L815 193
            L900 233
            V350 H0Z"
            fill="${tones[0]}"/>

        ${region === "chichibu" ? `
        <path d="
            M245 118
            L295 56
            L340 91
            L319 89
            L304 115
            L284 102Z"
            fill="#dcdccd"/>
        ` : ""}
        `;
    }

    function forest(region) {

        let out = `
        <path d="
            M0 240
            Q140 180 280 220
            T560 220
            T900 240
            V350H0Z"
            fill="#c5d2b6"/>
        `;

        const count = region === "hanno"
            ? 17 : region === "chichibu"
            ? 12 : 7;

        for (let i=0; i<count; i++) {

            const x = 35 + i * (830/count);

            const y = 240 + Math.sin(i*2)*9;

            const scale = .5 + ((i*7)%9)*.055;

            out += use(
                i%3 === 0 ? "lv4-tree" : "lv4-pine",
                x,y,scale
            );

        }

        return out;
    }

    function landmarks(region) {

        if (region === "chichibu") {

            return `
                ${use("lv4-tree",80,266,.85)}
                ${use("lv4-torii",230,268,.95)}
                ${use("lv4-tree",590,270,.9)}

                <path d="
                    M400 252
                    Q500 202 640 240
                    Q760 265 900 224
                    V287H400Z"
                    fill="#9fbfc0"/>

                <path d="
                    M430 257
                    Q550 230 670 257
                    T890 245"
                    fill="none"
                    stroke="#e4ebe1"
                    stroke-width="3"
                    opacity=".7"/>
            `;

        }

        if (region === "hanno") {

            let out = `
                <path d="
                    M0 250
                    Q180 213 380 251
                    T900 248
                    V286H0Z"
                    fill="#a3c1bd"/>
            `;

            for(let i=0;i<8;i++) {

                out += use(
                    "lv4-pine",
                    40+i*119,
                    264,
                    .8+(i%3)*.12
                );

            }

            return out + `
                <path d="
                    M340 273V231
                    Q440 195 540 231
                    V273"
                    fill="none"
                    stroke="#8b8067"
                    stroke-width="7"/>

                <path d="
                    M355 231V271
                    M400 218V271
                    M440 212V271
                    M480 218V271
                    M525 231V271"
                    stroke="#8b8067"
                    stroke-width="4"/>
            `;

        }

        return `
            ${use("lv4-house",110,265,1.05)}
            ${use("lv4-house",240,265,.95)}
            ${use("lv4-bell",425,265,1.05)}
            ${use("lv4-house",585,265,1)}
            ${use("lv4-house",720,265,1.1)}
            ${use("lv4-tree",855,266,.8)}
        `;
    }

    function road() {

        return `
            <rect y="275" width="900"
                  height="75"
                  fill="#c8c3b7"/>

            <path d="M0 279H900"
                  stroke="#f8f5ee"
                  stroke-width="4"/>

            <path d="M0 330H900"
                  stroke="#f8f5ee"
                  stroke-width="3"/>

            <path d="M0 306H900"
                  stroke="#f8f5ee"
                  stroke-width="3"
                  stroke-dasharray="30 24"/>
        `;
    }

    function foreground(region) {

        return `
            <g opacity=".85">

                ${use("lv4-tree",70,395,1.05)}

                ${region !== "kawagoe"
                    ? use("lv4-pine",810,395,1)
                    : ""}

            </g>
        `;
    }

    function build() {

        activeRegions = getRegions();

        const builders = {
            mountain: mountains,
            forest: forest,
            landmark: landmarks,
            road: road,
            foreground: foreground
        };

        groups = {};

        Object.entries(layers).forEach(
            ([key,layer]) => {

                let content = "";

                for(let copy=0;copy<2;copy++) {

                    activeRegions.forEach(
                        (region,i) => {

                            const x = (
                                copy*activeRegions.length+i
                            )*TILE;

                            content += `
                                <g transform="translate(${x} 0)">
                                    ${builders[key](region)}
                                </g>
                            `;

                        }
                    );

                }

                layer.innerHTML =
                    `<g>${content}</g>`;

                groups[key] =
                    layer.firstElementChild;

            }
        );

    }

    function moveLayers() {

        const totalWidth =
            TILE * activeRegions.length;

        const speeds = {

            mountain: .15,
            forest: .40,
            landmark: .75,
            road: 1,
            foreground: 1

        };

        Object.entries(groups).forEach(
            ([key,group]) => {

                const shift = (
                    distance*speeds[key]
                )%totalWidth;

                group.setAttribute(
                    "transform",
                    `translate(${-shift} 0)`
                );

            }
        );

    }

    function render(timestamp) {

        if (overlay.hidden) {

            frame = null;
            return;

        }

        const dt = previous
            ? Math.min(
                (timestamp-previous)/1000,
                .05
              )
            : 0;

        previous = timestamp;
        time += dt;

        const cycle = time%14;

        let speed = 108;

        // Smooth acceleration and deceleration.
        if(cycle < 2) {

            speed = 60 + cycle*24;

        } else if(cycle >= 5 && cycle < 8) {

            speed = 82;

        } else if(cycle > 12.5) {

            speed = 108-(cycle-12.5)*28;

        }

        distance += speed*dt;

        wheelRotation +=
            speed*dt/17*180/Math.PI;

        const slope = (
            cycle >= 5 && cycle < 8
        )
            ? -2*Math.sin(
                (cycle-5)/3*Math.PI
              )
            : 0;

        const bounce =
            Math.sin(time*Math.PI*2)*1.2;

        const carX =
            255 + Math.sin(time*.5)*9;

        car.setAttribute(
            "transform",
            `translate(${carX} 290)
             rotate(${slope})`
        );

        body.setAttribute(
            "transform",
            `translate(0 ${bounce})`
        );

        luggage.setAttribute(
            "transform",
            `rotate(
                ${Math.sin(time*5+.5)*.35}
                -2 -87
            )`
        );

        wheels.forEach(wheel => {

            wheel.setAttribute(
                "transform",
                `rotate(${wheelRotation%360})`
            );

        });

        moveLayers();

        const locationIndex = Math.floor(
            (distance*.75+carX)/TILE
        )%activeRegions.length;

        const region =
            activeRegions[locationIndex];

        if (label.textContent !== names[region]) {

            label.textContent = names[region];

        }

        locationBox.classList.toggle(
            "is-visible",
            cycle%7 < 3.5
        );

        frame = requestAnimationFrame(render);
    }

    function stop() {

        if (frame !== null) {

            cancelAnimationFrame(frame);

        }

        frame = null;
        previous = 0;

    }

    function start() {

        stop();

        time = 0;
        distance = 0;
        wheelRotation = 0;

        try {

            build();

            car.setAttribute(
                "transform",
                "translate(255 290)"
            );

            body.removeAttribute("transform");
            luggage.removeAttribute("transform");

            wheels.forEach(w => {
                w.removeAttribute("transform");
            });

            moveLayers();

            label.textContent = names[
                activeRegions[0]
            ];

            if (reducedMotion.matches) {

                locationBox.classList.add(
                    "is-visible"
                );

                return;

            }

            frame = requestAnimationFrame(render);

        } catch(error) {

            stop();

            console.error(
                "Travel animation error:",
                error
            );

            overlay.querySelector(
                ".lv4-subtitle"
            ).textContent =
                "旅行プランを作成しています。";

        }

    }

    const observer = new MutationObserver(() => {

        if (overlay.hidden) {

            stop();

        } else {

            start();

        }

    });

    observer.observe(overlay,{
        attributes: true,
        attributeFilter:["hidden"]
    });

    window.addEventListener("pageshow",stop);

    window.addEventListener("pagehide",stop);

    reducedMotion.addEventListener("change",() => {

        if (!overlay.hidden) start();

    });

    // Prepare the illustration before submission.
    // Do not change the existing POST request.

    build();

    car.setAttribute(
        "transform",
        "translate(255 290)"
    );

    moveLayers();

})();
