

(()=>{

"use strict";


/* =========================================================
   01 — INIT
========================================================= */

const section =
    document.querySelector(
        ".sxg11x"
    );


if(
    !section ||
    section.dataset.ready==="1"
){
    return;
}


section.dataset.ready="1";


const stage =
    section.querySelector(
        ".sxg11x-stage"
    );


const canvas =
    section.querySelector(
        ".sxg11x-canvas"
    );


const ctx =
    canvas.getContext(
        "2d",
        {
            alpha:true
        }
    );


const scenes =
    Array.from(
        section.querySelectorAll(
            ".sxg11x-scene"
        )
    );


const logos =
    Array.from(
        section.querySelectorAll(
            ".sxg11x-logo"
        )
    );


const navButtons =
    Array.from(
        section.querySelectorAll(
            ".sxg11x-nav button"
        )
    );


const currentLabel =
    section.querySelector(
        ".sxg11x-current"
    );


const progressBar =
    section.querySelector(
        ".sxg11x-progress > span"
    );


const pointerGlow =
    section.querySelector(
        ".sxg11x-pointer-glow"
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
   02 — HELPERS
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

    value=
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


function seeded(
    index,
    seed
){

    const value=

        Math.sin(
            index*12.9898
            +
            seed*78.233
        )

        *
        43758.5453;


    return (
        value
        -
        Math.floor(value)
    );

}



/* =========================================================
   03 — PHYSICAL SCROLL

   targetRaw = browser's real scroll position
   displayRaw = softened visual position

   This makes wheel input smoother without introducing
   one-time animation states.
========================================================= */

let targetRaw=0;

let displayRaw=0;

let firstMeasurement=true;


function measure(){

    if(mobile){

        targetRaw=0;

        displayRaw=0;

        return;
    }


    const rect =
        section.getBoundingClientRect();


    const distance =

        section.offsetHeight

        -

        innerHeight;


    if(distance<=0){

        targetRaw=0;

        return;
    }


    targetRaw=

        clamp(

            -rect.top

            /

            distance

        );


    if(firstMeasurement){

        displayRaw=
            targetRaw;


        firstMeasurement=false;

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

        displayRaw=
            targetRaw;

    }

);



/* =========================================================
   04 — ENTRY RUNWAY

   Gives CHAOS its dedicated arrival.
========================================================= */

const ENTRY_RUNWAY=.07;


function narrativeProgress(raw){

    if(raw<=ENTRY_RUNWAY){

        return 0;

    }


    return clamp(

        (
            raw
            -
            ENTRY_RUNWAY
        )

        /

        (
            1
            -
            ENTRY_RUNWAY
        )

    );

}



/* =========================================================
   05 — NEW LONGER TIMELINE

   Each actual transition gets 10% narrative distance.

   CHAOS
   0.00 — 0.16

   CHAOS → ATTRACT
   0.16 — 0.26

   ATTRACT
   0.26 — 0.37

   ATTRACT → CONVERT
   0.37 — 0.47

   CONVERT
   0.47 — 0.58

   CONVERT → AUTOMATE
   0.58 — 0.68

   AUTOMATE
   0.68 — 0.79

   AUTOMATE → SCALE
   0.79 — 0.89

   SCALE
   0.89 — 1.00
========================================================= */

function getState(progress){

    /* CHAOS */

    if(progress<.16){

        return{
            from:0,
            to:0,
            t:0,
            active:0
        };

    }


    /* CHAOS → ATTRACT */

    if(progress<.26){

        return{

            from:0,

            to:1,

            t:

                smoothstep(

                    (
                        progress-.16
                    )

                    /
                    .10

                ),

            active:

                progress<.21

                ? 0

                : 1

        };

    }


    /* ATTRACT */

    if(progress<.37){

        return{
            from:1,
            to:1,
            t:0,
            active:1
        };

    }


    /* ATTRACT → CONVERT */

    if(progress<.47){

        return{

            from:1,

            to:2,

            t:

                smoothstep(

                    (
                        progress-.37
                    )

                    /
                    .10

                ),

            active:

                progress<.42

                ? 1

                : 2

        };

    }


    /* CONVERT */

    if(progress<.58){

        return{
            from:2,
            to:2,
            t:0,
            active:2
        };

    }


    /* CONVERT → AUTOMATE */

    if(progress<.68){

        return{

            from:2,

            to:3,

            t:

                smoothstep(

                    (
                        progress-.58
                    )

                    /
                    .10

                ),

            active:

                progress<.63

                ? 2

                : 3

        };

    }


    /* AUTOMATE */

    if(progress<.79){

        return{
            from:3,
            to:3,
            t:0,
            active:3
        };

    }


    /* AUTOMATE → SCALE */

    if(progress<.89){

        return{

            from:3,

            to:4,

            t:

                smoothstep(

                    (
                        progress-.79
                    )

                    /
                    .10

                ),

            active:

                progress<.84

                ? 3

                : 4

        };

    }


    /* SCALE */

    return{
        from:4,
        to:4,
        t:0,
        active:4
    };

}



/* =========================================================
   06 — SCENE DESCRIPTOR

   V11 had a dead gap.

   V11.1 uses a controlled overlap:

   OLD scene begins leaving immediately.

   NEW scene begins arriving at 20%.

   They cross in motion,
   but never sit fully readable together.
========================================================= */

function sceneDescriptor(
    index,
    state
){

    /* HOLD */

    if(
        state.from
        ===
        state.to
    ){

        return{

            mode:

                index===state.from

                ? "hold"

                : "hidden",


            local:

                index===state.from

                ? 1

                : 0

        };

    }


    /* OLD SCENE */

    if(index===state.from){

        return{

            mode:"outgoing",

            local:

                1

                -

                smoothstep(

                    clamp(

                        state.t

                        /
                        .68

                    )

                )

        };

    }


    /* NEW SCENE */

    if(index===state.to){

        return{

            mode:"incoming",

            local:

                smoothstep(

                    clamp(

                        (
                            state.t-.20
                        )

                        /
                        .80

                    )

                )

        };

    }


    return{
        mode:"hidden",
        local:0
    };

}



/* =========================================================
   07 — CHAOS ENTRY
========================================================= */

function chaosEntryDescriptor(){
    return {mode:"incoming", local:1};
}



/* =========================================================
   08 — TYPOGRAPHY ENGINE

   ONE MOTION LANGUAGE FOR EVERY HEADING.

   blur → sharp
   loose tracking → final tracking
   y 34px → 0
   scale .985 → 1

   Outgoing is the reverse spatial direction.
========================================================= */

function renderScene(
    scene,
    index,
    descriptor
){

    const local=
        clamp(
            descriptor.local
        );


    const mode=
        descriptor.mode;


    const eyebrow =
        scene.querySelector(
            ".sxg11x-eyebrow"
        );


    const word =
        scene.querySelector(
            ".sxg11x-word"
        );


    const second =
        scene.querySelector(
            ".sxg11x-second-line"
        );


    const body =
        scene.querySelector(
            ".sxg11x-body"
        );


    const extra =
        scene.querySelector(
            ".sxg11x-meta, .sxg11x-final"
        );



    /*
       Parent opacity is continuous.

       No old:
       if(local < something) display none

       That was one cause of popping.
    */

    scene.style.opacity=

        clamp(
            local*5
        );


    scene.style.pointerEvents=

        local>.76

        ? "auto"

        : "none";



    /* =====================================================
       EYEBROW
    ===================================================== */

    const eyebrowP=

        range(
            local,
            0,
            .30
        );


    if(eyebrow){

        const direction=

            mode==="outgoing"

            ? -1

            : 1;


        eyebrow.style.opacity=
            eyebrowP;


        eyebrow.style.filter=

            `blur(
                ${(1-eyebrowP)*3}px
            )`;


        eyebrow.style.transform=

            `translate3d(
                0,
                ${
                    (
                        1-eyebrowP
                    )
                    *
                    9
                    *
                    direction
                }px,
                0
            )`;


        eyebrow.style.letterSpacing=

            lerp(
                .285,
                .21,
                eyebrowP
            )

            +
            "em";

    }



    /* =====================================================
       MAIN WORD
    ===================================================== */

    const wordP=

        range(
            local,
            .04,
            .62
        );


    if(word){

        const direction=

            mode==="outgoing"

            ? -1

            : 1;


        const y=

            (
                1-wordP
            )

            *
            34

            *
            direction;


        const scale=

            lerp(
                .985,
                1,
                wordP
            );


        word.style.opacity=
            wordP;


        word.style.filter = 'none';
        word.style.transform = wordP >= .999
            ? 'none'
            : `translateY(${y * .55}px) scale(${scale})`;

    }



    /* =====================================================
       CHAOS SECOND LINE
    ===================================================== */

    if(second){

        const secondP=

            range(
                local,
                .23,
                .76
            );


        const direction=

            mode==="outgoing"

            ? -1

            : 1;


        second.style.opacity=
            secondP;


        second.style.filter=

            `blur(
                ${(1-secondP)*4.5}px
            )`;


        second.style.transform=

            `translate3d(
                0,
                ${
                    (
                        1-secondP
                    )
                    *
                    22
                    *
                    direction
                }px,
                0
            )`;

    }



    /* =====================================================
       BODY
    ===================================================== */

    const bodyP=

        range(
            local,
            .45,
            .88
        );


    if(body){

        const direction=

            mode==="outgoing"

            ? -1

            : 1;


        body.style.opacity=
            bodyP;


        body.style.filter=

            `blur(
                ${(1-bodyP)*3}px
            )`;


        body.style.transform=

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



    /* =====================================================
       META / FINAL
    ===================================================== */

    if(extra){

        const extraP=

            range(
                local,
                .64,
                1
            );


        const direction=

            mode==="outgoing"

            ? -1

            : 1;


        extra.style.opacity=
            extraP;


        extra.style.filter=

            `blur(
                ${(1-extraP)*2}px
            )`;


        extra.style.transform=

            `translate3d(
                0,
                ${
                    (
                        1-extraP
                    )
                    *
                    8
                    *
                    direction
                }px,
                0
            )`;

    }

}



/* =========================================================
   09 — LOGOS
========================================================= */

function renderLogos(
    descriptors,
    time
){

    if(mobile)
        return;


    logos.forEach(
        (
            logo,
            globalIndex
        )=>{

            const stageIndex=

                Number(
                    logo.dataset.stage
                );


            const order=

                Number(
                    logo.dataset.order
                    ||
                    0
                );


            const maxOpacity=

                Number(
                    logo.dataset.max
                    ||
                    .70
                );


            const descriptor=

                descriptors[
                    stageIndex
                ];


            if(!descriptor){

                logo.style.opacity="0";

                return;
            }


            const base=
                descriptor.local;


            /*
               Slight sequential arrival.
            */

            const threshold=
                order*.06;


            const local=

                smoothstep(

                    clamp(

                        (
                            base-threshold
                        )

                        /

                        (
                            1-threshold
                        )

                    )

                );


            const enterX=

                Number(
                    logo.dataset.enterX
                    ||
                    0
                );


            const enterY=

                Number(
                    logo.dataset.enterY
                    ||
                    0
                );


            const exitX=

                Number(
                    logo.dataset.exitX
                    ||
                    0
                );


            const exitY=

                Number(
                    logo.dataset.exitY
                    ||
                    0
                );


            let x=0;

            let y=0;


            if(
                descriptor.mode
                ===
                "outgoing"
            ){

                x=

                    exitX

                    *
                    (
                        1-local
                    );


                y=

                    exitY

                    *
                    (
                        1-local
                    );

            }
            else{

                x=

                    enterX

                    *
                    (
                        1-local
                    );


                y=

                    enterY

                    *
                    (
                        1-local
                    );

            }



            /*
               Minimal floating once settled.
            */

            const settled=

                clamp(

                    (
                        local-.78
                    )

                    /
                    .22

                );


            if(!reducedMotion){

                x+=

                    Math.sin(
                        time*.00034
                        +
                        globalIndex*1.42
                    )

                    *
                    1.55

                    *
                    settled;


                y+=

                    Math.cos(
                        time*.00030
                        +
                        globalIndex*1.17
                    )

                    *
                    1.85

                    *
                    settled;

            }


            logo.style.opacity=

                local

                *
                maxOpacity;


            logo.style.filter=

                `blur(
                    ${(1-local)*2.4}px
                )`;


            logo.style.transform=

                `translate(
                    calc(-50% + ${x}px),
                    calc(-50% + ${y}px)
                )
                scale(
                    ${lerp(.90,1,local)}
                )`;

        }
    );

}



/* =========================================================
   10 — PARTICLE TARGETS
========================================================= */

const particleCount=

    mobile

    ? 72

    :

    (
        innerWidth>1500

        ? 255

        : 205
    );


function chaos(index){

    return{

        x:

            .06

            +

            seeded(
                index,
                1
            )

            *
            .88,


        y:

            .15

            +

            seeded(
                index,
                2
            )

            *
            .70

    };

}



function attract(index){

    const lane=
        index%4;


    const total=

        Math.ceil(
            particleCount/4
        );


    const local=

        (
            Math.floor(index/4)

            %
            total
        )

        /

        Math.max(
            1,
            total-1
        );


    const p=

        Math.pow(
            local,
            .88
        );


    const starts=[

        [.05,.20],

        [.05,.80],

        [.95,.22],

        [.95,.78]

    ];


    const start=
        starts[lane];


    const wave=

        Math.sin(
            index*.58
        )

        *
        .023

        *
        (
            1-p
        );


    return{

        x:

            lerp(
                start[0],
                .62,
                p
            ),


        y:

            lerp(
                start[1],
                .50,
                p
            )

            +

            wave

    };

}



function convert(index){

    const columns=15;


    const rows=

        Math.ceil(
            particleCount/columns
        );


    const column=
        index%columns;


    const row=

        Math.floor(
            index/columns
        );


    const p=

        column

        /

        Math.max(
            1,
            columns-1
        );


    const spread=

        lerp(

            .48,

            .07,

            Math.pow(
                p,
                .85
            )

        );


    return{

        x:

            .22

            +

            p*.60,


        y:

            .50

            +

            (
                row

                /

                Math.max(
                    1,
                    rows-1
                )

                -

                .5
            )

            *
            spread

    };

}



function automate(index){

    const columns=17;


    const rows=

        Math.ceil(
            particleCount/columns
        );


    const column=
        index%columns;


    const row=

        Math.floor(
            index/columns
        )

        %
        rows;


    return{

        x:

            .29

            +

            (
                column

                /

                Math.max(
                    1,
                    columns-1
                )
            )

            *
            .60,


        y:

            .27

            +

            (
                row

                /

                Math.max(
                    1,
                    rows-1
                )
            )

            *
            .46

    };

}



function scale(index){

    const p=

        index

        /

        Math.max(
            1,
            particleCount-1
        );


    const lane=
        index%13;


    return{

        x:

            .13

            +

            p*.74,


        y:

            .79

            -

            Math.pow(
                p,
                .83
            )

            *
            .58

            +

            Math.sin(
                p*16
                +
                lane*.38
            )

            *
            .009

            +

            (
                lane-6
            )

            *
            .0047

    };

}



function targetFor(
    stageIndex,
    particleIndex
){

    switch(stageIndex){

        case 1:

            return attract(
                particleIndex
            );


        case 2:

            return convert(
                particleIndex
            );


        case 3:

            return automate(
                particleIndex
            );


        case 4:

            return scale(
                particleIndex
            );


        default:

            return chaos(
                particleIndex
            );

    }

}



/* =========================================================
   11 — CANVAS
========================================================= */

let width=1;

let height=1;

let dpr=1;


let particleData=[];


function resizeCanvas(){

    const rect=
        stage.getBoundingClientRect();


    width=

        Math.max(
            rect.width,
            1
        );


    height=

        mobile

        ? 430

        :

        Math.max(
            rect.height,
            1
        );


    dpr=

        Math.min(

            devicePixelRatio || 1,

            mobile

            ? 1

            : 1.2

        );


    canvas.width=

        Math.round(
            width*dpr
        );


    canvas.height=

        Math.round(
            height*dpr
        );


    canvas.style.width=
        width+"px";


    canvas.style.height=
        height+"px";


    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );


    if(!particleData.length){

        particleData=

            Array.from(

                {
                    length:
                        particleCount
                },

                (_,index)=>({

                    size:

                        .45

                        +

                        seeded(
                            index,
                            4
                        )

                        *
                        .9,


                    alpha:

                        .14

                        +

                        seeded(
                            index,
                            5
                        )

                        *
                        .40,


                    phase:

                        seeded(
                            index,
                            6
                        )

                        *
                        Math.PI
                        *
                        2

                })

            );

    }

}


resizeCanvas();


addEventListener(

    "resize",

    resizeCanvas,

    {
        passive:true
    }

);



/* =========================================================
   12 — POINTER
========================================================= */

let pointerActive=false;


let mouseX=-9999;

let mouseY=-9999;


let glowTargetX=0;

let glowTargetY=0;


let glowX=0;

let glowY=0;


if(
    !mobile &&
    !coarse
){

    stage.addEventListener(

        "pointerenter",

        ()=>{

            pointerActive=true;


            section.classList.add(
                "pointer-active"
            );

        }

    );


    stage.addEventListener(

        "pointerleave",

        ()=>{

            pointerActive=false;


            section.classList.remove(
                "pointer-active"
            );

        }

    );


    stage.addEventListener(

        "pointermove",

        event=>{

            const rect=
                stage.getBoundingClientRect();


            mouseX=

                event.clientX

                -

                rect.left;


            mouseY=

                event.clientY

                -

                rect.top;


            glowTargetX=
                mouseX;


            glowTargetY=
                mouseY;

        },

        {
            passive:true
        }

    );

}



/* =========================================================
   13 — STAGE STRENGTH
========================================================= */

function stageStrength(
    index,
    state
){

    if(
        state.from
        ===
        state.to
    ){

        return (

            index===state.from

            ? 1

            : 0

        );

    }


    if(index===state.from){

        return (
            1-state.t
        );

    }


    if(index===state.to){

        return state.t;

    }


    return 0;

}



/* =========================================================
   14 — ATTRACT GLOW
========================================================= */

function drawAttractGlow(
    strength
){

    if(strength<=.01)
        return;


    const x=
        width*.62;


    const y=
        height*.50;


    const radius=

        Math.min(
            width,
            height
        )

        *
        .14;


    const gradient=

        ctx.createRadialGradient(

            x,
            y,
            0,

            x,
            y,
            radius

        );


    gradient.addColorStop(

        0,

        `rgba(
            115,
            94,
            255,
            ${.11*strength}
        )`

    );


    gradient.addColorStop(

        .35,

        `rgba(
            84,
            118,
            255,
            ${.045*strength}
        )`

    );


    gradient.addColorStop(

        1,

        "rgba(90,80,255,0)"

    );


    ctx.fillStyle=
        gradient;


    ctx.beginPath();


    ctx.arc(
        x,
        y,
        radius,
        0,
        Math.PI*2
    );


    ctx.fill();

}



/* =========================================================
   15 — CONVERT PULSE
========================================================= */

function drawConvertPulse(
    strength,
    time
){

    if(strength<=.01)
        return;


    const travel=

        reducedMotion

        ? .70

        :

        (
            time*.00022
        )

        %
        1;


    const x=

        lerp(
            width*.23,
            width*.82,
            travel
        );


    const spread=

        lerp(
            height*.17,
            0,
            travel
        );


    const y=

        height*.50

        +

        Math.sin(
            travel*Math.PI*2
        )

        *
        spread
        *
        .16;


    const radius=15;


    const gradient=

        ctx.createRadialGradient(

            x,
            y,
            0,

            x,
            y,
            radius

        );


    gradient.addColorStop(

        0,

        `rgba(
            255,
            255,
            255,
            ${.88*strength}
        )`

    );


    gradient.addColorStop(

        .24,

        `rgba(
            185,
            120,
            255,
            ${.45*strength}
        )`

    );


    gradient.addColorStop(

        1,

        "rgba(135,90,255,0)"

    );


    ctx.fillStyle=
        gradient;


    ctx.beginPath();


    ctx.arc(
        x,
        y,
        radius,
        0,
        Math.PI*2
    );


    ctx.fill();

}



/* =========================================================
   16 — AUTOMATION NETWORK
========================================================= */

function drawAutomation(
    strength,
    time,
    positions
){

    if(strength<=.01)
        return;


    const columns=17;


    ctx.save();


    ctx.strokeStyle=
        "rgba(135,108,255,.80)";


    ctx.lineWidth=.5;


    ctx.globalAlpha=
        strength*.065;


    for(
        let index=0;
        index<
        Math.min(
            positions.length-18,
            170
        );
        index+=4
    ){

        const a=
            positions[index];


        const right=

            positions[
                Math.min(
                    index+1,
                    positions.length-1
                )
            ];


        const down=

            positions[
                Math.min(
                    index+columns,
                    positions.length-1
                )
            ];


        ctx.beginPath();


        ctx.moveTo(
            a.x,
            a.y
        );


        ctx.lineTo(
            right.x,
            right.y
        );


        ctx.stroke();


        ctx.beginPath();


        ctx.moveTo(
            a.x,
            a.y
        );


        ctx.lineTo(
            down.x,
            down.y
        );


        ctx.stroke();

    }


    ctx.restore();



    /* packets */

    const pairs=[

        [23,24],

        [74,91],

        [118,119]

    ];


    pairs.forEach(
        (
            pair,
            packetIndex
        )=>{

            const a=

                positions[
                    Math.min(
                        pair[0],
                        positions.length-1
                    )
                ];


            const b=

                positions[
                    Math.min(
                        pair[1],
                        positions.length-1
                    )
                ];


            const travel=

                reducedMotion

                ? .5

                :

                (
                    time*.00026

                    +

                    packetIndex*.31
                )

                %
                1;


            ctx.save();


            ctx.globalAlpha=
                strength*.80;


            ctx.beginPath();


            ctx.arc(

                lerp(
                    a.x,
                    b.x,
                    travel
                ),

                lerp(
                    a.y,
                    b.y,
                    travel
                ),

                2.1,

                0,

                Math.PI*2

            );


            ctx.fillStyle=
                "#b99cff";


            ctx.shadowBlur=10;


            ctx.shadowColor=
                "#8f6fff";


            ctx.fill();


            ctx.restore();

        }
    );

}



/* =========================================================
   17 — SCALE
========================================================= */

function scalePoint(t){

    const p0={
        x:width*.13,
        y:height*.79
    };


    const p1={
        x:width*.38,
        y:height*.79
    };


    const p2={
        x:width*.64,
        y:height*.44
    };


    const p3={
        x:width*.87,
        y:height*.21
    };


    const u=
        1-t;


    return{

        x:

            u*u*u*p0.x

            +

            3*u*u*t*p1.x

            +

            3*u*t*t*p2.x

            +

            t*t*t*p3.x,


        y:

            u*u*u*p0.y

            +

            3*u*u*t*p1.y

            +

            3*u*t*t*p2.y

            +

            t*t*t*p3.y

    };

}



function drawScale(
    strength,
    time
){

    if(strength<=.01)
        return;


    const gradient=

        ctx.createLinearGradient(

            width*.13,
            height*.79,

            width*.87,
            height*.21

        );


    gradient.addColorStop(
        0,
        "#785cff"
    );


    gradient.addColorStop(
        .52,
        "#db55db"
    );


    gradient.addColorStop(
        1,
        "#ff6b86"
    );


    ctx.save();


    ctx.globalAlpha=
        strength*.12;


    ctx.strokeStyle=
        gradient;


    ctx.lineWidth=1;


    ctx.beginPath();


    ctx.moveTo(
        width*.13,
        height*.79
    );


    ctx.bezierCurveTo(

        width*.38,
        height*.79,

        width*.64,
        height*.44,

        width*.87,
        height*.21

    );


    ctx.stroke();


    ctx.restore();



    /* upward pulse */

    const travel=

        reducedMotion

        ? .72

        :

        (
            time*.00018
        )

        %
        1;


    const point=
        scalePoint(
            travel
        );


    const glow=

        ctx.createRadialGradient(

            point.x,
            point.y,
            0,

            point.x,
            point.y,
            15

        );


    glow.addColorStop(

        0,

        `rgba(
            255,
            238,
            255,
            ${.92*strength}
        )`

    );


    glow.addColorStop(

        .25,

        `rgba(
            237,
            95,
            203,
            ${.50*strength}
        )`

    );


    glow.addColorStop(

        1,

        "rgba(216,85,219,0)"

    );


    ctx.fillStyle=
        glow;


    ctx.beginPath();


    ctx.arc(
        point.x,
        point.y,
        15,
        0,
        Math.PI*2
    );


    ctx.fill();

}



/* =========================================================
   18 — PARTICLES

   No spring memory.

   Particle composition is derived from the
   current stage progress.

   Therefore reverse scrolling stays stable.
========================================================= */

// Project a rotating bundle of rings into the existing canvas. Each
// chapter moves the focal point to the open side of its text.
function drawSignalField(state,time){
    const blend = values=>lerp(values[state.from],values[state.to],state.t);
    const cx=width*blend([.5,.76,.32,.76,.5]);
    const cy=height*.51;
    const radius=Math.min(height*.45,width*blend([.37,.19,.18,.19,.36]));
    const clock=time*.00022;
    const twist=blend([.12,.1,.03,.2,.06]);
    const depth=blend([.57,.68,.47,.83,.5]);
    const count=mobile?7:15, steps=mobile?64:112;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(blend([-.24,-.65,.42,-.32,.15])+.08*Math.sin(clock));
    ctx.globalCompositeOperation='lighter';
    const spectrum=ctx.createLinearGradient(-radius,0,radius,0);
    spectrum.addColorStop(0,'#279bff');
    spectrum.addColorStop(.48,'#7252ff');
    spectrum.addColorStop(1,'#f052de');
    ctx.strokeStyle=spectrum;
    ctx.fillStyle='#c3e5ff';
    for(let i=0;i<count;i++){
        const u=i/count, a=6.283185*u+clock;
        const r=radius*(.84+.15*Math.cos(a));
        const tilt=depth+.13*Math.sin(a);
        ctx.beginPath();
        let px=0,py=0;
        for(let k=0;k<=steps;k++){
            const b=k/steps*Math.PI*2;
            const z=Math.sin(b)*.21+.09*Math.sin(a);
            const p=r/(1-z);
            const x=p*Math.cos(b);
            const y=p*(tilt*Math.sin(b)+.14*Math.sin(a)+twist*Math.cos(2*b+clock+a*.21));
            ctx.lineTo(x,y);
            if(k===Math.floor(steps*((u+clock*.15)%1))){px=x;py=y}
        }
        ctx.globalAlpha=.09+.17*(1+Math.cos(a))*.5;
        ctx.stroke();
        ctx.globalAlpha=.45;
        ctx.beginPath();
        ctx.arc(px,py,1.4+.7*Math.cos(a),0,Math.PI*2);
        ctx.fill();
    }
    ctx.restore();
}

function renderParticles(
    state,
    time
){

    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    drawSignalField(state,time);
    if(state.from===0 && state.to===0) return;
    const positions=[];


    particleData.forEach(
        (
            particle,
            index
        )=>{

            const from=

                targetFor(
                    state.from,
                    index
                );


            const to=

                targetFor(
                    state.to,
                    index
                );


            let x=

                lerp(
                    from.x,
                    to.x,
                    state.t
                )

                *
                width;


            let y=

                lerp(
                    from.y,
                    to.y,
                    state.t
                )

                *
                height;



            /* CHAOS drift */

            const chaosPower=

                stageStrength(
                    0,
                    state
                );


            if(
                chaosPower>.01
                &&
                !reducedMotion
            ){

                x+=

                    Math.sin(
                        time*.00029
                        +
                        particle.phase
                    )

                    *
                    2.8

                    *
                    chaosPower;


                y+=

                    Math.cos(
                        time*.00026
                        +
                        particle.phase
                    )

                    *
                    2.3

                    *
                    chaosPower;

            }



            /* POINTER */

            if(pointerActive){

                const dx=
                    x-mouseX;


                const dy=
                    y-mouseY;


                const distance=

                    Math.sqrt(
                        dx*dx
                        +
                        dy*dy
                    );


                const radius=125;


                if(
                    distance<radius
                    &&
                    distance>0
                ){

                    const force=

                        1

                        -

                        distance/radius;


                    x+=

                        (
                            dx/distance
                        )

                        *
                        force
                        *
                        21;


                    y+=

                        (
                            dy/distance
                        )

                        *
                        force
                        *
                        21;

                }

            }


            positions.push({
                x,
                y
            });



            const breathe=

                reducedMotion

                ? 1

                :

                .77

                +

                Math.sin(
                    time*.00085
                    +
                    particle.phase
                )

                *
                .23;


            const horizontal=

                x

                /

                Math.max(
                    width,
                    1
                );


            const red=

                74

                +

                horizontal*170;


            const green=

                113

                -

                horizontal*33;


            ctx.beginPath();


            ctx.arc(

                x,

                y,

                particle.size,

                0,

                Math.PI*2

            );


            ctx.fillStyle=

                `rgba(
                    ${red|0},
                    ${green|0},
                    255,
                    ${
                        particle.alpha
                        *
                        breathe
                    }
                )`;


            ctx.fill();

        }
    );


    drawAttractGlow(

        stageStrength(
            1,
            state
        )

    );


    drawConvertPulse(

        stageStrength(
            2,
            state
        ),

        time

    );


    drawAutomation(

        stageStrength(
            3,
            state
        ),

        time,

        positions

    );


    drawScale(

        stageStrength(
            4,
            state
        ),

        time

    );

}



/* =========================================================
   19 — VISIBILITY PERFORMANCE
========================================================= */

let visible=true;


const observer=

    new IntersectionObserver(

        entries=>{

            const nowVisible=

                entries[0]
                .isIntersecting;


            /*
               If section was completely offscreen and
               returns, synchronize instead of catching
               up from stale progress.
            */

            if(
                nowVisible
                &&
                !visible
            ){

                measure();

                displayRaw=
                    targetRaw;

            }


            visible=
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
   20 — MASTER LOOP
========================================================= */

function frame(time){

    requestAnimationFrame(
        frame
    );


    if(!visible)
        return;


    /*
       Always make sure physical position is current.
    */

    measure();



    /* =====================================================
       SOFTEN WHEEL / TRACKPAD STEPS

       This is NOT a played timeline.

       It simply eases visual state toward current scroll.
       Reverse scrolling works identically.
    ===================================================== */

    if(reducedMotion){

        displayRaw=
            targetRaw;

    }
    else{

        displayRaw+=

            (
                targetRaw
                -
                displayRaw
            )

            *
            .115;

    }


    /*
       Prevent endless microscopic catching-up.
    */

    if(
        Math.abs(
            targetRaw-displayRaw
        )
        <
        .00005
    ){

        displayRaw=
            targetRaw;

    }



    const narrative=

        narrativeProgress(
            displayRaw
        );


    const state=

        getState(
            narrative
        );



    /* =====================================================
       BUILD DESCRIPTORS
    ===================================================== */

    const descriptors=

        scenes.map(
            (
                scene,
                index
            )=>{

                if(
                    index===0
                    &&
                    displayRaw<=ENTRY_RUNWAY
                ){

                    return chaosEntryDescriptor();

                }


                return sceneDescriptor(
                    index,
                    state
                );

            }
        );



    /* =====================================================
       DOM SCENES
    ===================================================== */

    if(!mobile){

        scenes.forEach(
            (
                scene,
                index
            )=>{

                renderScene(

                    scene,

                    index,

                    descriptors[index]

                );

            }
        );


        renderLogos(

            descriptors,

            time

        );

    }



    /* =====================================================
       COUNTER
    ===================================================== */

    if(currentLabel){

        const number = "0"+state.active;
        if(currentLabel.textContent!==number) currentLabel.textContent=number;

    }



    /* =====================================================
       NAV
    ===================================================== */

    navButtons.forEach(
        (
            button,
            index
        )=>{

            button.setAttribute('aria-pressed', String(index === state.active - 1));
            button.classList.toggle(

                "is-active",

                index===
                state.active-1

            );

        }
    );



    /* =====================================================
       PROGRESS
    ===================================================== */

    if(progressBar){

        progressBar.style.width=

            (
                displayRaw*100
            )

            +
            "%";

    }



    /* =====================================================
       PARTICLE WORLD
    ===================================================== */

    renderParticles(
        state,
        time
    );



    /* =====================================================
       POINTER GLOW
    ===================================================== */

    if(pointerGlow){

        glowX+=

            (
                glowTargetX
                -
                glowX
            )

            *
            .075;


        glowY+=

            (
                glowTargetY
                -
                glowY
            )

            *
            .075;


        pointerGlow.style.transform=

            `translate3d(
                ${glowX}px,
                ${glowY}px,
                0
            )`;

    }

}


requestAnimationFrame(
    frame
);



/* =========================================================
   21 — SIDE NAVIGATION
========================================================= */

const narrativeTargets={

    1:.315,

    2:.525,

    3:.735,

    4:.945

};


function narrativeToRaw(
    narrative
){

    return (

        ENTRY_RUNWAY

        +

        narrative

        *
        (
            1-ENTRY_RUNWAY
        )

    );

}


navButtons.forEach(
    button=>{

        button.addEventListener(

            "click",

            ()=>{

                const index=

                    Number(
                        button.dataset.scene
                    );


                const narrative=

                    narrativeTargets[
                        index
                    ];


                const physical=

                    narrativeToRaw(
                        narrative
                    );


                const rect=

                    section
                    .getBoundingClientRect();


                const sectionStart=

                    scrollY

                    +

                    rect.top;


                const available=

                    section.offsetHeight

                    -

                    innerHeight;


                scrollTo({

                    top:

                        sectionStart

                        +

                        available
                        *
                        physical,

                    behavior:
                        "smooth"

                });

            }

        );

    }
);



/* =========================================================
   22 — MOBILE
========================================================= */

function showStackedScenes(){


    scenes.forEach(
        scene=>{

            scene.style.opacity="1";

            scene.style.pointerEvents="auto";


            const elements=

                scene.querySelectorAll(

                    ".sxg11x-eyebrow," +
                    ".sxg11x-word," +
                    ".sxg11x-second-line," +
                    ".sxg11x-body," +
                    ".sxg11x-meta," +
                    ".sxg11x-final"

                );


            elements.forEach(
                element=>{

                    element.style.opacity="1";

                    element.style.transform="none";

                    element.style.filter="none";

                }
            );

        }
    );


    logos.forEach(
        logo=>{

            const stageIndex=

                Number(
                    logo.dataset.stage
                );


            logo.style.opacity=

                stageIndex===0

                ? ".30"

                : ".65";


            logo.style.transform="none";

            logo.style.filter="none";

        }
    );

}




if (mobile) showStackedScenes();
smallScreen.addEventListener('change', event => {
    mobile = event.matches;
    sync();
    if (mobile) showStackedScenes();
});

/* =========================================================
   23 — STATE SYNCHRONIZATION
========================================================= */

function sync(){

    measure();

    resizeCanvas();


    /*
       Important after layout changes.
    */

    displayRaw=
        targetRaw;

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

    const resizeObserver=

        new ResizeObserver(
            ()=>{

                resizeCanvas();

                measure();

            }
        );


    resizeObserver.observe(
        section
    );

}

})();
