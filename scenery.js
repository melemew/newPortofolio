import * as THREE from 'https://esm.sh/three@0.160.0';
import { load } from './space.js';

const acak = (a, b) => a + Math.random() * (b - a);

export function createScenery(scene) {
    const mixers = [];
    const daftar = [
        // file, jumlah, ukuran min, ukuran max
        ['galaxy', 3, 22, 40],
        ['spiral', 3, 18, 32],
        ['nebula', 2, 90, 130],
    ];
    const total = daftar.reduce((n, d) => n + d[1], 0);
    // tiap objek dapat "jatah arah" sendiri supaya acak tapi tidak menumpuk
    const slot = [...Array(total).keys()].sort(() => Math.random() - 0.5);

    daftar.forEach(([nama, jumlah, min, max]) => {
        for (let i = 0; i < jumlah; i++) {
            const obj = load(`./models/opt/${nama}.glb`, acak(min, max), gltf => {
                gltf.scene.traverse(c => {
                    if (!c.material) return;
                    if (c.isPoints) {
                        c.material.size = 0.7;
                    } else {
                        // galaksi memancarkan cahaya sendiri, tidak ikut lampu matahari
                        const map = c.material.emissiveMap || c.material.map;
                        c.material = new THREE.MeshBasicMaterial({
                            map, transparent: true, depthWrite: false,
                            side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
                        });
                    }
                });
                if (gltf.animations.length) {
                    const mixer = new THREE.AnimationMixer(gltf.scene);
                    gltf.animations.forEach(a => mixer.clipAction(a).play());
                    mixers.push(mixer);
                }
            });

            const sudut = (slot.pop() + acak(0.15, 0.85)) / total * Math.PI * 2;
            const jarak = acak(110, 180);
            obj.position.set(Math.cos(sudut) * jarak, acak(-55, 55), Math.sin(sudut) * jarak);
            obj.rotation.set(acak(-1, 1), acak(0, Math.PI * 2), acak(-1, 1));
            scene.add(obj);
        }
    });

    const clock = new THREE.Clock();
    return () => {
        const d = Math.min(clock.getDelta(), 0.1);
        mixers.forEach(m => m.update(d));
    };
}
