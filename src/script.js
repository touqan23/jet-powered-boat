// في جاذبية و طفو و مقاومة
//لازم تضيفي المقاومة مرتين مرة للمي مرة للهوا
//حاليا المقاومة شغالة صح .. عم تعتمد عالسرعة و تكون عكسها, بس القصة صارت بالسرعة  
import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as dat from 'lil-gui';
import waterVertexShader from './shaders/water/vertex.glsl';
import waterFragmentShader from './shaders/water/fragment.glsl';
import back from '../src/skybox/back.jpg';
import down from '../src/skybox/down.jpg';
import front from '../src/skybox/front.jpg';
import left from '../src/skybox/left.jpg';
import right from '../src/skybox/right.jpg';
import up from '../src/skybox/up.jpg';
import BuoyantForce from './forces/buoyantForce.js';
import GravityForce from './forces/gravityForce.js';
import DragForce from './forces/dragForce.js';
import Thrust from './forces/Thrust.js';
import Continuity from './forces/Continuty.js'; 
import GlobalGravity from './forces/globalGravityForce.js'; 
import Wind from './forces/Wind.js';
import Newton3Engine from './forces/Newton3Engine.js';
import Turning from './forces/turning.js';




const windParams = {
    Ablown: 1.0,
    theta: 0.0,
    Vwind: 0.0,
    Roe: 1.225 
};
const controlsObject = {
    angle: 3
};
// GUI Setup
const gui = new dat.GUI({ width: 340 });
const debugObject = {};
debugObject.depthColor = '#5c84b4';
debugObject.surfaceColor = '#e0e2e4';

// Canvas and Scene Setup
const canvas = document.querySelector('canvas.webgl');
const scene = new THREE.Scene();

// Add ambient light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
scene.add(ambientLight);

// Add directional light
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(10, 5, 7.5);
scene.add(directionalLight);

// Water Geometry and Material
const waterGeometry = new THREE.PlaneGeometry(1000, 1000, 2500, 2500);
const waterMaterial = new THREE.ShaderMaterial({
    vertexShader: waterVertexShader,
    fragmentShader: waterFragmentShader,
    uniforms: {
        uTime: { value: 0 },
        uBigWavesElevation: { value: 0.098 },
        uBigWavesFrequency: { value: new THREE.Vector2(3.063, 2.367) },
        uBigWavesSpeed: { value: 0.75 },
        uSmallWavesElevation: { value: 0.144 },
        uSmallWavesFrequency: { value: 3 },
        uSmallWavesSpeed: { value: 0.2 },
        uSmallIterations: { value: 2 },
        uDepthColor: { value: new THREE.Color(debugObject.depthColor) },
        uSurfaceColor: { value: new THREE.Color(debugObject.surfaceColor) },
        uColorOffset: { value: 0.08 },
        uColorMultiplier: { value: 2.986 }
    }
});


const water = new THREE.Mesh(waterGeometry, waterMaterial);
water.rotation.x = -Math.PI * 0.5;
scene.add(water);

// Camera Setup
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};

window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.set(-4,2,-4);
scene.add(camera);

const skybox = new THREE.CubeTextureLoader();
const texture = skybox.load([right, left, up, down, front, back]);
scene.background = texture;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Initialize Clock
const clock = new THREE.Clock();

// Load Boat Model
let loadedGltf = null;
const gltfLoader = new GLTFLoader();
gltfLoader.load('/models/boat2.glb', (gltf) => {
    loadedGltf = gltf;
    gltf.scene.scale.set(0.2, 0.2, 0.2);
    gltf.scene.rotation.y = Math.PI / 2;


    scene.add(gltf.scene);
});


//.......................................physics and Keys ...........................................................

// variabls.....................................................................................

// Constants
const Roe = 1000.0; // Density of water in kg/m^3
const G = 6.67430e-11; // Gravitational constant in N(m^2/kg^2)
const M = 5.972e24; // Mass of the Earth in kg
const r = 6.371e6; // Average radius of the Earth in meters

// Boat Variables
let massOfBoat = 500; // mass of the boat itself in kg
let loadMass = 500; // mass of the load in kg
const boatVolume = 0.8; // volume of the entire boat in m^3
const maxLoadCapacity = 1000; // maximum load capacity in kg

//gravity vars
const globalGravityForce = new GlobalGravity(G, M, r);
let g = globalGravityForce.calculateGravity();

//darg force vars
const dragCoefficient = 0.2;
const densityOfWater = Roe; 
const referenceArea = 2.0; 

//thrust force vars
const Ain = 10;  
const Vin = 0.1;  
const Aout = 0.5;
const massOfWater = Roe * Ain * Vin;
const deltaT = 100;





// gui vars............................................................................................

gui.add(waterMaterial.uniforms.uBigWavesElevation, 'value').min(0).max(1).step(0.001).name('Wave Length');
gui.add(waterMaterial.uniforms.uBigWavesSpeed, 'value').min(0).max(4).step(0.001).name('Wave Speed');

gui.add({ massOfBoat }, 'massOfBoat').min(1).max(10000).step(1).name('Boat Mass').onChange((value) => {
    massOfBoat = value;
});

gui.add({ loadMass }, 'loadMass').min(1).max(10000).step(1).name('Load Mass').onChange((value) => {
    loadMass = value;
});
gui.add({ dragCoefficient }, 'dragCoefficient').min(0).max(2).step(0.01).name('Drag Coefficient').onChange((value) => {
    dragForceCalculator.dragCoefficient = value;
});

gui.add({ referenceArea }, 'referenceArea').min(0.1).max(10).step(0.1).name('Reference Area').onChange((value) => {
    dragForceCalculator.referenceArea = value;
});
gui.add(windParams, 'Ablown').min(0).max(100).step(0.1).name('Ablown');
gui.add(windParams, 'theta').min(0).max(2 * Math.PI).step(0.01).name('Theta (rad)');
gui.add(controlsObject, 'angle').min(0).max(2 * Math.PI).step(0.01).name('angle');



//forces objects......................................................................................


// Buoyant Force and Gravity Force Setup
let buoyantForceCalculator = new BuoyantForce(Roe, g);
let gravityForce = new GravityForce(g);

//drag force
const dragForceCalculator = new DragForce(dragCoefficient, densityOfWater, referenceArea);

//thrust force
const continuity = new Continuity(Ain, Vin, Aout);
const thrustCalculator = new Thrust(massOfWater);
const newton3Engine = new Newton3Engine(massOfWater);
const wind = new Wind(windParams.Roe);
const turning = new Turning(controlsObject.angle);




//boat.........................................................................................................

// Boat State
const boat = {
    position: new THREE.Vector3(0, 0, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    positionR: new THREE.Vector3(0, 0, 0),
    velocityR: new THREE.Vector3(0, 0, 0),
    accel:new THREE.Vector3(0,0,0),
    rotationSpeed: 0,


    calculateTotalMass: () => massOfBoat + loadMass,
    calculateBuoyantForce: () => {
        const totalMass = boat.calculateTotalMass();
        return buoyantForceCalculator.calculateBuoyantForce(totalMass, maxLoadCapacity, boatVolume);
    },
    calculateGravityForce: () => {
        const totalMass = boat.calculateTotalMass();
        return gravityForce.calculateGravityForce(totalMass);
    },
    calculateDragForce: () => {
        return dragForceCalculator.calculateDragForce(boat.velocity);
    },
    calculateThrustForce: () => {
       // console.log(`i am in calculateThrustForce:`);
        const Vout = continuity.calculateVout();
        continuity.updateVin(Vout);
       // console.log(`Vout is : ${Vout}`);
       // console.log(`continuity.Vin is : ${continuity.Vin}`);
        return thrustCalculator.calculateThrust(Vout, Vin);
    },
    calculateWindForce: () => {
        return wind.calculateWind(windParams.theta, windParams.Vwind, windParams.Ablown);
    },
  
    calculateN3Engine: () => {
        const t =boat.calculateThrustForce();
        const Vout = continuity.calculateVout();
      const v =  new THREE.Vector3(Vout, 0, 0); 
    //   console.log(v);
const a = v.divideScalar(deltaT);
// console.log(a);

const s=(t.add(a.multiplyScalar(massOfWater)));
// console.log(s);

const f=s.divideScalar(massOfWater);
// console.log(f);

          return s; 
    },
    calculateTurningForce: () => {
        const thrustForce = boat.calculateThrustForce();
    
        // Calculate the thrust direction vector based on the current rotation angle
        const thrustDirection = new THREE.Vector3(Math.cos(controlsObject.angle), 0, Math.sin(controlsObject.angle));
        const forceApplied = new THREE.Vector3().crossVectors(thrustDirection, thrustForce);
    
        // Assuming the thrust is applied at the rear of the boat, calculate the position vector
        return forceApplied;

    },
    update: (deltaTime) => {
        if (loadedGltf) {
            const buoyantForce = boat.calculateBuoyantForce();
            const gravityForce = boat.calculateGravityForce();
            const dragForce = boat.calculateDragForce();
            const thrustForce = boat.calculateThrustForce();
            const windForce = boat.calculateWindForce();
            const n3 = boat.calculateN3Engine();
            const turningForce= boat.calculateTurningForce();
            
            const rearPosition = new THREE.Vector3(-1, 0, 0); // Adjust based on your boat model
const torque = new THREE.Vector3().crossVectors(rearPosition, thrustForce);             //console.log(`Drag Force: ${dragForce.toArray()}`);
            // console.log(`Thrust Force: ${thrustForce.toArray()}`);
           //  console.log(`Wind Force: ${windForce.toArray()}`);
           // console.log(`turning Force: ${turningForce.toArray()}`);
           const totalForce = new THREE.Vector3().add(buoyantForce).add(gravityForce).add(dragForce).add(thrustForce).add(windForce).add(n3);
           const totalGamma = new THREE.Vector3().add(torque).add(new THREE.Vector3().crossVectors(windForce, new THREE.Vector3(200/2*Math.cos(windParams.theta), 0, 200/2*Math.sin(windParams.theta)))).add(new THREE.Vector3().crossVectors(n3, new THREE.Vector3(-1, 0, 0))).add(new THREE.Vector3().crossVectors(dragForce, new THREE.Vector3(-1, 0, 0)));

           const forceMultiplier = 0.0002; // Adjust this factor to control the movement sensitivity
           const forceApplied = totalForce.multiplyScalar(forceMultiplier);
           const Iboat = 500;

           const acceleration = totalForce.divideScalar(massOfBoat);
           const angularAcceleration = totalGamma.divideScalar(Iboat);
           const accelerationR = angularAcceleration.multiplyScalar(0.5);

           boat.velocity = acceleration.multiplyScalar(forceMultiplier);
           boat.position.add(boat.velocity.multiplyScalar(forceMultiplier));


           boat.velocityR = accelerationR.multiplyScalar(forceMultiplier);
           boat.positionR.add(boat.velocityR.multiplyScalar(forceMultiplier));

           // Apply rotation to the model
           //loadedGltf.scene.rotation.y += boat.positionR.z;

           // Apply position to the model
          //loadedGltf.scene.position.copy(boat.position);

           console.log(`Position: ${loadedGltf.scene.position.toArray()}, Rotation: ${loadedGltf.scene.rotation.y}, Speed: ${boat.velocity.z}, Rotation Speed: ${boat.rotationSpeed}`);
       }
   },

   // Method to apply linear force and print true
   applyLinearForce: function(direction) {
       console.log('Linear force applied:', true);
       const totalForce = new THREE.Vector3().add(this.calculateBuoyantForce())
                                             .add(this.calculateGravityForce())
                                             .add(this.calculateDragForce())
                                             .add(this.calculateThrustForce())
                                             .add(this.calculateWindForce())
                                             .add(this.calculateN3Engine());

       const forceMultiplier = 0.002; // Adjust this factor to control movement sensitivity
       const forceApplied = totalForce.multiplyScalar(forceMultiplier);

       const acceleration = forceApplied.divideScalar(massOfBoat);
       this.velocity.add(acceleration.multiplyScalar(direction));  // direction: 1 for forward, -1 for backward
       this.position.add(this.velocity.multiplyScalar(forceMultiplier));

       if (loadedGltf) {
           loadedGltf.scene.position.copy(this.position);
       }
       console.log("T")
   },

   // Method to apply rotational force (gamma) and print true
   applyRotationalForce: function(direction) {
       console.log('Rotational force applied:', true);
       const rearPosition = new THREE.Vector3(-1, 0, 0); // Adjust based on your boat model
const torque = new THREE.Vector3().crossVectors(rearPosition, this.calculateThrustForce());        
       const totalGamma = new THREE.Vector3().add(torque)
                                             .add(new THREE.Vector3().crossVectors(this.calculateWindForce(), new THREE.Vector3(200/2*Math.cos(windParams.theta), 0, 200/2*Math.sin(windParams.theta))))
                                             .add(new THREE.Vector3().crossVectors(this.calculateN3Engine(), new THREE.Vector3(-1, 0, 0)))
                                             .add(new THREE.Vector3().crossVectors(this.calculateDragForce(), new THREE.Vector3(-1, 0, 0)));

       const Iboat = 500; // Moment of inertia
       const angularAcceleration = totalGamma.divideScalar(Iboat);
       this.velocityR.add(angularAcceleration.multiplyScalar(direction));  // direction: 1 for right, -1 for left
       this.positionR.add(this.velocityR.multiplyScalar(0.5));

       if (loadedGltf) {
           loadedGltf.scene.rotation.y += this.positionR.z;

       }
       console.log("T")

   }
};



document.onkeydown = (e) => {
    console.log(`Key up: ${e.key}`);

    if (e.key === 'ArrowUp') {
        boat.applyLinearForce(40);  // Forward
    } else if (e.key === 'ArrowDown') {
        boat.applyLinearForce(-40);  // Backward
    } else if (e.key === 'ArrowRight') {
        boat.applyRotationalForce(0.0001);  // Rotate Right
    } else if (e.key === 'ArrowLeft') {
        boat.applyRotationalForce(-0.00001);  // Rotate Left
    }

    // Stopping logic (for demo purposes, this stops movement and rotation immediately)
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        boat.velocity.set(0, 0, 0);  // Stop movement
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        boat.velocityR.set(0, 0, 0);  // Stop rotation
    }
};

// Animation Loop
const tick = () => {
    const elapsedTime = clock.getElapsedTime();
    const deltaTime = clock.getDelta();

    waterMaterial.uniforms.uTime.value = elapsedTime;
    controls.update();
    boat.update(deltaTime);
    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

tick();














// //تبع جيدا
// import './style.css';
// import * as THREE from 'three';
// import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
// import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
// import * as dat from 'lil-gui';
// import waterVertexShader from './shaders/water/vertex.glsl';
// import waterFragmentShader from './shaders/water/fragment.glsl';
// import back from '../src/skybox/back.jpg';
// import down from '../src/skybox/down.jpg';
// import front from '../src/skybox/front.jpg';
// import left from '../src/skybox/left.jpg';
// import right from '../src/skybox/right.jpg';
// import up from '../src/skybox/up.jpg';
// import Wind from './Forces/Wind.js';

// import Thrust from './Forces/Thrust.js';
// // Initial variables and constants
// const Ain = 200.0;
// const Vin = 0.1;
// const Aout = 0.1;

// const windParams = {
//     Ablown: 1.0,
//     theta: 0.0,
//     Vwind: 10.0,
//     Roe: 1.225 
// };
// const massOfWater = windParams.Roe * Ain * Vin;

// const wind = new Wind(windParams.Roe);
// const continuity = new Continuity(Ain, Vin, Aout);
// const thrust = new Thrust(massOfWater);

// // Debug GUI
// const gui = new dat.GUI({ width: 340 });
// const debugObject = {};

// // Canvas
// const canvas = document.querySelector('canvas.webgl');

// // Scene
// const scene = new THREE.Scene();

// /**
//  * Water
//  */
// // Geometry
// const waterGeometry = new THREE.PlaneGeometry(8, 8, 2000, 2000);

// // Colors
// debugObject.depthColor = '#5c84b4';
// debugObject.surfaceColor = '#e0e2e4';

// // Material
// const waterMaterial = new THREE.ShaderMaterial({
//     vertexShader: waterVertexShader,
//     fragmentShader: waterFragmentShader,
//     uniforms: {
//         uTime: { value: 0 },
//         uBigWavesElevation: { value: 0.098 },
//         uBigWavesFrequency: { value: new THREE.Vector2(3.063, 2.367) },
//         uBigWavesSpeed: { value: 0.75 },
//         uSmallWavesElevation: { value: 0.144 },
//         uSmallWavesFrequency: { value: 3 },
//         uSmallWavesSpeed: { value: 0.2 },
//         uSmallIterations: { value: 2 },
//         uDepthColor: { value: new THREE.Color(debugObject.depthColor) },
//         uSurfaceColor: { value: new THREE.Color(debugObject.surfaceColor) },
//         uColorOffset: { value: 0.08 },
//         uColorMultiplier: { value: 2.986 }
//     }
// });


// gui.add(waterMaterial.uniforms.uBigWavesElevation, 'value').min(0).max(1).step(0.001).name('Wave Length');
// gui.add(waterMaterial.uniforms.uBigWavesSpeed, 'value').min(0).max(4).step(0.001).name('Wave Speed');
// gui.add(windParams, 'Ablown').min(0).max(100).step(0.1).name('Ablown');
// gui.add(windParams, 'theta').min(0).max(2 * Math.PI).step(0.01).name('Theta (rad)');
// gui.add(windParams, 'Vwind').min(0).max(100).step(0.1).name('Vwind');
// gui.add({ calculateWindForce }, 'calculateWindForce').name('Calculate Wind Force');
// function calculateWindForce() {
//     const windForce = wind.calculateWind(windParams.theta, windParams.Vwind, windParams.Ablown);
//     console.log('Wind Force:', windForce);
// }
// function testValues() {
    // const Vout = continuity.calculateVout(Vin);
    // continuity.updateVin(Vout);
    // const thrustForce = thrust.calculateThrust(Vout, Vin);
//     console.log('Vout:', Vout);
//     console.log('Vin:', continuity.Vin);
//     console.log('Thrust Force:', thrustForce);
// }
// // Mesh
// const water = new THREE.Mesh(waterGeometry, waterMaterial);
// water.rotation.x = -Math.PI * 0.5;
// scene.add(water);

// /**
//  * Sizes
//  */
// const sizes = {
//     width: window.innerWidth,
//     height: window.innerHeight
// };

// window.addEventListener('resize', () => {
//     // Update sizes
//     sizes.width = window.innerWidth;
//     sizes.height = window.innerHeight;

//     // Update camera
//     camera.aspect = sizes.width / sizes.height;
//     camera.updateProjectionMatrix();

//     // Update renderer
//     renderer.setSize(sizes.width, sizes.height);
//     renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// });

// /**
//  * Camera
//  */
// // Base camera
// const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
// camera.position.set(2, 2, 2);
// scene.add(camera);

// // Skybox
// const skybox = new THREE.CubeTextureLoader();
// const texture = skybox.load([right, left, up, down, front, back]);
// scene.background = texture;

// // Controls
// const controls = new OrbitControls(camera, canvas);
// controls.enableDamping = true;

// /**
//  * Renderer
//  */
// const renderer = new THREE.WebGLRenderer({ canvas });
// renderer.setSize(sizes.width, sizes.height);
// renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// /**
//  * Animate
//  */
// const clock = new THREE.Clock();
// const tick = () => {
//     const elapsedTime = clock.getElapsedTime();

//     // Water
//     waterMaterial.uniforms.uTime.value = elapsedTime;

//     // Update controls
//     controls.update();

//     // Render
//     renderer.render(scene, camera);

//     // Call tick again on the next frame
//     window.requestAnimationFrame(tick);
// };

// tick();

// // Initialize variables for model and its position
// let loadedGltf = null;
// const gltfLoader = new GLTFLoader();

// // Load the GLTF model
// gltfLoader.load('/models/boat.glb', (gltf) => {
//     loadedGltf = gltf;
//     gltf.scene.scale.set(0.05, 0.05, 0.05);
    
//     scene.add(gltf.scene);
// });

// // Boat class to handle boat movement
// class Boat {
//     constructor() {
//         this.speed = { vel: 0, rot: 0 };
//     }

//     stop() {
//         this.speed.vel = 0;
//         this.speed.rot = 0;
//     }

//     update() {
//         if (loadedGltf) {
//             loadedGltf.scene.rotation.y += this.speed.rot;
//             loadedGltf.scene.translateZ(this.speed.vel);
//         }
//     }
// }

// const boat = new Boat();

// // Listen for arrow key presses
// document.onkeydown = (e) => {
//     switch (e.key) {
//         case 'ArrowUp':
//             boat.speed.vel = 0.1; // Forward
//             testValues();
//             break;
//         case 'ArrowDown':
//             boat.speed.vel = -0.1; // Backward
//             break;
//         case 'ArrowRight':
//             boat.speed.rot = -0.05; // Rotate right
//             break;
//         case 'ArrowLeft':
//             boat.speed.rot = 0.05; // Rotate left
//             break;
//         case ' ':
            
//         default:
//             break;
//     }
// };

// document.onkeyup = (e) => {
//     if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
//         boat.speed.vel = 0;
//     }
//     if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
//         boat.speed.rot = 0;
//     }
// };

// // Main render loop
// const render = () => {
//     boat.update();
//     renderer.render(scene, camera);
//     requestAnimationFrame(render);
// };

// render();










//تجميعات
// // Initial variables and constants
// const Ain = 200.0;
// const Vin = 0.1;
// const Aout = 0.1;

// const massOfWater = Roe * Ain * Vin;

// const continuity = new Continuity(Ain, Vin, Aout);
// const thrust = new Thrust(massOfWater);



// const Vout = continuity.calculateVout(Vin);
// continuity.updateVin(Vout);