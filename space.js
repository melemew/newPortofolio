import * as THREE from 'https://esm.sh/three@0.160.0';

const mat = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.35, ...extra });

function part(parent, geo, material, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

// hidung roket menghadap +Z supaya lookAt() mengarah ke depan
function makeRocket() {
    const rocket = new THREE.Group();
    const body = new THREE.Group();
    body.rotation.x = Math.PI / 2;
    rocket.add(body);

    part(body, new THREE.CylinderGeometry(0.5, 0.5, 2, 20), mat(0xeeeeee));
    part(body, new THREE.ConeGeometry(0.5, 1, 20), mat(0xf13557), 0, 1.5, 0);
    part(body, new THREE.SphereGeometry(0.22, 16, 16), mat(0x44ccff), 0, 0.4, 0.42);

    for (let i = 0; i < 3; i++) {
        const fin = new THREE.Group();
        fin.rotation.y = (i / 3) * Math.PI * 2;
        part(fin, new THREE.BoxGeometry(0.6, 0.7, 0.1), mat(0xf13557), 0.65, -0.8, 0);
        body.add(fin);
    }

    const flame = part(body, new THREE.ConeGeometry(0.35, 1.4, 16),
        new THREE.MeshBasicMaterial({ color: 0xffaa22, transparent: true, opacity: 0.9 }), 0, -1.7, 0);
    flame.rotation.x = Math.PI;
    return { rocket, flame };
}

function makeUfo() {
    const ufo = new THREE.Group();
    const disc = part(ufo, new THREE.SphereGeometry(1.6, 32, 16), mat(0x9aa4b8, { metalness: 0.4 }));
    disc.scale.y = 0.25;
    part(ufo, new THREE.SphereGeometry(0.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        mat(0x66ffcc, { transparent: true, opacity: 0.75 }), 0, 0.2, 0);

    const lights = new THREE.Group();
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        part(lights, new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffee55 }),
            Math.cos(a) * 1.4, -0.1, Math.sin(a) * 1.4);
    }
    ufo.add(lights);
    return { ufo, lights };
}

function makeBlackHole() {
    const hole = new THREE.Group();
    part(hole, new THREE.SphereGeometry(3, 32, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    const halo = part(hole, new THREE.TorusGeometry(3.15, 0.12, 12, 80),
        new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));

    const diskMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { time: { value: 0 } },
        vertexShader: `
            varying vec2 p;
            void main() {
                p = position.xy;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            uniform float time;
            varying vec2 p;
            void main() {
                float r = length(p);
                float k = clamp((r - 3.6) / 5.4, 0.0, 1.0);
                float swirl = 0.7 + 0.3 * sin(atan(p.y, p.x) * 3.0 + r * 2.5 - time * 3.0);
                vec3 color = mix(vec3(1.0, 0.85, 0.55), vec3(0.6, 0.15, 0.9), k);
                gl_FragColor = vec4(color, (1.0 - k) * swirl);
            }`
    });
    const disk = part(hole, new THREE.RingGeometry(3.6, 9, 96, 4), diskMat);
    disk.rotation.x = -Math.PI / 2 + 0.25;
    disk.rotation.y = 0.2;
    return { hole, halo, diskMat };
}

// orbit mengelilingi matahari (0,0,0): naik-turun dan jaraknya berubah-ubah
function orbitPoint(a, target) {
    const r = 29 + Math.sin(a * 3) * 3;
    return target.set(
        Math.cos(a) * r,
        Math.sin(a * 2) * 7 + Math.sin(a * 5) * 1.5,
        Math.sin(a) * r
    );
}

export function createSpace(scene, camera) {
    const { rocket, flame } = makeRocket();
    const { ufo, lights } = makeUfo();
    const { hole, halo, diskMat } = makeBlackHole();
    hole.position.set(-30, 7, -26); // ubah di sini untuk menggeser black hole
    scene.add(rocket, ufo, hole);

    const ahead = new THREE.Vector3();

    return function update(ms) {
        const t = ms / 1000;
        const ufoAngle = t * 0.28;
        // jarak kejar maju-mundur, roket tidak pernah menyusul
        const rocketAngle = ufoAngle - 0.4 - Math.sin(t * 0.7) * 0.15;

        orbitPoint(ufoAngle, ufo.position);
        ufo.position.y += Math.sin(t * 5) * 0.4;
        ufo.rotation.z = Math.sin(t * 3) * 0.25;
        lights.rotation.y = t * 4;

        orbitPoint(rocketAngle, rocket.position);
        rocket.lookAt(orbitPoint(rocketAngle + 0.02, ahead));
        flame.scale.y = 1 + Math.sin(t * 30) * 0.25;

        halo.quaternion.copy(camera.quaternion);
        diskMat.uniforms.time.value = t;
    };
}
