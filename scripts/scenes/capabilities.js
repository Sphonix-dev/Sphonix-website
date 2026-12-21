

(()=>{

"use strict";


/* =========================================================
   INIT
========================================================= */

const section =
    document.querySelector(".sxv42");


if(
    !section ||
    section.dataset.ready === "1"
){
    return;
}


section.dataset.ready = "1";


const stage =
    section.querySelector(".sxv42-stage");


const pointer =
    section.querySelector(".sxv42-pointer");


const topUI =
    section.querySelector(".sxv42-top");


const ghost =
    section.querySelector(".sxv42-ghost");


const intro =
    section.querySelector(".sxv42-intro");


const introKicker =
    section.querySelector(".sxv42-intro-kicker");


const introLines =
    Array.from(
        section.querySelectorAll(
            ".sxv42-intro-line"
        )
    );


const introCopy =
    section.querySelector(".sxv42-intro-copy");


const introHint =
    section.querySelector(".sxv42-intro-hint");


const experience =
    section.querySelector(".sxv42-experience");


const railButtons =
    Array.from(
        section.querySelectorAll(
            ".sxv42-rail button"
        )
    );


const copyScenes =
    Array.from(
        section.querySelectorAll(
            ".sxv42-copy-scene"
        )
    );


const artworks =
    Array.from(
        section.querySelectorAll(
            ".sxv42-art"
        )
    );


const artShell =
    section.querySelector(".sxv42-art-shell");


const artLabel =
    section.querySelector(".sxv42-art-label");


const artNumber =
    section.querySelector(".sxv42-art-number");


const artCaption =
    section.querySelector(".sxv42-art-caption");


const artProgress =
    section.querySelector(".sxv42-art-progress i");


const current =
    section.querySelector(".sxv42-current");


const finalScene =
    section.querySelector(".sxv42-final");


const bottomProgress =
    section.querySelector(
        ".sxv42-bottom-progress i"
    );


const smallScreen = matchMedia("(max-width:767px)");
let mobile = smallScreen.matches;


const coarse =
    matchMedia(
        "(pointer:coarse)"
    ).matches;


const reducedMotion =
    matchMedia(
        "(prefers-reduced-motion:reduce)"
    ).matches;



/* =========================================================
   HELPERS
========================================================= */

function clamp(
    value,
    min=0,
    max=1
){

    return Math.max(
        min,
        Math.min(
            max,
            value
        )
    );

}


function lerp(
    a,
    b,
    amount
){

    return (
        a
        +
        (
            b-a
        )
        *
        amount
    );

}


function smoothstep(value){

    value =
        clamp(value);


    return (
        value
        *
        value
        *
        (
            3
            -
            2*value
        )
    );

}


function range(
    value,
    start,
    end
){

    return smoothstep(

        clamp(

            (
                value-start
            )

            /

            (
                end-start
            )

        )

    );

}



/* =========================================================
   SCROLL STATE
========================================================= */

let targetProgress = 0;

let displayProgress = 0;

let firstMeasurement = true;


function measure(){

    if(mobile){

        targetProgress = 0;

        displayProgress = 0;

        return;
    }


    const rect =
        section.getBoundingClientRect();


    const distance =

        section.offsetHeight

        -

        innerHeight;


    if(distance <= 0){

        targetProgress = 0;

        return;
    }


    targetProgress =

        clamp(

            -rect.top

            /

            distance

        );


    if(firstMeasurement){

        displayProgress =
            targetProgress;


        firstMeasurement = false;

    }

}


measure();


addEventListener(

    "scroll",

    measure,

    {
        passive:true
    }

);


addEventListener(

    "resize",

    measure,

    {
        passive:true
    }

);


addEventListener(

    "pageshow",

    ()=>{

        measure();

        displayProgress =
            targetProgress;

    }

);



/* =========================================================
   TIMELINE
========================================================= */

const holds = [

    [.11,.22],

    [.26,.37],

    [.41,.52],

    [.56,.67],

    [.71,.82],

    [.86,.94]

];


const transitions = [

    [.22,.26],

    [.37,.41],

    [.52,.56],

    [.67,.71],

    [.82,.86]

];


function getState(p){

    if(p < .11){

        return {

            from:0,
            to:0,
            t:0,
            active:0,
            mode:"intro"

        };

    }


    for(
        let i=0;
        i<holds.length;
        i++
    ){

        if(
            p >= holds[i][0]
            &&
            p < holds[i][1]
        ){

            return {

                from:i,
                to:i,
                t:0,
                active:i,
                mode:"hold"

            };

        }


        if(i < transitions.length){

            const transition =
                transitions[i];


            if(
                p >= transition[0]
                &&
                p < transition[1]
            ){

                const t =

                    smoothstep(

                        (
                            p-transition[0]
                        )

                        /

                        (
                            transition[1]
                            -
                            transition[0]
                        )

                    );


                return {

                    from:i,

                    to:i+1,

                    t,

                    active:

                        t < .5
                        ? i
                        : i+1,

                    mode:"transition"

                };

            }

        }

    }


    return {

        from:5,
        to:5,
        t:0,
        active:5,
        mode:"final"

    };

}



/* =========================================================
   PRESENCE
========================================================= */

function presenceFor(
    index,
    state
){

    if(
        state.from ===
        state.to
    ){

        return (

            index === state.from
            ? 1
            : 0

        );

    }


    if(index === state.from){

        return (

            1

            -

            smoothstep(

                clamp(
                    state.t/.80
                )

            )

        );

    }


    if(index === state.to){

        return (

            smoothstep(

                clamp(

                    (
                        state.t-.18
                    )

                    /
                    .82

                )

            )

        );

    }


    return 0;

}



/* =========================================================
   INTRO
========================================================= */

function renderIntro(p){
    p=Math.max(.075,p);

    const introIn =

        .18

        +

        range(
            p,
            0,
            .05
        )

        *
        .82;


    const introOut =

        range(
            p,
            .075,
            .125
        );


    const visibility =

        introIn

        *
        (
            1-introOut
        );


    intro.style.opacity =
        visibility;


    intro.style.transform =

        `translate3d(
            0,
            ${-introOut*22}px,
            0
        )`;


    if(introKicker){

        introKicker.style.opacity =
            visibility;

    }


    introLines.forEach(
        (
            line,
            index
        )=>{

            const local =

                .15

                +

                range(

                    p,

                    index === 0
                    ? 0
                    : .01,

                    index === 0
                    ? .045
                    : .058

                )

                *
                .85;


            line.style.opacity =

                local

                *
                (
                    1-introOut
                );


            line.style.filter =

                `blur(
                    ${(1-local)*7}px
                )`;


            line.style.transform =

                `translate3d(
                    0,
                    ${(1-local)*34}px,
                    0
                )`;


            line.style.letterSpacing =

                lerp(
                    .012,
                    -.072,
                    local
                )

                +
                "em";

        }
    );


    if(introCopy){

        const local =

            range(
                p,
                .025,
                .075
            );


        introCopy.style.opacity =

            local

            *
            (
                1-introOut
            );


        introCopy.style.transform =

            `translate3d(
                0,
                ${(1-local)*11}px,
                0
            )`;

    }


    if(introHint){

        const local =

            range(
                p,
                .045,
                .09
            );


        introHint.style.opacity =

            local

            *
            (
                1-introOut
            );

    }


    ghost.style.opacity =

        (
            1-introOut
        )

        *
        .70;


    ghost.style.transform =

        `translate3d(
            -50%,
            calc(
                -50%
                -
                ${introOut*32}px
            ),
            0
        )

        scale(
            ${lerp(1,1.035,introOut)}
        )`;

}



/* =========================================================
   COPY ANIMATION
========================================================= */

function renderCopyScene(scene,
    presence,
    direction
){

    const kicker =
        scene.querySelector("small");


    const titleLines =
        Array.from(
            scene.querySelectorAll(
                "h3 > span"
            )
        );


    const body =
        scene.querySelector("p");


    const tags =
        scene.querySelector(".sxv42-tags");


    const action =
        scene.querySelector(".sxv42-action");


    scene.style.opacity =

        clamp(
            presence*4
        );


    scene.style.pointerEvents =

        presence > .78

        ? "auto"

        : "none";


    const kickerP =

        range(
            presence,
            .03,
            .30
        );


    if(kicker){

        kicker.style.opacity =
            kickerP;


        kicker.style.transform =

            `translate3d(
                0,
                ${
                    (
                        1-kickerP
                    )
                    *
                    9
                    *
                    direction
                }px,
                0
            )`;

    }


    titleLines.forEach(
        (
            line,
            index
        )=>{

            const local =

                range(

                    presence,

                    .06
                    +
                    index*.055,

                    .62
                    +
                    index*.055

                );


            line.style.opacity =
                local;


            line.style.filter =

                `blur(
                    ${(1-local)*6}px
                )`;


            line.style.transform =

                `translate3d(
                    0,
                    ${
                        (
                            1-local
                        )
                        *
                        30
                        *
                        direction
                    }px,
                    0
                )

                scale(
                    ${lerp(.978,1,local)}
                )`;


            line.style.letterSpacing =

                lerp(
                    .015,
                    -.06,
                    local
                )

                +
                "em";

        }
    );


    const bodyP =

        range(
            presence,
            .40,
            .84
        );


    if(body){

        body.style.opacity =
            bodyP;


        body.style.filter =

            `blur(
                ${(1-bodyP)*3}px
            )`;


        body.style.transform =

            `translate3d(
                0,
                ${
                    (
                        1-bodyP
                    )
                    *
                    13
                    *
                    direction
                }px,
                0
            )`;

    }


    const tagsP =

        range(
            presence,
            .54,
            .92
        );


    if(tags){

        tags.style.opacity =
            tagsP;


        tags.style.transform =

            `translate3d(
                0,
                ${
                    (
                        1-tagsP
                    )
                    *
                    8
                    *
                    direction
                }px,
                0
            )`;

    }


    const actionP =

        range(
            presence,
            .66,
            1
        );


    if(action){

        action.style.opacity =
            actionP;


        action.style.transform =

            `translate3d(
                0,
                ${
                    (
                        1-actionP
                    )
                    *
                    7
                    *
                    direction
                }px,
                0
            )`;

    }

}



/* =========================================================
   ARTWORK TRANSITION
========================================================= */

const artProfiles = [

    {
        x:20,
        y:12,
        scale:.94,
        exitScale:1.055
    },

    {
        x:-17,
        y:14,
        scale:.945,
        exitScale:1.05
    },

    {
        x:18,
        y:-11,
        scale:.94,
        exitScale:1.055
    },

    {
        x:-15,
        y:13,
        scale:.95,
        exitScale:1.045
    },

    {
        x:0,
        y:20,
        scale:.935,
        exitScale:1.06
    },

    {
        x:17,
        y:-14,
        scale:.94,
        exitScale:1.05
    }

];


function renderArtwork(
    art,
    presence,
    direction,
    index
){

    const p =
        smoothstep(
            presence
        );


    const profile =
        artProfiles[index];


    let x = 0;

    let y = 0;

    let scale = 1;


    if(direction < 0){

        x =

            lerp(
                profile.x*.30,
                0,
                p
            );


        y =

            lerp(
                -14,
                0,
                p
            );


        scale =

            lerp(
                profile.exitScale,
                1,
                p
            );

    }
    else{

        x =

            lerp(
                profile.x,
                0,
                p
            );


        y =

            lerp(
                profile.y,
                0,
                p
            );


        scale =

            lerp(
                profile.scale,
                1,
                p
            );

    }


    art.style.opacity =
        p;


    art.style.filter =

        `blur(
            ${(1-p)*11}px
        )`;


    art.style.transform =

        `translate3d(
            ${x}px,
            ${y}px,
            0
        )

        scale(
            ${scale}
        )`;

}



/* =========================================================
   EXPERIENCE
========================================================= */

const labels = [

    "PERFORMANCE",

    "SEO / ORGANIC",

    "SOCIAL / CONTENT",

    "WEB / COMMERCE",

    "AI / AUTOMATION",

    "BRAND / CREATIVE"

];


const captions = [

    "ACQUISITION SYSTEM",

    "SEARCH VISIBILITY",

    "ATTENTION SYSTEM",

    "CONVERSION EXPERIENCE",

    "INTELLIGENT WORKFLOW",

    "CREATIVE SYSTEM"

];


function renderExperience(
    p,
    state
){

    const enter =

        range(
            p,
            .085,
            .135
        );


    const leave =

        range(
            p,
            .93, .951
        );


    const visibility =

        enter

        *
        (
            1-leave
        );


    experience.inert = visibility < .72;
    experience.style.opacity = visibility;


    experience.style.pointerEvents =

        visibility > .72

        ? "auto"

        : "none";


    experience.style.transform =

        `translate3d(
            0,
            ${(1-enter)*18}px,
            0
        )`;


    copyScenes.forEach(
        (
            scene,
            index
        )=>{

            const presence =

                presenceFor(
                    index,
                    state
                );


            const direction =

                index === state.from
                &&
                state.from !== state.to

                ? -1

                : 1;


            scene.inert = presence < .6;
            renderCopyScene(
                scene,
                presence,
                direction
            );

        }
    );


    artworks.forEach(
        (
            art,
            index
        )=>{

            const presence =

                presenceFor(
                    index,
                    state
                );


            const direction =

                index === state.from
                &&
                state.from !== state.to

                ? -1

                : 1;


            renderArtwork(
                art,
                presence,
                direction,
                index
            );

        }
    );


    railButtons.forEach(
        (
            button,
            index
        )=>{

            button.setAttribute('aria-pressed', String(index === state.active));
            button.classList.toggle(

                "is-active",

                index === state.active

            );

        }
    );


    const number =

        String(
            state.active+1
        )
        .padStart(
            2,
            "0"
        );


    if(current){

        current.textContent =
            number;

    }


    if(artNumber){

        artNumber.textContent =
            number;

    }


    if(artLabel){

        artLabel.textContent =

            labels[
                state.active
            ];

    }


    if(artCaption){

        artCaption.textContent =

            captions[
                state.active
            ];

    }


    if(artProgress){

        artProgress.style.width =

            (
                (
                    state.active+1
                )

                /
                6

                *
                100
            )

            +
            "%";

    }

}



/* =========================================================
   FINAL
========================================================= */

function renderFinal(p){

    const enter =

        range(
            p,
            .952, .99
        );


    finalScene.style.opacity =
        enter;


    finalScene.style.filter =

        `blur(
            ${(1-enter)*7}px
        )`;


    finalScene.style.transform =

        `translate3d(
            -50%,
            calc(
                -50%
                +
                ${(1-enter)*25}px
            ),
            0
        )`;


    const uiFade =

        1

        -

        range(
            p,
            .955,
            .996
        );


    topUI.style.opacity =
        uiFade;

}



/* =========================================================
   POINTER / PARALLAX
========================================================= */

let mouseTX = 0;

let mouseTY = 0;


let mouseX = 0;

let mouseY = 0;


let glowTX =
    innerWidth*.5;


let glowTY =
    innerHeight*.5;


let glowX =
    glowTX;


let glowY =
    glowTY;


if(
    !mobile
    &&
    !coarse
){

    stage.addEventListener(

        "pointerenter",

        ()=>{

            section.classList.add(
                "pointer-active"
            );

        }

    );


    stage.addEventListener(

        "pointerleave",

        ()=>{

            mouseTX = 0;

            mouseTY = 0;


            section.classList.remove(
                "pointer-active"
            );

        }

    );


    stage.addEventListener(

        "pointermove",

        event=>{

            const rect =
                stage.getBoundingClientRect();


            const localX =

                event.clientX

                -
                rect.left;


            const localY =

                event.clientY

                -
                rect.top;


            mouseTX =

                (
                    localX
                    /
                    rect.width
                )

                -
                .5;


            mouseTY =

                (
                    localY
                    /
                    rect.height
                )

                -
                .5;


            glowTX =
                localX;


            glowTY =
                localY;

        },

        {
            passive:true
        }

    );

}


// The outer glow follows scroll. A soft band drifts independently in view.
if(!mobile && !reducedMotion && window.gsap && window.ScrollTrigger){
    const aura=section.querySelector('.sxv42-aura');
    const light=document.createElement('div');
    light.className='sxv42-drift';
    aura.append(light);
    const drift=gsap.fromTo(light,
        {xPercent:-10,yPercent:8,rotation:-14,opacity:.54},
        {xPercent:12,yPercent:-10,rotation:4,opacity:.95,duration:9,
         ease:'sine.inOut',repeat:-1,yoyo:true,paused:true});
    let onScreen=false;
    const syncLight=()=>drift.paused(!onScreen || document.hidden);
    new IntersectionObserver(([entry])=>{
        onScreen=entry.isIntersecting;
        syncLight();
    }).observe(stage);
    document.addEventListener('visibilitychange',syncLight);
    gsap.fromTo(section.querySelector('.sxv42-aura'),
        {xPercent:-9,yPercent:5,opacity:.52},
        {xPercent:9,yPercent:-5,opacity:1,ease:'none',
         scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:1.1}});
}
function renderPointer(){

    if(mobile)
        return;


    mouseX +=

        (
            mouseTX
            -
            mouseX
        )

        *
        .06;


    mouseY +=

        (
            mouseTY
            -
            mouseY
        )

        *
        .06;


    glowX +=

        (
            glowTX
            -
            glowX
        )

        *
        .08;


    glowY +=

        (
            glowTY
            -
            glowY
        )

        *
        .08;


    pointer.style.transform =

        `translate3d(
            ${glowX}px,
            ${glowY}px,
            0
        )`;


    if(artShell){

        artShell.style.transform =

            `perspective(1350px)

            rotateX(
                ${mouseY*-1.25}deg
            )

            rotateY(
                ${mouseX*1.7}deg
            )

            translate3d(
                ${mouseX*2.5}px,
                ${mouseY*2}px,
                0
            )`;

    }


    artworks.forEach(
        (
            art,
            index
        )=>{

            const image =
                art.querySelector("img");


            if(!image)
                return;


            const multiplier =

                index === 4
                ? 10
                : 8;


            image.style.transform =

                `translate3d(
                    ${mouseX*multiplier}px,
                    ${mouseY*(multiplier*.70)}px,
                    0
                )

                scale(
                    ${1 + Math.abs(mouseX)*.003}
                )`;

        }
    );

}



/* =========================================================
   BOTTOM PROGRESS
========================================================= */

function renderBottom(p){

    if(bottomProgress){

        bottomProgress.style.width =

            (
                p*100
            )

            +
            "%";

    }

}



/* =========================================================
   RAIL CLICK NAV
========================================================= */

const targets = [

    .165,

    .31,

    .46,

    .61,

    .76,

    .90

];


railButtons.forEach(
    button=>{

        button.addEventListener(

            "click",

            ()=>{

                const index =

                    Number(
                        button.dataset.capTarget
                    );


                const rect =

                    section
                    .getBoundingClientRect();


                const sectionStart =

                    scrollY

                    +
                    rect.top;


                const distance =

                    section.offsetHeight

                    -
                    innerHeight;


                scrollTo({

                    top:

                        sectionStart

                        +

                        distance

                        *
                        targets[
                            index
                        ],

                    behavior:
                        "smooth"

                });

            }

        );

    }
);



/* =========================================================
   VISIBILITY / PERFORMANCE
========================================================= */

let visible = true;


const observer =

    new IntersectionObserver(

        entries=>{

            const nowVisible =

                entries[0]
                .isIntersecting;


            if(
                nowVisible
                &&
                !visible
            ){

                measure();

                displayProgress =
                    targetProgress;

            }


            visible =
                nowVisible;

        },

        {
            threshold:.001
        }

    );


observer.observe(
    section
);



/* =========================================================
   MASTER LOOP
========================================================= */

let frameId;
function frame(){
    frameId = requestAnimationFrame(frame);


    if(!visible)
        return;


    measure();


    if(reducedMotion){

        displayProgress =
            targetProgress;

    }
    else{

        displayProgress +=

            (
                targetProgress
                -
                displayProgress
            )

            *
            .115;

    }


    if(
        Math.abs(
            targetProgress
            -
            displayProgress
        )
        <
        .00005
    ){

        displayProgress =
            targetProgress;

    }


    const state =

        getState(
            displayProgress
        );


    renderIntro(
        displayProgress
    );


    renderExperience(
        displayProgress,
        state
    );


    renderFinal(
        displayProgress
    );


    renderPointer();


    renderBottom(
        displayProgress
    );

}


if (!mobile) frameId = requestAnimationFrame(frame);



/* =========================================================
   MOBILE INITIALIZATION
========================================================= */

function showStackedScenes(){
    experience.inert = false;
    experience.style.removeProperty('opacity');
    experience.style.removeProperty('pointer-events');
    experience.style.removeProperty('transform');
    copyScenes.forEach(scene => scene.inert = false);


    intro.style.opacity = "1";

    intro.style.transform = "none";


    introLines.forEach(
        line=>{

            line.style.opacity = "1";

            line.style.transform = "none";

            line.style.filter = "none";

        }
    );


    if(introCopy){

        introCopy.style.opacity = "1";

        introCopy.style.transform = "none";

    }


    if(introHint){

        introHint.style.opacity = "1";

    }


    copyScenes.forEach(
        scene=>{

            scene.style.opacity = "1";

            scene.style.pointerEvents = "auto";

            scene.style.transform = "none";

            scene.style.filter = "none";


            scene
            .querySelectorAll(
                "small," +
                "h3 > span," +
                "p," +
                ".sxv42-tags," +
                ".sxv42-action"
            )
            .forEach(
                element=>{

                    element.style.opacity = "1";

                    element.style.transform = "none";

                    element.style.filter = "none";

                }
            );

        }
    );


    finalScene.style.opacity = "1";

    finalScene.style.transform = "none";

    finalScene.style.filter = "none";

}




if (mobile) showStackedScenes();
smallScreen.addEventListener('change', event => {
    mobile = event.matches;
    sync();
    cancelAnimationFrame(frameId);
    if (mobile) showStackedScenes();
    else frameId = requestAnimationFrame(frame);
});

/* =========================================================
   SYNC
========================================================= */

function sync(){

    measure();

    displayProgress =
        targetProgress;

}


addEventListener(
    "load",
    sync
);


addEventListener(
    "orientationchange",
    sync
);


document.addEventListener(

    "visibilitychange",

    ()=>{

        if(
            document.visibilityState
            ===
            "visible"
        ){

            sync();

        }

    }

);


if(
    "ResizeObserver"
    in
    window
){

    const resizeObserver =

        new ResizeObserver(
            ()=>{

                measure();

            }
        );


    resizeObserver.observe(
        section
    );

}

})();
