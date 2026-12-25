import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'https://esm.sh/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

// ukuran = panjang sisi terbesar model di scene
export function load(url, ukuran, onReady) {
    const group = new THREE.Group();
    loader.load(url, gltf => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = ukuran / Math.max(size.x, size.y, size.z);
        model.scale.multiplyScalar(scale);
        model.position.sub(box.getCenter(new THREE.Vector3())).multiplyScalar(scale);
        group.add(model);
        onReady?.(gltf);
    }, undefined, err => console.error('Gagal memuat', url, err));
    return group;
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

export function createSpace(scene) {
    let mixer;

    const ufo = load('./models/opt/ufo.glb', 3.6, gltf => {
        gltf.scene.traverse(c => { if (c.isMesh) c.material.metalness = 0.2; });
    });

    // hidung model roket menghadap +Y, diputar ke +Z supaya lookAt() benar
    const rocket = new THREE.Group();
    const rocketBody = load('./models/opt/rocket.glb', 4);
    rocketBody.rotation.x = Math.PI / 2;
    rocket.add(rocketBody);

    const hole = load('./models/opt/blackhole.glb', 22, gltf => {
        if (!gltf.animations.length) return;
        mixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach(clip => mixer.clipAction(clip).play());
    });
    hole.position.set(-50, 10, -48); // ubah di sini untuk menggeser black hole
    hole.rotation.x = 0.25;

    scene.add(ufo, rocket, hole);

    // peluru laser dan kilatan saat kena UFO
    const laser = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.22, 2),
        new THREE.MeshBasicMaterial({ color: 0xff3344 })
    );
    const flash = new THREE.Mesh(
        new THREE.SphereGeometry(1, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffbb33, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    laser.visible = flash.visible = false;
    scene.add(laser, flash);

    const JEDA = 1.2;   // detik antar tembakan
    const TERBANG = 0.4; // lama peluru sampai ke UFO
    const start = new THREE.Vector3();
    let tembakan = -1;

    const ahead = new THREE.Vector3();
    let last = 0;

    return function update(ms) {
        const t = ms / 1000;
        // sudut negatif = berlawanan arah dengan orbit planet
        const ufoAngle = -t * 0.28;
        const rocketAngle = ufoAngle + 0.4 + Math.sin(t * 0.7) * 0.15;

        orbitPoint(ufoAngle, ufo.position);
        ufo.position.y += Math.sin(t * 5) * 0.4;
        ufo.rotation.z = Math.sin(t * 3) * 0.25;
        ufo.rotation.y = -t * 2;

        orbitPoint(rocketAngle, rocket.position);
        rocket.lookAt(orbitPoint(rocketAngle - 0.02, ahead));

        const nomor = Math.floor(t / JEDA);
        const umur = t - nomor * JEDA;
        if (nomor !== tembakan) {
            tembakan = nomor;
            start.copy(rocket.position);
        }

        laser.visible = umur < TERBANG;
        if (laser.visible) {
            // selalu mengarah ke posisi UFO terkini, jadi pasti kena
            laser.position.lerpVectors(start, ufo.position, umur / TERBANG);
            laser.lookAt(ufo.position);
        }

        const ledak = (umur - TERBANG) / 0.3;
        flash.visible = ledak >= 0 && ledak < 1;
        if (flash.visible) {
            flash.position.copy(ufo.position);
            flash.scale.setScalar(0.5 + ledak * 2);
            flash.material.opacity = 1 - ledak;
            ufo.rotation.z += Math.sin(ledak * 30) * 0.4 * (1 - ledak); // UFO goyang
        }

        mixer?.update(Math.min(t - last, 0.1));
        last = t;
    };
}
