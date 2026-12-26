import * as THREE from 'https://esm.sh/three@0.160.0';
// animasi tulang: jalan, ambil barang, memakai alat (berlaku untuk ketiga karakter)
const POLA = {
    punggung: /^(spine001|mixamorigSpine_|spine_01x)/,
    pahaKi: /^(thighL|mixamorigLeftUpLeg|thigh_stretchl)/, pahaKa: /^(thighR|mixamorigRightUpLeg|thigh_stretchr)/,
    betisKi: /^(shinL|mixamorigLeftLeg_|leg_stretchl)/, betisKa: /^(shinR|mixamorigRightLeg_|leg_stretchr)/,
    lenganKi: /^(upper_armL|mixamorigLeftArm|arm_stretchl)/, lenganKa: /^(upper_armR|mixamorigRightArm|arm_stretchr)/,
    sikuKi: /^(forearmL|mixamorigLeftForeArm|forearm_stretchl)/, sikuKa: /^(forearmR|mixamorigRightForeArm|forearm_stretchr)/,
};
const X = new THREE.Vector3(1, 0, 0);

export function rangka(m) {
    const t = {};
    m.traverse(o => { if (o.isBone) for (const k in POLA) if (!t[k] && POLA[k].test(o.name)) t[k] = o; });
    // putar tulang memakai sumbu milik karakter, bukan sumbu lokal tulang yang berbeda tiap model
    function putar(tulang, q) {
        m.updateWorldMatrix(true, true);
        const induk = m.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(tulang.parent.getWorldQuaternion(new THREE.Quaternion()));
        tulang.quaternion.premultiply(induk.clone().invert().multiply(q).multiply(induk));
    }
    // turunkan lengan yang masih pose T
    for (const [atas, bawah] of [['lenganKi', 'sikuKi'], ['lenganKa', 'sikuKa']]) {
        if (!t[atas] || !t[bawah]) continue;
        m.updateWorldMatrix(true, true);
        const arah = m.worldToLocal(t[bawah].getWorldPosition(new THREE.Vector3())).sub(m.worldToLocal(t[atas].getWorldPosition(new THREE.Vector3()))).normalize();
        if (Math.abs(arah.x) > .7) putar(t[atas], new THREE.Quaternion().setFromUnitVectors(arah, new THREE.Vector3(Math.sign(arah.x) * .2, -1, 0).normalize()));
    }
    const diam = Object.fromEntries(Object.entries(t).map(([k, o]) => [k, o.quaternion.clone()]));
    // fase: langkah kaki, jalan: 0..1, aksi: 'ambil' | 'pakai', p: 0..1 kemajuan aksi
    function pose(fase, jalan, aksi, p = 0, jongkok = false, duduk = false) {
        for (const k in t) t[k].quaternion.copy(diam[k]);
        const s = Math.sin(fase) * jalan, c = Math.cos(fase) * jalan, a = aksi ? Math.sin(Math.min(p, 1) * Math.PI) : 0;
        const sudut = {
            punggung: aksi === 'ambil' ? a * .8 : jalan * .08,
            pahaKi: -s * .6, pahaKa: s * .6,
            betisKi: Math.max(0, c) * .9, betisKa: Math.max(0, -c) * .9,
            lenganKi: s * .45,
            lenganKa: aksi === 'ambil' ? -a * 1.2 : aksi === 'pakai' ? -a * 1.5 : -s * .45,
            sikuKi: -jalan * .25,
            sikuKa: aksi === 'pakai' ? -a * .3 + Math.sin(p * 30) * .15 * a : -jalan * .25,
        };
        if (jongkok) { sudut.pahaKi -= 1.2; sudut.pahaKa -= 1.2; sudut.betisKi += 1.8; sudut.betisKa += 1.8; sudut.punggung += .35; }
        if (duduk) Object.assign(sudut, { pahaKi: -1.5, pahaKa: -1.5, betisKi: 1.5, betisKa: 1.5, lenganKi: -.45, lenganKa: -.45, sikuKi: -.6, sikuKa: -.6 });
        for (const k of Object.keys(POLA)) if (t[k]) putar(t[k], new THREE.Quaternion().setFromAxisAngle(X, sudut[k]));
    }
    pose.pinggul = t.pahaKi; // dipakai cutscene untuk mendudukkan karakter di sofa
    return pose;
}

// kotak pembatas berdasarkan vertex setelah digerakkan tulang (Box3.setFromObject salah untuk model ini)
export function ukur(m) {
    const kotak = new THREE.Box3(), v = new THREE.Vector3();
    m.updateMatrixWorld(true);
    m.traverse(o => {
        if (!o.isMesh) return;
        o.skeleton?.update();
        for (let i = 0; i < o.geometry.attributes.position.count; i++) kotak.expandByPoint(o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld));
    });
    return kotak;
}
