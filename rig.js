import * as THREE from 'https://esm.sh/three@0.160.0';
// animasi tulang: jalan, ambil barang, memakai alat (berlaku untuk ketiga karakter)
const POLA = {
    punggung: /^(spine001|mixamorigSpine_|spine_01x)/,
    pahaKi: /^(thighL|mixamorigLeftUpLeg|thigh_stretchl)/, pahaKa: /^(thighR|mixamorigRightUpLeg|thigh_stretchr)/,
    betisKi: /^(shinL|mixamorigLeftLeg_|leg_stretchl)/, betisKa: /^(shinR|mixamorigRightLeg_|leg_stretchr)/,
    lenganKi: /^(upper_armL|mixamorigLeftArm|arm_stretchl)/, lenganKa: /^(upper_armR|mixamorigRightArm|arm_stretchr)/,
    dada: /^(spine003|mixamorigSpine2|spine_03x)/, kepala: /^(face_|mixamorigHead_|headx)/,
    kakiKi: /^(footL|mixamorigLeftFoot|footl)/, kakiKa: /^(footR|mixamorigRightFoot|footr)/,
    sikuKi: /^(forearmL|mixamorigLeftForeArm|forearm_stretchl)/, sikuKa: /^(forearmR|mixamorigRightForeArm|forearm_stretchr)/,
};
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);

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
    // gerak seluruh badan, sama untuk semua karakter
    const dasarY = m.position.y, halus = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-k * dt));
    let lalu = performance.now(), wJalan = 0, wLari = 0, wJongkok = 0, wUdara = 0, mendarat = 0, diUdara = false;
    // fase: langkah kaki, jalan: 0..1, aksi: 'ambil' | 'pakai', p: 0..1 kemajuan aksi
    function pose(fase, jalan, aksi, p = 0, jongkok = false, duduk = false, lari = false, udara = false) {
        for (const k in t) t[k].quaternion.copy(diam[k]);
        const kini = performance.now(), dt = Math.min((kini - lalu) / 1000, .1); lalu = kini;
        // peralihan diam/jalan/lari/jongkok/lompat dibuat mulus
        wJalan = halus(wJalan, jalan, dt, 10); wLari = halus(wLari, lari && jalan ? 1 : 0, dt, 6);
        wJongkok = halus(wJongkok, jongkok ? 1 : 0, dt, 12); wUdara = halus(wUdara, udara ? 1 : 0, dt, 12);
        if (diUdara && !udara) mendarat = 1;
        diUdara = udara; mendarat = Math.max(0, mendarat - dt * 3.5);
        const tanah = 1 - wUdara, s = Math.sin(fase) * wJalan * tanah, c = Math.cos(fase) * wJalan * tanah;
        const a = aksi ? Math.sin(Math.min(p, 1) * Math.PI) : 0, hentak = Math.sin(mendarat * Math.PI);
        const napas = Math.sin(kini / (wLari > .5 ? 160 : 620)) * (.025 + wLari * .03);
        const ayun = .6 + wLari * .35, tekuk = hentak * .7 + wJongkok * 1.2;
        const sudut = {
            punggung: (aksi === 'ambil' ? a * .8 : 0) + wJalan * .06 + wLari * .2 + wJongkok * .35 + hentak * .3,
            dada: napas,
            kepala: -(wLari * .15 + wJongkok * .25 + hentak * .2) - napas * .5,
            pahaKi: -s * ayun - tekuk - wUdara * .7, pahaKa: s * ayun - tekuk - wUdara * .25,
            betisKi: Math.max(0, c) * (.9 + wLari * .7) + tekuk * 1.6 + wUdara * 1.1,
            betisKa: Math.max(0, -c) * (.9 + wLari * .7) + tekuk * 1.6 + wUdara * .5,
            kakiKi: s * .2 - tekuk * .5, kakiKa: -s * .2 - tekuk * .5,
            lenganKi: s * (.45 + wLari * .5) - wUdara * .8,
            lenganKa: aksi === 'ambil' ? -a * 1.2 : aksi === 'pakai' ? -a * 1.5 : -s * (.45 + wLari * .5) - wUdara * .8,
            sikuKi: -(wJalan * .25 + wLari * 1.1),
            sikuKa: aksi === 'pakai' ? -a * .3 + Math.sin(p * 30) * .15 * a : -(wJalan * .25 + wLari * 1.1),
        };
        const putarBadan = duduk ? 0 : s * (.08 + wLari * .08); // bahu memutar berlawanan dengan pinggul
        if (duduk) Object.assign(sudut, { punggung: 0, kepala: 0, kakiKi: 0, kakiKa: 0, pahaKi: -1.5, pahaKa: -1.5, betisKi: 1.5, betisKa: 1.5, lenganKi: -.45, lenganKa: -.45, sikuKi: -.6, sikuKa: -.6 });
        for (const k of Object.keys(POLA)) if (t[k]) putar(t[k], new THREE.Quaternion().setFromAxisAngle(X, sudut[k]));
        if (t.dada) putar(t.dada, new THREE.Quaternion().setFromAxisAngle(Y, putarBadan));
        if (t.kepala) putar(t.kepala, new THREE.Quaternion().setFromAxisAngle(Y, -putarBadan));
        // badan naik-turun mengikuti langkah dan meredam saat mendarat
        m.position.y = duduk ? dasarY : dasarY + Math.abs(Math.cos(fase)) * wJalan * tanah * (.03 + wLari * .04) - hentak * .12;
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
