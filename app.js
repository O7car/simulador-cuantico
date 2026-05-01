let scene = new THREE.Scene();

let camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight,0.1,100);
camera.position.set(8,8,8);

let renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth-300,window.innerHeight);
document.getElementById("canvas").appendChild(renderer.domElement);

let controls = new THREE.OrbitControls(camera, renderer.domElement);

// SHADER
let material = new THREE.ShaderMaterial({

uniforms:{
orbital:{value:0},
density:{value:10.0},
scale:{value:20.0}
},

vertexShader:`
varying vec3 vPos;
void main(){
vPos = position;
gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
}`,

fragmentShader:`
varying vec3 vPos;
uniform int orbital;
uniform float density;
uniform float scale;

float psi(float r, float theta){
if(orbital==0) return exp(-r);
if(orbital==1) return (2.0-r)*exp(-r/2.0);
if(orbital==2) return r*exp(-r/2.0)*cos(theta);
if(orbital==3) return r*r*exp(-r/3.0)*(3.0*cos(theta)*cos(theta)-1.0);
return 0.0;
}

void main(){

vec3 dir = normalize(vPos);
vec3 pos = vec3(0.0);

float step = 0.1;
vec3 color = vec3(0.0);
float alpha = 0.0;

for(int i=0;i<80;i++){
float r = length(pos)/scale;
float theta = acos(pos.z/(length(pos)+0.001));

float val = psi(r,theta);
float dens = val*val;

vec3 col = val>0.0 ? vec3(0.2,0.6,1.0) : vec3(1.0,0.3,0.3);

float a = dens * density * 0.02;

color += (1.0-alpha)*col*a;
alpha += (1.0-alpha)*a;

pos += dir * step;
}

gl_FragColor = vec4(color, alpha);
}
`,
transparent:true,
depthWrite:false
});

let geometry = new THREE.BoxGeometry(10,10,10);
let mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

// CONTROLES UI
document.getElementById("orbital").onchange = e=>{
material.uniforms.orbital.value = parseInt(e.target.value);
updateEnergy();
};

document.getElementById("density").oninput = e=>{
material.uniforms.density.value = parseFloat(e.target.value);
};

document.getElementById("scale").oninput = e=>{
material.uniforms.scale.value = parseFloat(e.target.value);
};

function updateEnergy(){
let n = material.uniforms.orbital.value+1;
let E = -1/(2*n*n);
document.getElementById("energia").innerText =
"Energía ≈ "+E.toFixed(5)+" a.u.";
}
updateEnergy();

// LOOP
function animate(){
requestAnimationFrame(animate);
controls.update();
renderer.render(scene,camera);
}
animate();