import * as THREE from 'https://esm.sh/three@0.160.0';

// kamera close-up: planet besar di kanan
export function createFocus(scene, cam, orbit, models) {
    const home = new THREE.Vector3();
    const pos = new THREE.Vector3(), look = new THREE.Vector3();
    const center = new THREE.Vector3(), dir = new THREE.Vector3();
    const right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    let key = null, aktif = false, k = 0, radius = 1;

    const ukuran = obj => {
        const s = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
        return Math.max(s.x, s.y, s.z) / 2;
    };

    return {
        to(nama) {
            if (!models[nama]) return;
            if (k === 0) home.copy(cam.position);
            key = nama;
            aktif = true;
            orbit.enabled = false;
            radius = ukuran(models[key]);
        },
        back() { aktif = false; },

        // panggil di awal frame: kembalikan posisi kamera asli
        restore() { if (k > 0) cam.position.copy(home); },

        // panggil tepat sebelum render
        apply() {
            if (!aktif && k === 0) return;
            home.copy(cam.position);
            k = aktif ? Math.min(1, k + 0.02) : Math.max(0, k - 0.02);

            // titik tengah bola yang terlihat (origin model belum tentu di tengah)
            new THREE.Box3().setFromObject(models[key]).getCenter(center);
            const halfV = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
            const halfH = halfV * cam.aspect;
            const jarak = Math.max(radius * 1.7, radius / (1.25 * halfV));

            // lihat dari sisi yang kena cahaya matahari, agak menyamping
            if (key === 'sun') dir.copy(home).normalize();
            else dir.copy(center).negate().normalize().applyAxisAngle(up, 0.9);
            pos.copy(center).addScaledVector(dir, jarak);
            right.crossVectors(up, dir).normalize();
            look.copy(center).addScaledVector(right, -0.45 * jarak * halfH);

            const e = k * k * (3 - 2 * k); // gerakan halus
            cam.position.lerpVectors(home, pos, e);
            cam.lookAt(look.multiplyScalar(e));

            if (k === 0) {
                orbit.enabled = true;
            }
        },
    };
}
