

(async()=>{

"use strict";


/* =========================================================
   INIT
========================================================= */

const hero =
    document.querySelector(".sx6");


if(
    !hero ||
    hero.dataset.ready==="1"
)
    return;


hero.dataset.ready="1";
hero.dataset.letters='waiting';
setTimeout(()=>{if(hero.dataset.letters==='waiting') hero.dataset.letters='ready'},3000);
if(matchMedia("(prefers-reduced-motion: reduce)").matches){hero.dataset.ready="fallback";return;}


const mobile =
    matchMedia(
        "(max-width:767px)"
    ).matches;


const coarse =
    matchMedia(
        "(pointer:coarse)"
    ).matches;



/* =========================================================
   LOAD GSAP ONCE
========================================================= */

function loadScriptOnce(src,test){

    if(test())
        return Promise.resolve();


    const previous =
        [...document.scripts]
        .find(
            script=>
                script.src===src
        );


    if(previous){

        return new Promise(resolve=>{

            if(test()){

                resolve();

                return;
            }


            previous.addEventListener(
                "load",
                resolve,
                {once:true}
            );

        });

    }


    return new Promise(
        (resolve,reject)=>{

            const script =
                document.createElement(
                    "script"
                );


            script.src=src;const sxIntegrity={"/vendor/gsap.min.js":"sha384-HOvlOYPIs/zjoIkWUGXkVmXsjr8GuZLV+Q+rcPwmJOVZVpvTSXQChiN4t9Euv9Vc","/vendor/ScrollTrigger.min.js":"sha384-P8VzCVnT9NBUkMrpcIZrJbA7EBjJvh/fJS6PmP+4nLIM284DtsImIv8D0fFjIkeh"};if(sxIntegrity[src]){script.integrity=sxIntegrity[src];script.crossOrigin="anonymous";}

            script.async=true;

            script.onload=resolve;

            script.onerror=reject;


            document.head
                .appendChild(script);

        }
    );

}


try{

    await loadScriptOnce(
        "/vendor/gsap.min.js",
        ()=>!!window.gsap
    );


    await loadScriptOnce(
        "/vendor/ScrollTrigger.min.js",
        ()=>!!window.ScrollTrigger
    );

}
catch(error){

    console.warn(
        "Sphonix GSAP load failed",
        error
    );

}



/* =========================================================
   THREE
========================================================= */

let THREE;


try{

    THREE =
        await import(
            "/vendor/three.module.js"
        );

}
catch(error){

    console.warn(
        "Sphonix Three.js load failed",
        error
    );

    return;

}



/* =========================================================
   ELEMENTS
========================================================= */

const canvas =
    hero.querySelector(
        ".sx6-canvas"
    );


const webgl =
    hero.querySelector(
        ".sx6-webgl"
    );


const pointerGlow =
    hero.querySelector(
        ".sx6-pointer-glow"
    );


const typeWorld =
    hero.querySelector(
        ".sx6-type-world"
    );


const lines =
    hero.querySelectorAll(
        ".sx6-line"
    );


const kicker =
    hero.querySelector(
        ".sx6-kicker"
    );


const support =
    hero.querySelector(
        ".sx6-support"
    );


const bottom =
    hero.querySelector(
        ".sx6-bottom"
    );


const handoff =
    hero.querySelector(
        ".sx6-handoff"
    );



/* =========================================================
   THREE SETUP
========================================================= */

const scene =
    new THREE.Scene();


scene.fog =
    new THREE.FogExp2(
        0x020207,
        mobile ? .085 : .060
    );


const camera =
    new THREE.PerspectiveCamera(
        mobile ? 43 : 35,
        1,
        .1,
        35
    );


const renderer =
    new THREE.WebGLRenderer({

        canvas,

        alpha:true,

        antialias:
            !mobile,

        powerPreference:
            "high-performance"

    });


renderer.setClearColor(
    0x000000,
    0
);


renderer.setPixelRatio(

    Math.min(

        devicePixelRatio || 1,

        mobile
        ? 1
        : 1.25

    )

);


renderer.outputColorSpace =
    THREE.SRGBColorSpace;


renderer.toneMapping =
    THREE.ACESFilmicToneMapping;


renderer.toneMappingExposure =
    1.06;



/* =========================================================
   WORLD
========================================================= */

const world =
    new THREE.Group();


scene.add(world);



/* =========================================================
   MATERIALS
========================================================= */

const titanium =
    new THREE.MeshStandardMaterial({

        color:0x101018,

        metalness:.86,

        roughness:.22

    });


const violet =
    new THREE.MeshStandardMaterial({

        color:0x34225e,

        metalness:.68,

        roughness:.20,

        emissive:0x0d061c,

        emissiveIntensity:.28

    });


const graphite =
    new THREE.MeshStandardMaterial({

        color:0x08080e,

        metalness:.70,

        roughness:.28

    });



/* =========================================================
   MONOLITH
========================================================= */

const parts=[];


function createBlade(
    width,
    height,
    skew,
    x,
    y,
    z,
    rotation,
    material
){

    const shape =
        new THREE.Shape();


    const w =
        width/2;


    const h =
        height/2;


    shape.moveTo(
        -w + skew*.5,
        h
    );


    shape.lineTo(
        w + skew*.5,
        h
    );


    shape.lineTo(
        w - skew*.5,
        -h
    );


    shape.lineTo(
        -w - skew*.5,
        -h
    );


    shape.closePath();


    const geometry =
        new THREE.ExtrudeGeometry(

            shape,

            {

                depth:.36,

                steps:1,

                bevelEnabled:true,

                bevelSegments:
                    mobile ? 1 : 2,

                bevelSize:.045,

                bevelThickness:.045

            }

        );


    geometry.center();


    const mesh =
        new THREE.Mesh(
            geometry,
            material
        );


    mesh.position.set(
        x,y,z
    );


    mesh.rotation.z =
        rotation;


    world.add(mesh);


    const edge =
        new THREE.LineSegments(

            new THREE.EdgesGeometry(
                geometry,
                25
            ),

            new THREE.LineBasicMaterial({

                color:
                    0x806cff,

                transparent:true,

                opacity:.15

            })

        );


    mesh.add(edge);


    parts.push({

        mesh,

        edge,

        origin:{
            x,y,z,
            r:rotation
        },

        scatter:{

            x:
                (Math.random()-.5)
                * 4.1,

            y:
                (Math.random()-.5)
                * 3.0,

            z:
                (Math.random()-.5)
                * 2.1,

            r:
                (Math.random()-.5)
                * .95

        }

    });

}


createBlade(
    4.1,.59,.72,
    .29,1.43,.06,-.05,
    violet
);


createBlade(
    3.05,.54,-1.02,
    -.34,.70,.17,-.20,
    titanium
);


createBlade(
    3.90,.61,.29,
    0,0,-.02,.03,
    graphite
);


createBlade(
    3.05,.54,1.02,
    .34,-.70,.17,-.20,
    titanium
);


createBlade(
    4.1,.59,-.72,
    -.29,-1.43,.06,.05,
    violet
);



/* =========================================================
   LIGHTING
========================================================= */

scene.add(

    new THREE.AmbientLight(
        0xffffff,
        .34
    )

);


function addLight(
    color,
    intensity,
    x,
    y,
    z
){

    const light =
        new THREE.PointLight(

            color,

            intensity,

            12,

            2

        );


    light.position.set(
        x,y,z
    );


    scene.add(light);


    return light;

}


addLight(
    0x397cff,
    7,
    -4,3,4.5
);


addLight(
    0x765aff,
    9,
    3,.8,3.7
);


addLight(
    0xca4cff,
    4,
    2,-3,3
);


const pointerLight =
    addLight(
        0x826aff,
        0,
        0,0,4
    );



/* =========================================================
   PARTICLE / FRAGMENT FIELD
========================================================= */

const fragmentCount =
    mobile ? 14 : 38;


const fragmentGeometry =
    new THREE.TetrahedronGeometry(
        .05,
        0
    );


const fragmentMaterial =
    new THREE.MeshBasicMaterial({

        color:0x947aff,

        transparent:true,

        opacity:0

    });


const fragments =
    new THREE.InstancedMesh(

        fragmentGeometry,

        fragmentMaterial,

        fragmentCount

    );


world.add(fragments);


const fragmentData=[];


const dummy =
    new THREE.Object3D();


for(let i=0;i<fragmentCount;i++){

    const angle =
        Math.random()
        * Math.PI
        * 2;


    const radius =
        Math.random()
        * 2;


    const base =
        new THREE.Vector3(

            Math.cos(angle)
            * radius
            * .55,

            (Math.random()-.5)
            * 3,

            (Math.random()-.5)
            * .8

        );


    const direction =
        base.clone()
        .add(

            new THREE.Vector3(

                (Math.random()-.5)*2,

                (Math.random()-.5)*2,

                (Math.random()-.5)*2.8

            )

        )
        .normalize()
        .multiplyScalar(

            1.2
            +
            Math.random()*3.4

        );


    fragmentData.push({
        base,
        direction,
        rotation:
            Math.random()*Math.PI
    });


    dummy.position.copy(base);

    dummy.scale.setScalar(.65);

    dummy.updateMatrix();


    fragments.setMatrixAt(
        i,
        dummy.matrix
    );

}


fragments.instanceMatrix.needsUpdate=true;



/* =========================================================
   BACKGROUND DUST
========================================================= */

const dustCount =
    mobile ? 50 : 130;


const dustArray =
    new Float32Array(
        dustCount*3
    );


for(let i=0;i<dustCount;i++){

    dustArray[i*3] =
        (Math.random()-.5)*15;


    dustArray[i*3+1] =
        (Math.random()-.5)*9;


    dustArray[i*3+2] =
        (Math.random()-.5)*8;

}


const dustGeometry =
    new THREE.BufferGeometry();


dustGeometry.setAttribute(

    "position",

    new THREE.BufferAttribute(
        dustArray,
        3
    )

);


const dustMaterial =
    new THREE.PointsMaterial({

        color:0x806cff,

        size:
            mobile ? .012 : .017,

        opacity:.24,

        transparent:true,

        depthWrite:false

    });


const dust =
    new THREE.Points(
        dustGeometry,
        dustMaterial
    );


scene.add(dust);

// One draw call for the two wings of light. Let the existing render loop
// drive the phase, pointer response and fade into the next scene.
const strands = mobile ? 18 : 40;
const samples = mobile ? 70 : 150;
const vertices = [];
for(let row=0; row<strands; row++){
    for(let step=0; step<samples; step++){
        const v=row/(strands-1);
        vertices.push(step/samples,v,0,(step+1)/samples,v,0);
    }
}
const weave = new THREE.BufferGeometry();
weave.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
const silk = new THREE.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{phase:{value:0},drift:{value:new THREE.Vector2()},fade:{value:1}},
    vertexShader:`
      uniform float phase;
      uniform vec2 drift;
      varying vec3 tint;
      varying float strength;
      void main(){
        float x=position.x*2.-1.;
        float v=position.y;
        float t=phase*.38;
        float wave=sin(4.4*x+t+v*1.75+drift.x*.45);
        float y=.08 + .32*wave + (v-.5)*.49*cos(x*6.-t*.9) - drift.y*.12;
        y+=.1*sin(7.*x-t+v*1.3);
        gl_Position=vec4(x,y,0.,1.);
        tint=mix(vec3(.10,.48,1.),vec3(.88,.19,1.),smoothstep(-.9,.95,x));
        float flare=pow(max(0.,cos(x*4.-t*2.+v*.5)),12.);
        strength=smoothstep(.26,.86,abs(x))*(.09+.23*v+.37*flare);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float strength;
      uniform float fade;
      void main(){gl_FragColor=vec4(tint,strength*fade);}
    `
});
const ribbons = new THREE.LineSegments(weave,silk);
ribbons.frustumCulled=false;
ribbons.renderOrder=9;
scene.add(ribbons);



/* =========================================================
   STATE
========================================================= */

const state={

    cameraZ:
        mobile
        ? 8.8
        : 8.35,

    scroll:0,

    breakup:0

};


camera.position.z =
    mobile
    ? 8.8
    : 5;


world.scale.setScalar(
    mobile
    ? .88
    : 1.18
);


world.rotation.set(
    -.04,
    -.40,
    -.07
);



/* =========================================================
   POINTER
========================================================= */

let targetX=0;
let targetY=0;

let pointerX=0;
let pointerY=0;


let lightTargetX =
    innerWidth/2;


let lightTargetY =
    innerHeight/2;


let lightX =
    lightTargetX;


let lightY =
    lightTargetY;


if(
    !mobile &&
    !coarse
){

    hero.addEventListener(

        "pointerenter",

        ()=>{

            hero.classList.add(
                "pointer-active"
            );


            pointerLight.intensity=3.5;

        }

    );


    hero.addEventListener(

        "pointerleave",

        ()=>{

            hero.classList.remove(
                "pointer-active"
            );


            targetX=0;

            targetY=0;

            pointerLight.intensity=0;

        }

    );


    hero.addEventListener(

        "pointermove",

        event=>{

            const rect =
                hero.getBoundingClientRect();


            targetX =

                (
                    (
                        event.clientX
                        -
                        rect.left
                    )
                    /
                    rect.width
                )
                * 2
                -
                1;


            targetY =

                (
                    (
                        event.clientY
                        -
                        rect.top
                    )
                    /
                    rect.height
                )
                * 2
                -
                1;


            lightTargetX =

                event.clientX
                -
                rect.left;


            lightTargetY =

                event.clientY
                -
                rect.top;

        },

        {
            passive:true
        }

    );

}



/* =========================================================
   SIZE
========================================================= */

function resize(){

    const rect =
        hero.getBoundingClientRect();


    const width =
        Math.max(
            rect.width,
            1
        );


    const height =
        Math.max(
            rect.height,
            1
        );


    camera.aspect =
        width/height;


    camera.updateProjectionMatrix();


    renderer.setSize(
        width,
        height,
        false
    );

}


resize();


addEventListener(
    "resize",
    resize,
    {passive:true}
);



/* =========================================================
   PERFORMANCE VISIBILITY
========================================================= */

let visible=true;


const observer =
    new IntersectionObserver(

        entries=>{

            visible =
                entries[0].isIntersecting;

        },

        {
            threshold:.01
        }

    );


observer.observe(hero);



/* =========================================================
   RENDER LOOP
========================================================= */

const clock =
    new THREE.Clock();


function render(){

    requestAnimationFrame(render);


    if(!visible)
        return;


    const time =
        clock.getElapsedTime();


    pointerX +=
        (targetX-pointerX)*.045;


    pointerY +=
        (targetY-pointerY)*.045;



    /* camera */

    camera.position.x =

        pointerX
        *
        (
            mobile
            ? .025
            : .24
        );


    camera.position.y =

        -pointerY
        *
        (
            mobile
            ? .02
            : .15
        );


    camera.position.z =
        state.cameraZ;


    camera.lookAt(
        0,0,0
    );



    /* monolith */

    world.rotation.y +=

        (

            (
                -.04
                +
                pointerX*.10
                +
                state.scroll*.28
            )

            -
            world.rotation.y

        )
        *.04;


    world.rotation.x +=

        (

            (
                -.02
                -
                pointerY*.05
                +
                state.scroll*.05
            )

            -
            world.rotation.x

        )
        *.04;


    world.rotation.z =

        -.012

        +

        Math.sin(
            time*.20
        )
        *.010

        +

        state.scroll*.07;



    /* breakup */

    const breakup =
        state.breakup;


    parts.forEach(
        (part,index)=>{

            const origin =
                part.origin;


            const scatter =
                part.scatter;


            part.mesh.position.set(

                origin.x
                +
                scatter.x*breakup,

                origin.y
                +
                scatter.y*breakup,

                origin.z
                +
                scatter.z*breakup

            );


            part.mesh.rotation.z =

                origin.r

                +

                Math.sin(
                    time*.20+index
                )
                *.005

                +

                scatter.r
                * breakup;


            part.edge.material.opacity =

                .15
                *
                (
                    1
                    -
                    breakup*.88
                );

        }

    );



    /* fragments only during breakup */

    if(breakup>.001){

        fragmentMaterial.opacity =

            Math.min(
                .70,
                breakup*.75
            );


        fragmentData.forEach(
            (item,index)=>{

                dummy.position
                    .copy(item.base);


                dummy.position
                    .addScaledVector(
                        item.direction,
                        breakup
                    );


                dummy.rotation.set(

                    item.rotation
                    +
                    breakup*1.2,

                    item.rotation*.5
                    +
                    time*.025,

                    item.rotation
                    +
                    breakup

                );


                dummy.scale.setScalar(

                    .52

                    +

                    Math.sin(
                        index+time
                    )
                    *.08

                );


                dummy.updateMatrix();


                fragments.setMatrixAt(

                    index,

                    dummy.matrix

                );

            }
        );


        fragments.instanceMatrix
            .needsUpdate=true;

    }
    else{

        fragmentMaterial.opacity=0;

    }



    /* background dust */

    dust.rotation.y =
        time*.004;


    dust.rotation.z =
        -time*.002;


    dust.position.z =
        state.scroll*1.5;



    /* pointer light */

    pointerLight.position.x =
        pointerX*3.5;


    pointerLight.position.y =
        -pointerY*2.3;



    /* DOM light */

    if(pointerGlow){

        lightX +=

            (
                lightTargetX
                -
                lightX
            )
            *.08;


        lightY +=

            (
                lightTargetY
                -
                lightY
            )
            *.08;


        pointerGlow.style.transform =

            `translate3d(
                ${lightX}px,
                ${lightY}px,
                0
            )`;

    }



    /* typography micro depth */

    if(
        typeWorld &&
        !mobile
    ){

        typeWorld.style.transform =

            `perspective(1200px)
             rotateY(${pointerX*.8}deg)
             rotateX(${-pointerY*.45}deg)
             translate3d(
                ${pointerX*3}px,
                ${pointerY*2}px,
                0
             )`;

    }


    silk.uniforms.phase.value=time;
    silk.uniforms.drift.value.set(pointerX,pointerY);
    silk.uniforms.fade.value=Math.max(0,1-state.scroll*2);
    renderer.render(
        scene,
        camera
    );

}


render();



/* =========================================================
   GSAP — V6.1 REPLAY-SAFE MOTION RUNTIME

   DESIGN IS UNCHANGED.
   This block only replaces the old scroll-animation engine.

   WHY:
   - The intro timeline and ScrollTrigger timeline previously
     wrote to the same properties at the same time.
   - ScrollTrigger could capture an unfinished intro state.
   - On reverse / second visit, those captured values could
     return to the wrong state.

   NOW:
   - Intro still runs once and looks the same.
   - Scroll state is calculated deterministically from the
     current ScrollTrigger progress.
   - Reverse scrolling reconstructs the exact Hero state.
   - Second / third / tenth visit does not need refresh.
========================================================= */

if(
    window.gsap &&
    window.ScrollTrigger
){

    const gsap =
        window.gsap;


    const ScrollTrigger =
        window.ScrollTrigger;


    gsap.registerPlugin(
        ScrollTrigger
    );


    /* =====================================================
       HELPERS
    ===================================================== */

    const clamp01 =
        value=>
            Math.max(
                0,
                Math.min(
                    1,
                    value
                )
            );


    const mix =
        (a,b,t)=>
            a+(b-a)*t;


    const smooth =
        value=>{

            value =
                clamp01(value);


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

        };


    const phase =
        (
            progress,
            start,
            end
        )=>{

            if(end<=start)
                return progress>=end ? 1 : 0;


            return smooth(

                (
                    progress-start
                )

                /

                (
                    end-start
                )

            );

        };


    /* =====================================================
       RESTING HERO STATE

       This is the exact visual state we return to whenever
       the user scrolls back to the top.

       No values are "remembered" from the previous pass.
    ===================================================== */

    const desktopDustSize =
        mobile
        ? .012
        : .017;


    function applyRestState(){

        state.cameraZ =
            mobile
            ? 8.8
            : 8.35;


        state.scroll=0;

        state.breakup=0;


        if(!mobile){

            world.scale.set(
                1,
                1,
                1
            );

        }


        if(kicker){

            gsap.set(
                kicker,
                {
                    opacity:1,
                    y:0,
                    filter:"blur(0px)"
                }
            );

        }


        if(support){

            gsap.set(
                support,
                {
                    opacity:1,
                    y:0,
                    filter:"blur(0px)"
                }
            );

        }


        if(bottom){

            gsap.set(
                bottom,
                {
                    opacity:1,
                    y:0
                }
            );

        }


        if(lines[0]){

            gsap.set(
                lines[0],
                {
                    xPercent:0,
                    y:0,
                    z:0,
                    rotationX:0,
                    rotationY:0,
                    scale:1,
                    opacity:1,
                    filter:"blur(0px)"
                }
            );

        }


        if(lines[1]){

            gsap.set(
                lines[1],
                {
                    xPercent:0,
                    y:0,
                    z:0,
                    rotationX:0,
                    rotationY:0,
                    scale:1,
                    opacity:1,
                    filter:"blur(0px)"
                }
            );

        }


        if(lines[2]){

            gsap.set(
                lines[2],
                {
                    xPercent:0,
                    y:0,
                    z:0,
                    rotationX:0,
                    rotationY:0,
                    scale:1,
                    opacity:1,
                    filter:"blur(0px)"
                }
            );

        }


        if(handoff){

            gsap.set(
                handoff,
                {
                    opacity:0,
                    y:16,
                    letterSpacing:".18em"
                }
            );

        }


        fragmentMaterial.opacity=0;


        dustMaterial.opacity=.24;

        dustMaterial.size=
            desktopDustSize;


        dustMaterial.needsUpdate=true;

    }



    /* =====================================================
       INTRO
       SAME VISUAL LANGUAGE AS YOUR FINAL V6
    ===================================================== */

    let introDone=false;


    
    const opening = document.querySelector('#opening:not([hidden])');
    const intro =
        gsap.timeline({
            delay: opening ? Math.max(0, 1.85 - (performance.now()-Number(opening.dataset.start))/1000) : 0,

            defaults:{
                ease:"power4.out"
            },

            onComplete:()=>{

                introDone=true; hero.dataset.letters='ready';

                /*
                 Make the resting state explicit so the
                 scroll engine always starts from a clean,
                 known baseline.
                */

                applyRestState();

            }

        });


    if(!mobile){

        intro.to(

            state,

            {
                cameraZ:8.35,
                duration:1.55
            },

            0

        );


        intro.to(

            world.scale,

            {
                x:1,
                y:1,
                z:1,
                duration:1.55
            },

            0

        );

    }


    intro.to(

        world.rotation,

        {
            x:-.02,
            y:-.04,
            z:-.012,
            duration:1.55
        },

        0

    );


    intro.from(

        kicker,

        {
            opacity:0,
            y:8,
            filter:"blur(4px)",
            duration:.50
        },

        .15

    );


    // Hand the headline to the shared letter reveal with the camera entrance.
    if(opening) window.addEventListener('sx:intro-end',()=>{
      if (!introDone && intro.time() === 0) intro.restart();
    },{once:true});
    intro.call(() => { hero.dataset.letters = 'ready'; }, [], .18);
    intro.from(lines, {
        yPercent: 12, opacity: .12, duration: .34, stagger: .05
    }, .15);

    intro.from(
        support,

        {
            opacity:0,
            y:16,
            filter:"blur(3px)",
            duration:.52
        },

        .66

    );


    



    /* =====================================================
       FORCE INTRO TO ITS FINAL STATE

       Used when the visitor starts scrolling before the
       intro has finished.

       We do not allow the intro timeline and scroll runtime
       to fight over the same properties.
    ===================================================== */

    function finishIntroImmediately(){

        if(introDone)
            return;


        introDone=true; hero.dataset.letters='ready';


        intro.progress(
            1,
            false
        );


        intro.kill();


        applyRestState();

    }



    /* =====================================================
       DESKTOP — EXACT SECTION HANDOFF
    ===================================================== */

    if(!mobile){

        let transitionSpace =
            hero.nextElementSibling;


        if(
            !transitionSpace ||
            !transitionSpace.classList.contains(
                "sx6-transition-space"
            )
        ){

            transitionSpace =
                document.createElement(
                    "div"
                );


            transitionSpace.className =
                "sx6-transition-space";


            hero.insertAdjacentElement(
                "afterend",
                transitionSpace
            );

        }


        function getDistance(){

            return Math.round(
                window.innerHeight
                * 1.45
            );

        }


        function syncSpace(){

            const heroHeight =
                hero.offsetHeight;


            const distance =
                getDistance();


            transitionSpace.style.height =

                Math.max(
                    0,
                    distance
                    -
                    heroHeight
                )

                +

                "px";

        }


        syncSpace();



        /* =================================================
           REMOVE STALE HERO TRIGGERS

           Useful in Elementor preview / AJAX refreshes.
           Section 02 triggers remain untouched.
        ================================================= */

        ScrollTrigger
        .getAll()
        .forEach(
            trigger=>{

                if(
                    trigger.trigger===hero
                    &&
                    trigger.vars.id!=="sx6-master-v61"
                ){

                    trigger.kill(
                        true
                    );

                }

            }
        );



        /* =================================================
           DETERMINISTIC SCROLL RENDERER

           Everything below is derived ONLY from progress.

           p = 0   -> complete Hero
           p = 1   -> complete handoff

           Scrolling backward simply produces the same
           states in reverse.
        ================================================= */

        function renderScrollState(
            rawProgress
        ){

            const p =
                clamp01(rawProgress * 1.14);


            /*
             If the visitor starts scrolling while the page
             intro is still playing, finish the intro first.
             This prevents conflicting transforms.
            */

            if(
                p>.001
                &&
                !introDone
            ){

                finishIntroImmediately();

            }


            /*
             While the initial intro is still playing at
             progress 0, leave its transforms alone.
            */

            if(
                p<=.001
                &&
                !introDone
            ){

                return;

            }



            /* ---------------------------------------------
               STATE / CAMERA
            --------------------------------------------- */

            const earlyScroll =
                phase(
                    p,
                    0,
                    .22
                );


            const cameraPhase =
                phase(
                    p,
                    .54,
                    .79
                );


            const breakupPhase =
                phase(
                    p,
                    .74,
                    1
                );


            /*
             Preserve the same overall V6 camera journey,
             but make it mathematically stable.
            */

            if(p<.54){

                state.cameraZ=
                    8.35;


                state.scroll=
                    mix(
                        0,
                        .12,
                        earlyScroll
                    );

            }

            else if(p<.74){

                const t =
                    phase(
                        p,
                        .54,
                        .74
                    );


                state.cameraZ=
                    mix(
                        8.35,
                        5.40,
                        t*t
                    );


                state.scroll=
                    mix(
                        .12,
                        .43,
                        t
                    );

            }

            else{

                const t =
                    phase(
                        p,
                        .74,
                        1
                    );


                state.cameraZ=
                    mix(
                        5.40,
                        1.8,
                        t*t
                    );


                state.scroll=
                    mix(
                        .43,
                        1,
                        t
                    );

            }


            state.breakup=
                breakupPhase;



            /* ---------------------------------------------
               LOWER UI
            --------------------------------------------- */

            const bottomOut =
                phase(
                    p,
                    .28,
                    .38
                );


            if(bottom){

                gsap.set(
                    bottom,
                    {
                        opacity:
                            1-bottomOut,

                        y:
                            10*bottomOut
                    }
                );

            }



            /* ---------------------------------------------
               KICKER
            --------------------------------------------- */

            const kickerOut =
                phase(
                    p,
                    .31,
                    .42
                );


            if(kicker){

                gsap.set(
                    kicker,
                    {
                        opacity:
                            mix(
                                1,
                                .10,
                                kickerOut
                            ),

                        y:
                            -9*kickerOut,

                        filter:
                            "blur(0px)"
                    }
                );

            }



            /* ---------------------------------------------
               SUPPORT
            --------------------------------------------- */

            const supportOut =
                phase(
                    p,
                    .37,
                    .51
                );


            if(support){

                gsap.set(
                    support,
                    {
                        opacity:
                            1-supportOut,

                        y:
                            22*supportOut,

                        filter:
                            `blur(${
                                4*supportOut
                            }px)`
                    }
                );

            }



            /* ---------------------------------------------
               TYPOGRAPHY — SPATIAL SEPARATION
            --------------------------------------------- */

            const separate1 =
                phase(
                    p,
                    .44,
                    .68
                );


            const separate2 =
                phase(
                    p,
                    .44,
                    .69
                );


            const separate3 =
                phase(
                    p,
                    .46,
                    .71
                );


            const fly1 =
                phase(
                    p,
                    .68,
                    .86
                );


            const fly2 =
                phase(
                    p,
                    .69,
                    .87
                );


            const fly3 =
                phase(
                    p,
                    .71,
                    .89
                );


            /*
             LINE 1
            */

            if(lines[0]){

                const xPercent =

                    fly1>0

                    ? mix(
                        -14,
                        -36,
                        fly1
                    )

                    : mix(
                        0,
                        -14,
                        separate1
                    );


                const z =

                    fly1>0

                    ? mix(
                        -140,
                        500,
                        fly1
                    )

                    : mix(
                        0,
                        -140,
                        separate1
                    );


                const rotationY =

                    fly1>0

                    ? mix(
                        -4,
                        -4,
                        fly1
                    )

                    : mix(
                        0,
                        -4,
                        separate1
                    );


                const opacity =

                    fly1>0

                    ? mix(
                        .57,
                        0,
                        fly1
                    )

                    : mix(
                        1,
                        .57,
                        separate1
                    );


                const blur =

                    fly1>0

                    ? 10*fly1

                    : 0;


                gsap.set(
                    lines[0],
                    {
                        xPercent,
                        y:0,
                        z,
                        rotationX:0,
                        rotationY,
                        scale:1,
                        opacity,
                        filter:
                            `blur(${blur}px)`
                    }
                );

            }



            /*
             LINE 2
            */

            if(lines[1]){

                const xPercent =

                    fly2>0

                    ? mix(
                        10,
                        30,
                        fly2
                    )

                    : mix(
                        0,
                        10,
                        separate2
                    );


                const z =

                    fly2>0

                    ? mix(
                        100,
                        590,
                        fly2
                    )

                    : mix(
                        0,
                        100,
                        separate2
                    );


                const rotationY =

                    fly2>0

                    ? 4

                    : mix(
                        0,
                        4,
                        separate2
                    );


                const opacity =

                    fly2>0

                    ? mix(
                        .62,
                        0,
                        fly2
                    )

                    : mix(
                        1,
                        .62,
                        separate2
                    );


                const blur =

                    fly2>0

                    ? 11*fly2

                    : 0;


                gsap.set(
                    lines[1],
                    {
                        xPercent,
                        y:0,
                        z,
                        rotationX:0,
                        rotationY,
                        scale:1,
                        opacity,
                        filter:
                            `blur(${blur}px)`
                    }
                );

            }



            /*
             LINE 3
            */

            if(lines[2]){

                const y =

                    fly3>0

                    ? -38

                    : mix(
                        0,
                        -38,
                        separate3
                    );


                const z =

                    fly3>0

                    ? mix(
                        230,
                        670,
                        fly3
                    )

                    : mix(
                        0,
                        230,
                        separate3
                    );


                const scale =

                    fly3>0

                    ? mix(
                        1.14,
                        1.48,
                        fly3
                    )

                    : mix(
                        1,
                        1.14,
                        separate3
                    );


                const opacity =

                    fly3>0

                    ? mix(
                        .90,
                        0,
                        fly3
                    )

                    : mix(
                        1,
                        .90,
                        separate3
                    );


                const blur =

                    fly3>0

                    ? 12*fly3

                    : 0;


                gsap.set(
                    lines[2],
                    {
                        xPercent:0,
                        y,
                        z,
                        rotationX:0,
                        rotationY:0,
                        scale,
                        opacity,
                        filter:
                            `blur(${blur}px)`
                    }
                );

            }



            /* ---------------------------------------------
               DUST / FRAGMENTS
            --------------------------------------------- */

            const dustPhase =
                phase(
                    p,
                    .76,
                    .94
                );


            dustMaterial.opacity=
                mix(
                    .24,
                    .54,
                    dustPhase
                );


            dustMaterial.size=
                mix(
                    desktopDustSize,
                    .026,
                    dustPhase
                );


            dustMaterial.needsUpdate=true;



            /* ---------------------------------------------
               HANDOFF
            --------------------------------------------- */

            const handoffIn =
                phase(
                    p,
                    .82,
                    .92
                );


            const handoffTrack =
                phase(
                    p,
                    .86,
                    .97
                );


            const handoffOut =
                phase(
                    p,
                    .94,
                    1
                );


            if(handoff){

                gsap.set(
                    handoff,
                    {
                        opacity:
                            handoffIn
                            *
                            (
                                1-handoffOut
                            ),

                        y:
                            mix(
                                16,
                                0,
                                handoffIn
                            )
                            -
                            8*handoffOut,

                        letterSpacing:
                            mix(
                                .18,
                                .25,
                                handoffTrack
                            )
                            +
                            "em"
                    }
                );

            }

        }



        /* =================================================
           MASTER PIN

           PIN BEHAVIOUR IS THE SAME AS YOUR FINAL V6.

           No scroll animation is stored inside a timeline.
           ScrollTrigger only supplies an exact progress value.
        ================================================= */

        let master=null;


        master =
            ScrollTrigger.create({

                id:
                    "sx6-master-v61",

                trigger:
                    hero,

                start:
                    "top top",

                end:()=>(

                    "+="

                    +

                    getDistance()

                ),

                pin:true,

                pinSpacing:false,

                anticipatePin:1,

                invalidateOnRefresh:true,


                onUpdate:self=>{

                    renderScrollState(
                        self.progress
                    );

                },


                onEnter:self=>{

                    renderScrollState(
                        self.progress
                    );

                },


                onLeave:self=>{

                    finishIntroImmediately();

                    renderScrollState(1);

                },


                onEnterBack:self=>{

                    finishIntroImmediately();

                    renderScrollState(
                        self.progress
                    );

                },


                onLeaveBack:()=>{

                    finishIntroImmediately();

                    renderScrollState(0);

                },


                onRefreshInit:()=>{

                    syncSpace();

                },


                onRefresh:self=>{

                    syncSpace();

                    /*
                     Never allow refresh to invent a new
                     visual state. Re-render the state that
                     belongs to the current scroll position.
                    */

                    if(self.progress>.001){

                        finishIntroImmediately();

                    }


                    renderScrollState(
                        self.progress
                    );

                }

            });



        /* =================================================
           INTRO COMPLETION SYNC

           If the visitor stays at the top and lets the
           intro finish, make sure progress 0 is the exact
           resting state.

           If they already scrolled, render the current
           ScrollTrigger progress instead.
        ================================================= */

        intro.eventCallback(

            "onComplete",

            ()=>{

                introDone=true; hero.dataset.letters='ready';


                applyRestState();


                renderScrollState(
                    master
                    ? master.progress
                    : 0
                );

            }

        );



        /* =================================================
           PAGE / TAB / HISTORY RESTORE
        ================================================= */

        function hardSync(){

            ScrollTrigger.refresh();


            requestAnimationFrame(
                ()=>{

                    if(master.progress>.001){

                        finishIntroImmediately();

                    }


                    renderScrollState(
                        master.progress
                    );

                }
            );

        }


        addEventListener(

            "pageshow",

            event=>{

                if(
                    event.persisted
                    ||
                    window.scrollY>2
                ){

                    hardSync();

                }

            }

        );


        document.addEventListener(

            "visibilitychange",

            ()=>{

                if(
                    document.visibilityState
                    ===
                    "visible"
                ){

                    renderScrollState(
                        master.progress
                    );

                }

            }

        );


        /*
         Fonts / Elementor / responsive layout can alter
         measurements after first paint.
        */

        if(document.fonts){

            document.fonts.ready
            .then(
                ()=>{

                    ScrollTrigger.refresh();

                }
            )
            .catch(()=>{});

        }


        addEventListener(

            "load",

            ()=>{

                ScrollTrigger.refresh();

            },

            {
                once:true
            }

        );


        requestAnimationFrame(
            ()=>{

                ScrollTrigger.refresh();

            }
        );

    }



    /* =====================================================
       MOBILE
       SAME VISUAL DESIGN / SAME LIGHTWEIGHT EXIT
    ===================================================== */

    else{

        /*
         Mobile does not use the long desktop pin.

         Keep the existing V6 visual behavior but make the
         individual ScrollTriggers explicitly reversible.
        */

        gsap.to(

            world.rotation,

            {
                y:.11,
                z:.04,
                ease:"none",

                scrollTrigger:{

                    id:
                        "sx6-mobile-world",

                    trigger:
                        hero,

                    start:
                        "top top",

                    end:
                        "bottom top",

                    scrub:true,

                    invalidateOnRefresh:true

                }

            }

        );


        gsap.to(

            world.scale,

            {
                x:1.05,
                y:1.05,
                z:1.05,
                ease:"none",

                scrollTrigger:{

                    id:
                        "sx6-mobile-scale",

                    trigger:
                        hero,

                    start:
                        "top top",

                    end:
                        "bottom top",

                    scrub:true,

                    invalidateOnRefresh:true

                }

            }

        );


        gsap.to(

            support,

            {
                opacity:.45,
                y:-8,
                ease:"none",

                scrollTrigger:{

                    id:
                        "sx6-mobile-support",

                    trigger:
                        hero,

                    start:
                        "55% top",

                    end:
                        "bottom top",

                    scrub:true,

                    invalidateOnRefresh:true

                }

            }

        );


        requestAnimationFrame(
            ()=>ScrollTrigger.refresh()
        );

    }

}



/* =========================================================
   MAGNETIC CTA
========================================================= */

if(
    !mobile &&
    !coarse
){

    hero.querySelectorAll(
        ".sx6-magnetic"
    )
    .forEach(
        element=>{

            element.addEventListener(

                "pointermove",

                event=>{

                    const rect =
                        element
                        .getBoundingClientRect();


                    const x =

                        event.clientX
                        -
                        rect.left
                        -
                        rect.width/2;


                    const y =

                        event.clientY
                        -
                        rect.top
                        -
                        rect.height/2;


                    element.style.transform =

                        `translate3d(
                            ${x*.03}px,
                            ${y*.03}px,
                            0
                        )`;

                }

            );


            element.addEventListener(

                "pointerleave",

                ()=>{

                    element.style.transform=
                        "";

                }

            );

        }

    );

}



/* =========================================================
   CURSOR
========================================================= */

if(
    !mobile &&
    !coarse &&
    matchMedia(
        "(hover:hover) and (pointer:fine)"
    ).matches
){

    document.querySelectorAll(
        ".sx6-dot,.sx6-ring,.sx6-label"
    )
    .forEach(
        element=>element.remove()
    );


    const root =
        document.documentElement;


    root.classList.add(
        "sx6-cursor-active"
    );


    const dot =
        document.createElement(
            "div"
        );


    const ring =
        document.createElement(
            "div"
        );


    const label =
        document.createElement(
            "div"
        );


    dot.className=
        "sx6-dot";


    ring.className=
        "sx6-ring";


    label.className=
        "sx6-label";


    document.body.append(
        ring,
        dot,
        label
    );


    let mouseX =
        innerWidth/2;


    let mouseY =
        innerHeight/2;


    let ringX=
        mouseX;


    let ringY=
        mouseY;



    let following=false;
    let lastTick=0;
    let lastTarget=null;
    let lastSpecial=null;
    dot.style.willChange='transform';
    ring.style.willChange='transform';
    label.style.willChange='transform';
    ring.setAttribute('aria-hidden','true');
    label.setAttribute('aria-hidden','true');
    document.addEventListener('pointerdown', event=>{
        if(event.pointerType!=='mouse')return;
        const pulse=document.createElement('span');
        pulse.className='sx6-pulse';
        pulse.style.left=event.clientX+'px';
        pulse.style.top=event.clientY+'px';
        document.body.append(pulse);
        pulse.animate([{transform:'scale(.35)',opacity:1},{transform:'scale(3)',opacity:0}],
            {duration:360,easing:'ease-out'}).onfinish=()=>pulse.remove();
    },{passive:true});
    function cursorLoop(now){
        const dt=lastTick ? Math.min(0.05, (now-lastTick)/1000) : 0.016;
        lastTick=now;
        const ease=1-Math.exp(-26*dt);

        ringX += (mouseX-ringX)*ease;
        ringY += (mouseY-ringY)*ease;

        ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
        label.style.transform = `translate3d(${ringX+27}px,${ringY+21}px,0)`;

        following=Math.hypot(mouseX-ringX,mouseY-ringY)>.35;
        if(following){
            requestAnimationFrame(cursorLoop);
        } else {
            ringX=mouseX;
            ringY=mouseY;
            ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
            label.style.transform = `translate3d(${ringX+27}px,${ringY+21}px,0)`;
            lastTick=0;
        }
    }

    document.addEventListener(
        "pointermove",
        event=>{
            mouseX = event.clientX;
            mouseY = event.clientY;

            // Zero-lag primary cursor dot update
            dot.style.transform = `translate3d(${mouseX}px,${mouseY}px,0)`;

            if(!following){
                following=true;
                lastTick=0;
                requestAnimationFrame(cursorLoop);
            }
            if(!root.classList.contains("sx6-cursor-visible")){
                root.classList.add("sx6-cursor-visible");
            }

            const target = event.target instanceof Element ? event.target : null;
            if(target === lastTarget) return;
            lastTarget = target;

            const special = target ? target.closest("[data-sx6-cursor],[data-sxp-cursor],a,button,summary") : null;
            if(special === lastSpecial) return;
            lastSpecial = special;

            if(special){
                label.textContent = special.getAttribute("data-sx6-cursor") || special.getAttribute("data-sxp-cursor") || "";
                root.classList.add("sx6-cursor-special");
            } else {
                label.textContent="";
                root.classList.remove("sx6-cursor-special");
            }
        },
        { passive:true }
    );

    document.documentElement
    .addEventListener(

        "mouseleave",

        ()=>{

            root.classList.remove(

                "sx6-cursor-visible",

                "sx6-cursor-special"

            );

        }

    );

}

})();

