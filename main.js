import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Setting up the renderer + scene
const scene = new THREE.Scene();

const aspect = window.innerWidth / window.innerHeight;
const zoom = 200;
const camera = new THREE.OrthographicCamera( -aspect * zoom, aspect * zoom, zoom, -zoom );
// FOV, aspect ratio, near clipping plane, far clipping plane
camera.position.set(0, 0, 10);

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );


// ------------------------------------- Adding 2D Elements to Scene


// Item Colors:
const wallColor = 0xC4C4C4;
const skyColor = 0x598DFF;
const deskColor = 0x999999;


// Creating BG Wall
const wallGeometry = new THREE.PlaneGeometry(800, 600);
const wallMaterial = new THREE.MeshBasicMaterial({
    color: wallColor
});
const wall = new THREE.Mesh(wallGeometry, wallMaterial);
wall.position.z = -10;

// Creating Outside Sky
const skyGeometry = new THREE.PlaneGeometry(350, 190);
const skyMaterial = new THREE.MeshBasicMaterial({
    color: skyColor
});
const sky = new THREE.Mesh(skyGeometry, skyMaterial);
sky.position.z = -9;
sky.position.y = +80;
sky.position.x = +150;

// Group Wall & Sky together --> render
const background = new THREE.Group();
background.add(wall);
background.add(sky);
scene.add (background);


// Creating Desk Surface
const deskGeometry = new THREE.PlaneGeometry(800, 200);
const deskMaterial = new THREE.MeshBasicMaterial({ 
    color: deskColor
});
const desk = new THREE.Mesh(deskGeometry, deskMaterial);
desk.position.z = -5;
desk.position.y = -150;
scene.add(desk);

// Adding Cat to Scene
let cat = null;
const loader = new THREE.TextureLoader();
loader.load('public/catcat.png', texture => {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true
  });
  const geo = new THREE.PlaneGeometry(300, 300);
  cat = new THREE.Mesh(geo, mat);
  cat.position.set(+150, -30, -4);
  scene.add(cat);
});


// ------------------------------------- Lighting


// Want to make the lighting of the room match how the sky looks


// -------------------------------------


// Window Resizing
window.addEventListener('resize', () => {
  const aspect = window.innerWidth / window.innerHeight;

  camera.left = -aspect * zoom;
  camera.right = aspect * zoom;
  camera.top = zoom;
  camera.bottom = -zoom;

  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth) - 0.5;
  const y = (e.clientY / window.innerHeight) - 0.5;

  cat.position.x = (x * 20) + 150;
  desk.position.x  = x * 10;
  background.position.x = x * 5;

  cat.position.y = (y * 8) - 30;
  desk.position.y  = (y * 3) - 150;
  background.position.y = y * 2;
});


// -------------------------------------


function animate() {
    
    renderer.render( scene, camera );

}

renderer.setAnimationLoop( animate );