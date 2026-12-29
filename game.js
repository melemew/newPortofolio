import { buatDunia } from './dunia.js?v=21';
import { buatDesa } from './desa.js?v=26';
import { buatRaksasa } from './raksasa.js?v=23';
import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { rangka, ukur } from './rig.js?v=23';
import { buatCutscene } from './cutscene.js?v=21';
import { laporRoom, panelAdmin, HUB } from './admin.js?v=18';
import { Peer } from 'https://esm.sh/peerjs@1.5.4?bundle-deps';
import { bersih, stSah, pemainSah, hantuSah, daftarSah } from './validasi.js?v=1';

const $ = id => document.getElementById(id);
const V = (x = 0, z = 0, y = 0) => new THREE.Vector3(x, y, z);
const HP = matchMedia('(pointer: coarse)').matches; // perangkat sentuh: render versi ringan
const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' });
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0d0b04, 0.11);
scene.background = scene.fog.color;
const cam = new THREE.PerspectiveCamera(70, 1, 0.1, 60);
cam.rotation.order = 'YXZ';
scene.add(cam, new THREE.HemisphereLight(0xd8c878, 0x2a2410, 0.9));
const senter = new THREE.SpotLight(0xfff2cc, 40, 18, 0.5, 0.6);
senter.position.set(0, 0, 0); // bawaan SpotLight ada 1 m di atas, bikin sorot menunduk
senter.target.position.set(0, 0, -1);
cam.add(senter, senter.target);
let desaAktif = false;
// ! kualitas: hanya tampilan. Tidak boleh menyentuh peta, tabrakan, atau urutan acak()
const PRESET = {
    rendah: { t: 180, desa: 270, rumput: .2, bayang: false, jauh: 42 },
    sedang: { t: 200, desa: 360, rumput: .4, bayang: false, jauh: 60 },
    tinggi: { t: 240, desa: 0, rumput: 1, bayang: true, jauh: 60 }, // desa 0 = resolusi layar
};
let mutu = 'otomatis', skala = 1; // skala hanya turun/naik di mode otomatis
try { const m = localStorage.getItem('siaran-kualitas'); if (Object.hasOwn(PRESET, m)) mutu = m; } catch {}
let Q = PRESET[mutu] || PRESET[HP ? 'sedang' : 'tinggi'];
renderer.shadowMap.enabled = Q.bayang; renderer.shadowMap.type = THREE.PCFShadowMap; // hanya matahari desa yang berbayang
// ! gaya grafis, terpisah dari kualitas. 'ps1' bawaan; 'realistis' untuk sementara hanya level 1
let GAYA = 'ps1', nyata = null, levelGaya = 0;
try { if (localStorage.getItem('siaran-gaya') === 'realistis') GAYA = 'realistis'; } catch {}
const tingkat = () => Object.values(PRESET).indexOf(Q);
function resize() { // resolusi rendah ala PS1
    const a = innerWidth / innerHeight;
    const t = Math.round((desaAktif ? Q.desa || innerHeight : Q.t) * skala); // desa luas: resolusi lebih tajam
    if (nyata && levelGaya === 1) { // resolusi asli (maks. 1.5x), diskalakan menurut kualitas
        const u = Math.round(innerHeight * Math.min(devicePixelRatio, 1.5) * [.5, .75, 1][tingkat()] * skala);
        renderer.setSize(Math.round(u * a), u, false); nyata.ukuran(Math.round(u * a), u);
    } else renderer.setSize(Math.round(t * a), t, false);
    cam.aspect = a; cam.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ! efek PS1: vertex bergetar
function ps1(mat) {
    if (GAYA === 'realistis') return; // tanpa getaran vertex
    mat.onBeforeCompile = sh => sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\ngl_Position.xy = floor(gl_Position.xy / gl_Position.w * vec2(160.,120.) + .5) / vec2(160.,120.) * gl_Position.w;');
}

// ! ruangan
function tekstur(warna, ulang) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d');
    for (let i = 0; i < 1024; i++) {
        g.fillStyle = `hsl(${warna},15%,${8 + Math.random() * 18}%)`;
        g.fillRect(i % 32, i >> 5, 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulang, ulang);
    return t;
}
function box(w, h, d, x, y, z, map, color = 0xffffff) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ map, color }));
    ps1(m.material); m.position.set(x, y, z); scene.add(m); return m;
}
// ! tekstur digambar sendiri: wallpaper, karpet, plafon
function gambar(isiGambar, ulang = 1, ukuran = 128) {
    const c = document.createElement('canvas'); c.width = c.height = ukuran;
    const g = c.getContext('2d'); isiGambar(g);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulang, ulang); return t;
}
const bintik = (g, n, warna, r = 2) => { g.fillStyle = warna; for (let i = 0; i < n; i++) g.fillRect(Math.random() * 128, Math.random() * 128, r, r); };
const wallpaper = gambar(g => {
    g.fillStyle = '#b3a25a'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#9c8b48'; for (let x = 0; x < 128; x += 16) { g.fillRect(x, 0, 3, 128); g.fillRect(x + 8, 0, 1, 128); }
    bintik(g, 900, '#0002');
    for (let i = 0; i < 5; i++) { g.fillStyle = '#4a361422'; g.fillRect(Math.random() * 110, 0, 4 + Math.random() * 14, 30 + Math.random() * 80); }
    g.fillStyle = '#3b2c17'; g.fillRect(0, 118, 128, 10);
});
const karpet = gambar(g => { g.fillStyle = '#6e6238'; g.fillRect(0, 0, 128, 128); bintik(g, 2500, '#0004'); bintik(g, 900, '#c9b97833'); }, 32);
const plafon = gambar(g => { g.fillStyle = '#a8a282'; g.fillRect(0, 0, 128, 128); bintik(g, 700, '#0003'); g.fillStyle = '#3d3a2c'; for (const p of [0, 64]) { g.fillRect(p, 0, 2, 128); g.fillRect(0, p, 128, 2); } }, 21);

// ! labirin backroom (dibangun ulang tiap mati / naik level)
let N = 21, S = 3; const JML = l => l === 1 ? 3 : 5;
let benih = 1, dibangun = 0;
const acak = () => (benih = benih * 16807 % 2147483647) / 2147483647;
const peta = Array.from({ length: N }, () => Array(N).fill(1));
const W = c => (c - (N - 1) / 2) * S, G = v => Math.round(v / S + (N - 1) / 2);
const sel = (x, z) => V(W(x), W(z));
const tembok = (x, z) => st.level !== 3 && ![0, 2, 3].includes(peta[G(z)]?.[G(x)]);
const dindingMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(S, 3.2, S), new THREE.MeshLambertMaterial({ map: wallpaper }), 35 * 35);
dindingMesh.frustumCulled = false; ps1(dindingMesh.material); scene.add(dindingMesh);
const dasar = box(35 * S, .2, 35 * S, 0, -.1, 0, karpet);
const atap = box(35 * S, .2, 35 * S, 0, 3.3, 0, plafon);
if (GAYA === 'realistis') try {
    const { buatRealistis } = await import('./realistis.js?v=1');
    nyata = await buatRealistis(THREE, renderer, scene, cam, senter, dindingMesh, dasar, atap);
} catch (e) { console.error(e); GAYA = 'ps1'; } // gagal dimuat: tetap bisa main
function gayaLevel(level) {
    if (!nyata) return;
    levelGaya = level;
    const aktif = level === 1;
    renderer.shadowMap.enabled = aktif || Q.bayang;
    senter.position.set(aktif ? .25 : 0, aktif ? -.2 : 0, 0); // digeser dari mata supaya bayangan senter terlihat
    if (aktif) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; nyata.atur(tingkat()); }
    else senter.castShadow = false;
    document.body.classList.toggle('nyata', aktif);
    scene.traverse(o => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; });
    resize();
}
const lampuPlafon = new THREE.Group(); scene.add(lampuPlafon);
const neon = new THREE.MeshBasicMaterial({ color: 0x8a8550 });
for (let z = 1; z < N; z += 2) for (let x = 1; x < N; x += 4) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, .05, .5), neon);
    l.position.set(W(x), 3.17, W(z)); lampuPlafon.add(l);
}
const coretan = ['JANGAN MENOLEH', 'IA TERSENYUM', '03:00', 'KELUAR?', 'IIII IIII III'].map(t => new THREE.MeshBasicMaterial({
    transparent: true, color: 0x777777,
    map: gambar(g => { g.fillStyle = '#4a0804'; g.font = 'bold 17px monospace'; g.textAlign = 'center'; g.fillText(t, 64, 60); g.fillRect(30 + t.length, 62, 2, 26); g.fillRect(84, 62, 2, 14); }) }));
const hiasan = new THREE.Group(); scene.add(hiasan);

// ! benda: kaset VHS, pintu besi, panel kode, plat tekan
const bahan = (color, map = null) => new THREE.MeshLambertMaterial({ color, map });
function benda(induk, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); induk.add(m); return m;
}
const kotak = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const teks = (isiTeks, latar, warna, ukuran = 20) => gambar(g => {
    g.fillStyle = latar; g.fillRect(0, 0, 128, 128); g.fillStyle = warna; g.textAlign = 'center'; g.font = `bold ${ukuran}px monospace`;
    isiTeks.split('\n').forEach((t, i, a) => g.fillText(t, 64, 70 + (i - (a.length - 1) / 2) * ukuran * 1.6));
});
const awal = sel(1, 1), keluar = sel(19, 19);
const posKaset = [sel(19, 1), sel(1, 19), sel(11, 11), sel(9, 9), sel(13, 13)];
const meja = [];
const kaset = ['A', 'B', 'C', 'D', 'E'].map(huruf => {
    const k = new THREE.Group(); scene.add(k); k.rotation.order = 'YXZ'; k.rotation.x = .7;
    benda(k, kotak(.62, .1, .36), bahan(0x1a1a1c));
    benda(k, kotak(.52, .012, .12), bahan(0xffffff, teks(`REKAMAN ${huruf}\n03:00`, '#d8d0b0', '#222', 17)), 0, .056, -.09);
    benda(k, kotak(.36, .012, .13), bahan(0x3a3f44), 0, .056, .07);
    for (const x of [-.1, .1]) benda(k, new THREE.CylinderGeometry(.045, .045, .02, 8), bahan(0xe8e8e8), x, .065, .07);
    const sinar = new THREE.PointLight(0xffcc66, 1.5, 5); sinar.position.y = .4; k.add(sinar);
    if (HP) { sinar.visible = false; k.children[0].material.emissive.set(0x6a4a10); } // lampu titik mahal di HP, ganti cahaya sendiri
    const m = new THREE.Group(); scene.add(m); meja.push(m);
    benda(m, kotak(.8, .06, .6), bahan(0x5a4028), 0, .7, 0);
    for (const x of [-.33, .33]) for (const z of [-.23, .23]) benda(m, kotak(.07, .7, .07), bahan(0x3a2a1a), x, .35, z);
    return k;
});
const gerbang = new THREE.Group(); gerbang.position.set(keluar.x, 0, keluar.z + 1.35); scene.add(gerbang);
for (const x of [-1.15, 1.15]) benda(gerbang, kotak(.22, 2.8, .3), bahan(0x2b2b2b), x, 1.4, 0);
benda(gerbang, kotak(2.52, .22, .3), bahan(0x2b2b2b), 0, 2.8, 0);
const daun = new THREE.Group(); gerbang.add(daun);
const besi = gambar(g => {
    g.fillStyle = '#5b2620'; g.fillRect(0, 0, 128, 128); bintik(g, 700, '#2a100c99'); bintik(g, 150, '#a5602f88');
    g.strokeStyle = '#2a100c'; g.lineWidth = 4; g.strokeRect(12, 8, 104, 46); g.strokeRect(12, 74, 104, 46);
    for (let x = 0; x < 128; x += 16) { g.fillStyle = x % 32 ? '#111' : '#c9a21a'; g.fillRect(x, 58, 16, 9); }
});
benda(daun, kotak(2.1, 2.7, .12), bahan(0xffffff, besi), 0, 1.35, 0);
benda(daun, kotak(.55, .07, .08), bahan(0x999999), .55, 1.2, -.11);
benda(gerbang, kotak(.9, .3, .06), new THREE.MeshBasicMaterial({ map: teks('KELUAR', '#063d1c', '#7dffa8', 30) }), 0, 3.03, -.1).rotation.y = Math.PI;
const panel = V(keluar.x + 1.3, keluar.z);
const alat = new THREE.Group(); alat.position.set(keluar.x + 1.42, 1.35, keluar.z); alat.rotation.y = -Math.PI / 2; scene.add(alat);
benda(alat, kotak(.6, .85, .14), bahan(0x6d7068));
benda(alat, new THREE.PlaneGeometry(.5, .72), new THREE.MeshBasicMaterial({ map: teks('[ _ _ _ ]\n1  2  3\n4  5  6\n7  8  9', '#151a15', '#8dff9d', 17) }), 0, -.03, .075);
const lampu = benda(alat, new THREE.SphereGeometry(.04, 8, 8), new THREE.MeshBasicMaterial(), 0, .37, .09);
const plat = [sel(17, 19), sel(19, 17)];
const lantai = plat.map(p => {
    const m = benda(scene, new THREE.CylinderGeometry(.8, .9, .08, 12), bahan(0x55585e), p.x, .04, p.z);
    benda(m, new THREE.TorusGeometry(.62, .05, 6, 16), bahan(0xc9a21a), 0, .05, 0).rotation.x = Math.PI / 2;
    return m;
});

// ! TV tabung + pemutar kaset: tempat memasang 3 kaset
const posTV = V(), tvSet = new THREE.Group(); scene.add(tvSet);
const kanvasTV = document.createElement('canvas'); kanvasTV.width = 128; kanvasTV.height = 96;
const gtv = kanvasTV.getContext('2d'), teksturTV = new THREE.CanvasTexture(kanvasTV);
teksturTV.magFilter = THREE.NearestFilter;
benda(tvSet, kotak(1.1, .7, .6), bahan(0x3a2a1a), 0, .35, 0);      // meja
benda(tvSet, kotak(.8, .14, .42), bahan(0x17171a), 0, .77, 0);     // pemutar kaset
benda(tvSet, kotak(1.1, .84, .55), bahan(0x2a2823), 0, 1.26, 0);   // badan TV
benda(tvSet, new THREE.PlaneGeometry(.96, .72), new THREE.MeshBasicMaterial({ map: teksturTV }), 0, 1.26, .281);
const lampuTV = new THREE.PointLight(0x9fc4ff, 1.4, 4); lampuTV.position.set(0, 1.3, .8); tvSet.add(lampuTV);

const rumah = [0, 1, 2, 3].map(() => V());
function bangun() {
    benih = dibangun = st.benih;
    N = [21, 88, 35][st.level - 1]; S = st.level === 2 ? 4 : 3;
    peta.splice(0, peta.length, ...Array.from({ length: N }, () => Array(N).fill(1)));
    awal.copy(sel(1, 1)); keluar.copy(st.level === 3 ? sel(20, 17) : sel(N - 2, N - 2));
    gerbang.position.set(keluar.x, 0, keluar.z + 1.35); panel.set(keluar.x + 1.3, 0, keluar.z); panel.y = 0; alat.position.set(keluar.x + 1.42, 1.35, keluar.z);
    [sel(G(keluar.x) - 2, G(keluar.z)), sel(G(keluar.x), G(keluar.z) - 2)].forEach((q, i) => { plat[i].copy(q); lantai[i].position.set(q.x, .04, q.z); });
    if (st.level !== 2) (function gali(x, z) {
        peta[z][x] = 0;
        for (const [dx, dz] of [[2,0],[-2,0],[0,2],[0,-2]].sort(() => acak() - .5))
            if (peta[z + dz]?.[x + dx] === 1) { peta[z + dz / 2][x + dx / 2] = 0; gali(x + dx, z + dz); }
    })(1, 1);
    if (st.level !== 2) for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) if (acak() < .15) peta[z][x] = 0;
    siapkanDesa();
    hiasan.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (!coretan.includes(o.material)) o.material.dispose(); });
    hiasan.clear();
    const m4 = new THREE.Matrix4(); let n = 0;
    peta.forEach((b, z) => b.forEach((v, x) => {
        if (v) return st.level === 1 && dindingMesh.setMatrixAt(n++, m4.makeTranslation(W(x), 1.6, W(z)));
        if (st.level > 1 || (x < 3 && z < 3)) return;
        if (peta[z - 1][x] && acak() < .16) benda(hiasan, new THREE.PlaneGeometry(2.6, 2.6), coretan[acak() * 5 | 0], W(x), 1.6, W(z) - 1.48);
        if (acak() < .09) { const u = .4 + acak() * .4; benda(hiasan, kotak(u, u, u), bahan(0x6b5533), W(x) + 1.1, u / 2, W(z) + 1.1).rotation.y = acak() * 3; }
    }));
    dindingMesh.count = n; dindingMesh.instanceMatrix.needsUpdate = true;
    dindingMesh.material.color.set(0xffffff);
    // sel acak yang jauh dari titik awal dan tidak dipakai benda lain
    const dipakai = new Set([keluar, ...plat].map(q => G(q.x) + ',' + G(q.z)));
    let acakSel = () => {
        let x, z;
        do { x = 1 + 2 * (acak() * (N - 1) / 2 | 0); z = 1 + 2 * (acak() * (N - 1) / 2 | 0); } while (x + z < 12 || peta[z][x] || dipakai.has(x + ',' + z));
        dipakai.add(x + ',' + z); return sel(x, z);
    };
    lampuPlafon.visible = st.level === 1;
    if (st.level === 3) acakSel = susunDesa();
    if (st.level === 2) { // peta kolam: 0 = lantai, 3 = air dalam/jurang (hantu tidak lewat), 1 = tembok
        dn.bangun(2, () => acakSel(), keluar, posTV);
        const { cells, rooms, pil } = dn.data(), datar = (x, z) => peta[z]?.[x] === 0;
        cells.forEach((c, i) => peta[i / N | 0][i % N] = !c ? 1 : c.wl || (c.f < -2 && !c.br) ? 3 : 0);
        const r = rooms[0]; awal.copy(sel(r.x, r.z));
        const bebas = [];
        for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) {
            const d = Math.hypot(x - r.x, z - r.z), p = sel(x, z);
            if (datar(x, z) && !cells[z * N + x].br && d > 3 && d < 30 && !pil.some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 1.5)) bebas.push([x, z, d]);
        }
        const pintu = bebas.filter(([x, z]) => datar(x - 2, z) && datar(x - 1, z) && datar(x, z - 2) && datar(x, z - 1)).sort((a, b) => b[2] - a[2])[0] || bebas[0];
        keluar.copy(sel(pintu[0], pintu[1]));
        gerbang.position.set(keluar.x, 0, keluar.z + S / 2 - .15); panel.set(keluar.x + 1.3, 0, keluar.z); alat.position.set(keluar.x + 1.42, 1.35, keluar.z);
        [sel(pintu[0] - 2, pintu[1]), sel(pintu[0], pintu[1] - 2)].forEach((q, i) => { plat[i].copy(q); lantai[i].position.set(q.x, .04, q.z); });
        const sisa = bebas.filter(c => c !== pintu);
        acakSel = () => { const [x, z] = sisa.splice(acak() * sisa.length | 0, 1)[0]; return sel(x, z); };
        // tuas diletakkan ulang setelah daftar sel tersedia
        dn.titik().tuas.forEach(t => { t.p.copy(acakSel()); t.g.position.copy(t.p); });
    }
    posKaset.forEach((p, i) => { p.copy(acakSel()); kaset[i].position.set(p.x, p.y + .9, p.z); meja[i].position.copy(p); });
    posTV.copy(acakSel());
    // layar menghadap lorong yang terbuka, punggung TV merapat ke dinding kalau ada
    const arahTV = [[0, 1, 0], [1, 0, Math.PI / 2], [0, -1, Math.PI], [-1, 0, -Math.PI / 2]];
    const [ax, az, putar] = st.level === 3 ? [0, 0, desa.sudutTV] : arahTV.find(([x, z]) => !tembok(posTV.x + x * S, posTV.z + z * S));
    const mundur = tembok(posTV.x - ax * S, posTV.z - az * S) ? 1 : 0;
    tvSet.position.set(posTV.x - ax * mundur, posTV.y, posTV.z - az * mundur); tvSet.rotation.y = putar;
    posTV.copy(tvSet.position);
    rumah.forEach((p, i) => { p.copy(acakSel()); hantu[i].position.copy(p); hantu[i].visible = false; otak[i] = { ingat: 0, hitung: 0 }; });
    posKaset.forEach((p, i) => { kaset[i].position.y = p.y + .9; meja[i].visible = i < JML(st.level); });
    if (st.level !== 2) dn.bangun(st.level, acakSel, keluar, posTV);
    keTitikAwal(); cam.rotation.set(0, tembok(awal.x + S, awal.z) ? Math.PI : -Math.PI / 2, 0);
    if (st.level === 3) cam.rotation.y = desa.sudutTV; // mulai menghadap rumah pertama
    platT = [-99, -99]; $('pad').hidden = true; if (sosok) sosok.visible = false;
    info = st.sebab === 'lanjut' ? `Lanjut dari checkpoint level ${st.level}.` : st.sebab === 'naik' ? `Checkpoint: level ${st.level}. Labirin baru.` : '';
}

// ! level 3: map Desa Bukit Acak + makhluk raksasa
const JML_RAKSASA = 4;
let desa, raksasa, para = [], kaki = 0, raksasaTampak = false, jeritRaksasaPada = -99, raksasaKejar = false, kagetRaksasa = 0;
function siapkanDesa() {
    const aktif = st.level === 3;
    if (aktif && !desa) {
        desa = buatDesa(THREE, renderer, scene, HP); scene.add(desa.grup);
        desa.kualitas(Q); raksasa = buatRaksasa(THREE, HP); raksasa.tanah = desa.tanah;
        para = Array.from({ length: JML_RAKSASA }, (_, i) => raksasa.salin(i / JML_RAKSASA));
        para.forEach(m => scene.add(m.grup));
        buatLayarKaget();
    }
    if (desa) { desa.grup.visible = aktif; para.forEach(m => m.grup.visible = false); }
    if (aktif) desa.bangun(st.benih); else scene.environment = null;
    desaAktif = aktif; resize();
    cam.far = aktif ? 1500 : 60; cam.updateProjectionMatrix();
    renderer.toneMapping = aktif ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; renderer.toneMappingExposure = 1.15;
    if (!aktif) { gerbang.position.y = alat.position.y = tvSet.position.y = 0; lantai.forEach(l => l.position.y = .04); }
    raksasaTampak = raksasaKejar = false;
}
// letak tugas: di dalam rumah-rumah terdekat dari titik awal
function susunDesa() {
    const r = desa.urutanRumah(), T = (i, x, z, y) => desa.titikRumah(r[i], x, z, y);
    awal.copy(T(0, 0, 10, 0));
    keluar.copy(T(6, 0, 8, 0)); gerbang.position.set(keluar.x, keluar.y, keluar.z + 1.35);
    panel.set(keluar.x + 1.3, keluar.y, keluar.z); alat.position.set(keluar.x + 1.42, keluar.y + 1.35, keluar.z);
    [V(keluar.x - 3, keluar.z, keluar.y), V(keluar.x, keluar.z - 3, keluar.y)].forEach((q, i) => { q.y = desa.tanah(q.x, q.z); plat[i].copy(q); lantai[i].position.set(q.x, q.y + .04, q.z); });
    desa.sudutTV = desa.titikRumah(r[0], 0, 1).sub(desa.titikRumah(r[0], 0, 0)); desa.sudutTV = Math.atan2(desa.sudutTV.x, desa.sudutTV.z);
    const daftar = [
        ...[1, 2, 3, 4, 5].map(i => T(i, 0, .2)), // 5 kaset
        T(0, -.4, -.8),                            // TV di rumah awal
        ...[7, 8, 9, 10].map(i => T(i, 0, 9)),     // tidak dipakai hantu level lain
        T(2, 1.2, 1),                              // ember
        T(0, 3, 7, 0),                             // tanaman di halaman
    ];
    return () => daftar.shift().clone();
}
// petunjuk arah ke tujuan terdekat (desa sangat luas)
function petunjuk() {
    if (st.level !== 3 || !desa) return '';
    const sisa = posKaset.filter((p, i) => st.ambil[i] === false), t = dn.titik();
    const [nama, q] = !st.tvOk ? ['TV', posTV] : sisa.length ? ['Kaset', sisa.sort((a, b) => jarak(a, cam.position) - jarak(b, cam.position))[0]]
        : !st.pasang ? ['TV', posTV] : !st.kunci ? ['Panel', panel] : !st.siram ? ['Tanaman', t.tanaman] : ['Pintu', keluar];
    if (!q) return '';
    const a = Math.atan2(q.x - cam.position.x, q.z - cam.position.z) - cam.rotation.y - Math.PI;
    return `<br>${nama}: ${Math.round(jarak(q, cam.position))} m ${'↑↖←↙↓↘→↗'[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]}`;
}
// AI raksasa (posisinya memakai hantu[0..3] supaya ikut tersinkron di multiplayer)
// pagi: diam di tempat. malam: mengejar pemain di luar rumah dengan jalan cepat
function sebarRaksasa(pemain) { // di empat arah, 80 m dari pemain
    const p = pemain[0] || cam.position, awalSudut = Math.random() * 6.3;
    for (let i = 0; i < JML_RAKSASA; i++) {
        const a = awalSudut + i * Math.PI * 2 / JML_RAKSASA, h = hantu[i];
        h.position.set(p.x + Math.cos(a) * 80, 0, p.z + Math.sin(a) * 80);
        h.rotation.y = Math.atan2(p.x - h.position.x, p.z - h.position.z);
        otak[i].tuju = null;
    }
    raksasaTampak = true;
}
function pikirRaksasa(i, pemain, dt) {
    const h = hantu[i], o = otak[i];
    if (!st.malam) { o.kejar = false; o.tuju = null; return; }
    const q = pemain.filter(p => !dn.aman(p)).sort((a, b) => jarak(a, h.position) - jarak(b, h.position))[0];
    o.kejar = !!q;
    if (q) o.tuju = V(q.x, q.z);
    else if (!o.tuju || jarak(o.tuju, h.position) < 3) { // semua bersembunyi: mondar-mandir di sekitar rumah
        const p = pemain[0] || cam.position, a = Math.random() * 6.3;
        o.tuju = V(p.x + Math.cos(a) * 28, p.z + Math.sin(a) * 28);
    }
    const dx = o.tuju.x - h.position.x, dz = o.tuju.z - h.position.z, sisa = Math.hypot(dx, dz);
    if (sisa < .5) return;
    const laju = Math.min(sisa, (o.kejar ? 6.5 : 4) * dt);
    h.position.x += dx / sisa * laju; h.position.z += dz / sisa * laju;
    for (let j = 0; j < JML_RAKSASA; j++) { // jangan saling menumpuk
        const lain = hantu[j].position, d = jarak(lain, h.position);
        if (j === i || d >= 9 || !d) continue;
        h.position.x += (h.position.x - lain.x) / d * 3 * dt; h.position.z += (h.position.z - lain.z) / d * 3 * dt;
    }
    let beda = Math.atan2(dx, dz) - h.rotation.y; beda = Math.atan2(Math.sin(beda), Math.cos(beda));
    h.rotation.y += beda * Math.min(1, dt * 3);
}
// gerak tubuh, suara langkah, dan teriakan (berjalan di semua pemain)
let kanalRaksasa, malamDulu = false;
const posRaksasa = Array.from({ length: JML_RAKSASA }, () => V()), gerakSampai = Array(JML_RAKSASA).fill(0);
function jeritRaksasa(keras, jeda = 14) {
    if (!ac || !keluaran || !buffer['raksasa-jerit'] || ac.currentTime - jeritRaksasaPada < jeda) return;
    jeritRaksasaPada = ac.currentTime;
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buffer['raksasa-jerit']; g.gain.value = keras;
    src.connect(g).connect(keluaran); src.start(ac.currentTime, 1.3); // 1,3 detik awal file hening
}
function aturRaksasa(dt) {
    const ada = st.level === 3 && !!raksasa;
    let dekat = -1, d = 999; // raksasa terdekat: sumber suara langkah dan teriakan
    if (ada) {
        desa.update(dt, cam, !!st.malam, waktu);
        redup.intensity = 0;
        scene.fog.color.copy(desa.kabut); scene.fog.density = st.malam ? .006 : .0032;
        desa.pintu().forEach((q, i) => q.open = !!st.pintu?.includes(i));
    }
    para.forEach((m, i) => {
        const h = hantu[i], tampak = ada && h.visible;
        m.grup.visible = tampak;
        if (!tampak) return;
        const geser = Math.hypot(h.position.x - posRaksasa[i].x, h.position.z - posRaksasa[i].z);
        if (!st.malam) gerakSampai[i] = 0;
        else if (geser > .002 && geser < 5) gerakSampai[i] = waktu + .3;
        posRaksasa[i].copy(h.position);
        m.grup.position.set(h.position.x, desa.tanah(h.position.x, h.position.z), h.position.z);
        m.grup.rotation.y = h.rotation.y;
        m.update(dt, waktu < gerakSampai[i], otak[i].kejar ? 1.7 : 1.2);
        const j = jarak(h.position, cam.position);
        if (j < d) { d = j; dekat = i; }
    });
    const malam = ada && dekat >= 0 && !!st.malam;
    if (ac && keluaran && buffer['raksasa-jalan']) {
        if (!kanalRaksasa) {
            const src = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner();
            src.buffer = buffer['raksasa-jalan']; src.loop = true; src.loopStart = .2; src.loopEnd = 9.1; g.gain.value = 0;
            src.connect(g).connect(p).connect(keluaran); src.start(); kanalRaksasa = { g, p, src };
        }
        kanalRaksasa.g.gain.setTargetAtTime(main && malam && waktu < gerakSampai[dekat] ? Math.max(0, 1 - d / 140) ** 1.6 * 2.6 : 0, ac.currentTime, .15);
        if (malam) { kanalRaksasa.p.pan.value = arahDari(hantu[dekat].position)[1]; kanalRaksasa.src.playbackRate.value = otak[dekat].kejar ? 1.5 : 1.1; }
    }
    if (main && malam) {
        if (!malamDulu) jeritRaksasa(1.2, 4);                        // teriakan saat malam tiba
        else if (otak[dekat].kejar && d < 70) jeritRaksasa(Math.max(.5, 1.6 - d / 60)); // saat mengejar
    }
    malamDulu = malam;
}
// jumpscare: wajah raksasa menyergap
let layarKaget;
function buatLayarKaget() {
    const s = new THREE.Scene(), t = new THREE.CanvasTexture(raksasa.fc); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.57), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, toneMapped: false }));
    s.background = new THREE.Color(0); s.add(m); layarKaget = { s, m };
}
function tampilkanKagetRaksasa(dt) {
    kagetRaksasa -= dt;
    const e = Math.min(1, (1.8 - kagetRaksasa) * 3), getar = () => (Math.random() - .5) * .07;
    layarKaget.m.position.set(getar(), getar(), -3.2 + 2.1 * e);
    kamKaget.aspect = cam.aspect; kamKaget.rotation.z = getar(); kamKaget.updateProjectionMatrix();
    renderer.render(layarKaget.s, kamKaget);
}

// ! bangkit di checkpoint terakhir
const hidup = t => t.b === st.benih && t.c === st.coba && !t.m;
function bangkit() {
    gugur = false; tonton = 0; document.body.classList.remove('spek');
    keTitikAwal();
    if (st.cp && (st.level !== 3 || st.cp.y !== undefined)) {
        cam.position.set(st.cp.x + titik[nomor][0], 1.6, st.cp.z + titik[nomor][1]);
        if (st.level === 3 && desa) { kaki = desa.pijak(cam.position.x, cam.position.z, st.cp.y ?? 999); cam.position.y = kaki + 1.6; }
    }
    raksasaTampak = false;
    cam.rotation.x = cam.rotation.z = 0;
    udara = vy = lompatLalu = 0; tinggiMata = 1.6; stamina = 4; platT = [-99, -99]; $('pad').hidden = true;
    jongkokSentuh = lariSentuh = false; $('jongkok').classList.remove('aktif'); $('lari').classList.remove('aktif');
    if (peran !== 'guest') rumah.forEach((p, i) => { hantu[i].position.copy(p); hantu[i].visible = false; otak[i] = { ingat: 0, hitung: 0 }; });
    if (sosok) sosok.visible = false;
    if (st.sebab === 'mati') info = `Kembali ke checkpoint. Sisa kesempatan: ${st.nyawa}.`;
    if (st.sebab === 'habis') info = 'Semua gugur. Mulai lagi dari awal.';
}

// ! hantu
const wajah = [[.9], [.92], [.85], [.92]]; // tinggi wajah (rasio terhadap tinggi badan)
const loader = new GLTFLoader(), mixers = [];
const hantu = [
    ['psx_horror_entity', 2.2, W(19), W(9)], ['psx_horror_creature', 2.3, W(9), W(19)],
    ['smily_horror_monster', 1.75, W(13), W(3)], ['destare_psx_analog_horror', 2.4, W(3), W(13)],
].map(([nama, tinggi, x, z], urut) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.visible = false; g.userData.tinggi = tinggi; scene.add(g);
    loader.load(`./models/horror/${nama}/scene.gltf`, ({ scene: m, animations }) => {
        // ukur dari vertex pada pose animasi: setFromObject salah untuk model bertulang
        const mx = animations.length ? new THREE.AnimationMixer(m) : null;
        mx?.clipAction(animations[0]).play(); mx?.update(0);
        const b = ukur(m), besar = b.getSize(new THREE.Vector3());
        // tinggi sesuai target, tapi badan tidak boleh melebihi lorong (lebar 3 m, plafon 3,2 m)
        const sk = Math.min(tinggi / besar.y, 1.8 / besar.x, 2 / besar.z);
        const c = b.getCenter(new THREE.Vector3());
        m.scale.multiplyScalar(sk);
        m.position.set(m.position.x * sk - c.x * sk, m.position.y * sk - b.min.y * sk, m.position.z * sk - c.z * sk);
        const badan = new THREE.Group(); /* m dipasang di bawah */
        const putaran = new THREE.Group(); putaran.add(m); badan.add(putaran);
        if (nama === 'psx_horror_creature') putaran.rotation.y = -Math.PI / 2;
        // cari permukaan wajah untuk jumpscare
        const t = besar.y * sk, rasio = wajah[urut][0], v = new THREE.Vector3();
        let depan = -9, kiri = 9, kanan = -9;
        badan.updateMatrixWorld(true);
        m.traverse(o => {
            if (!o.isMesh) return;
            o.skeleton?.update();
            for (let n = 0; n < o.geometry.attributes.position.count; n++) {
                o.getVertexPosition(n, v).applyMatrix4(o.matrixWorld);
                if (Math.abs(v.y - t * rasio) > t * .07) continue;
                depan = Math.max(depan, v.z); kiri = Math.min(kiri, v.x); kanan = Math.max(kanan, v.x);
            }
        });
        g.userData.tinggi = t; g.userData.muka = depan > -9 ? [(kiri + kanan) / 2, depan] : [0, 0];
        g.add(badan); g.userData.badan = badan;
        if (!nama.startsWith('destare')) m.traverse(o => { // lisensi ND: Destare dibiarkan asli
            if (!o.isMesh) return;
            ps1(o.material);
            if (o.material.map) o.material.map.magFilter = THREE.NearestFilter;
        });
        if (mx) g.userData.mx = mx;
    });
    return g;
});

// ! state (dipegang host)
let gugur = false, tonton = 0, cobaKu = -1, lompatLalu = 0;
let mayat = { x: 0, z: 0 }, ditontonId = null; // tempat gugur, dan pemain yang sedang ditonton
let st = { kode: [0,0,0].map(() => 1 + Math.random() * 9 | 0), ambil: [false,false,false], kunci: false, buka: false, menang: false, t: 0, level: 1, benih: 1 + Math.random() * 1e9 | 0 };
const KUNCI_CP = 'siaran-cp';
let modeAdmin = null; // 'tonton' | 'terbang' | 'main'
let ikuti = true;
const simpan = () => { if (modeAdmin) return; try { const { level, benih, kode, ambil, kunci, pasang, cp, nyawa, tuas, tvOk, air, siram, pintu } = st; localStorage.setItem(KUNCI_CP, JSON.stringify({ level, benih, kode, ambil, kunci, pasang, cp, nyawa, tuas, tvOk, air, siram, pintu })); } catch {} };
const hapusCp = () => { try { localStorage.removeItem(KUNCI_CP); localStorage.removeItem('siaran-level'); } catch {} };
function muatCp() {
    let d, lama = 1; // dibaca dulu, karena ulang() menimpa simpanan
    try { lama = Math.min(3, Math.max(1, +localStorage.getItem('siaran-level') || 1)); d = JSON.parse(localStorage.getItem(KUNCI_CP)); } catch {}
    ulang(d?.level || lama);
    if (d?.benih && d.kode?.length === JML(d.level) && d.ambil?.length === JML(d.level)) { Object.assign(st, d, { sebab: 'lanjut' }); simpan(); }
    dibangun = 0;
}
// semua pemain gugur: kalau sudah ada progres, ada 2 kesempatan lanjut dari checkpoint. selain itu ulang dari awal
function semuaGugur() {
    const adaProgres = st.level > 1 || st.kunci || st.ambil.some(Boolean);
    if (!adaProgres || st.nyawa <= 0) return ulang(1, 'habis');
    Object.assign(st, { nyawa: st.nyawa - 1, coba: st.coba + 1, sebab: 'mati', buka: false, t: 0, malam: false, ganti: 20 }); // bangkit selalu pagi
    simpan();
}
function ulang(level, sebab) {
    Object.assign(st, { level, sebab, benih: 1 + Math.random() * 1e9 | 0, kode: Array.from({ length: JML(level) }, () => 1 + Math.random() * 9 | 0), ambil: Array(JML(level)).fill(false), tuas: [false,false,false], tvOk: false, air: false, siram: false, malam: false, ganti: 20, pintu: [], kunci: false, buka: false, menang: false, t: 0, cp: null, coba: 0, nyawa: 2, pasang: false });
    simpan();
}
let peran = 'solo', conn, main = false, nomor = 0, info = '';
const temanMesh = box(.6, 1.7, .6, 0, -5, 0, null, 0x3377aa);
temanMesh.scale.set(1, .75, .7);
const kepala = new THREE.Mesh(new THREE.BoxGeometry(.4, .4, .5), new THREE.MeshLambertMaterial({ color: 0xc9a98a }));
kepala.position.y = 1.15; temanMesh.add(kepala);

// ! TV statis di dinding
const layar = document.createElement('canvas'); layar.width = 48; layar.height = 36;
const lg = layar.getContext('2d'), tvTex = new THREE.CanvasTexture(layar);
tvTex.magFilter = THREE.NearestFilter;
for (const [x, z, r] of [[-28.45, W(3), 1], [28.45, W(15), -1], [W(7), 28.45, 2], [W(13), -28.45, 0]]) {
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: tvTex }));
    tv.position.set(x, 2, z); tv.rotation.y = r * Math.PI / 2; lampuPlafon.add(tv);
}
function gambarTV(t) {
    for (let i = 0; i < 1728; i += 2) {
        const c = Math.random() * 120 | 0;
        lg.fillStyle = `rgb(${c},${c},${c})`; lg.fillRect(i % 48 + (i / 48 & 1), i / 48 | 0, 2, 1);
    }
    if (t % 9 > 7) { lg.fillStyle = '#000'; lg.fillRect(0, 10, 48, 16); lg.fillStyle = '#fff'; lg.font = '8px monospace'; lg.textAlign = 'center'; lg.fillText(t % 18 > 9 ? 'JANGAN' : 'IA MELIHAT', 24, 17); lg.fillText(t % 18 > 9 ? 'MENOLEH' : 'KAMU', 24, 25); }
    tvTex.needsUpdate = true;
}
const siaran = ['Warga diminta tetap di dalam rumah.', 'Jika melihat wajah tersenyum, jangan membalas.', 'Siaran ini tidak pernah direkam.', 'Hitung temanmu. Pastikan jumlahnya benar.'];
let waktu = 0, scare = 0, pelaku, detak = 0, frame = 0;

const teman = new Map(); // id -> data pemain lain
const titik = [[-.7,0],[.7,0],[0,.7],[0,-.7],[0,0]];
const keTitikAwal = () => {
    cam.position.set(awal.x + titik[nomor][0], 1.6, awal.z + titik[nomor][1]);
    if (st.level === 3 && desa) { kaki = desa.pijak(cam.position.x, cam.position.z, awal.y + .5); cam.position.y = kaki + 1.6; }
};
const pos = V(awal.x, awal.z, 1.6); cam.position.copy(pos);
const jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// tiap rekaman punya jam berbeda; kodenya adalah angka yang diurutkan dari jam paling awal
function rekaman() {
    const n = st.kode.length, urutan = [...st.kode.keys()].sort((a, b) => ((a * 7 + st.benih) % 11) - ((b * 7 + st.benih) % 11));
    return st.kode.map((angka, i) => ({ huruf: 'ABCDE'[i], urut: urutan.indexOf(i), jam: `03:${String(7 + urutan.indexOf(i) * 11).padStart(2, '0')}`, angka }));
}
const jawaban = () => rekaman().sort((a, b) => a.urut - b.urut).map(r => r.angka).join('');
let gambarTerakhir = '';
function gambarLayarKaset(frameKe) {
    const kunciGambar = st.pasang ? 'isi' + st.benih : 'kosong' + (frameKe >> 3);
    if (kunciGambar === gambarTerakhir) return;
    gambarTerakhir = kunciGambar;
    gtv.fillStyle = '#06101c'; gtv.fillRect(0, 0, 128, 96);
    gtv.textAlign = 'center'; gtv.fillStyle = '#e8f0ff';
    if (st.pasang) {
        gtv.font = 'bold 15px monospace';
        rekaman().forEach((r, i) => gtv.fillText(`${r.huruf}  ${r.jam}  ${r.angka}`, 64, 16 + i * (st.kode.length > 3 ? 14 : 22)));
        gtv.font = '9px monospace'; gtv.fillStyle = '#ffc83d'; gtv.fillText('PUTAR SESUAI WAKTU', 64, 88);
    } else {
        for (let i = 0; i < 220; i++) { gtv.fillStyle = `rgba(200,210,230,${Math.random() * .35})`; gtv.fillRect(Math.random() * 128, Math.random() * 96, 3, 1); }
        gtv.fillStyle = '#e8f0ff'; gtv.font = 'bold 13px monospace';
        gtv.fillText(`KASET ${st.ambil.filter(Boolean).length}/${st.ambil.length}`, 64, 52);
        gambarTerakhir = kunciGambar;
    }
    teksturTV.needsUpdate = true;
}

// tamu hanya boleh berbuat sesuatu pada benda yang ada di dekatnya
function dekatAksi(a, p) {
    const sasaran = [];
    if (a.kaset !== undefined) sasaran.push(posKaset[a.kaset]);
    if (a.pasang !== undefined) sasaran.push(posTV);
    if (a.kode !== undefined) sasaran.push(panel);
    for (const k of ['tuas', 'tv', 'air', 'siram', 'pintu']) if (a[k] !== undefined) sasaran.push(dn.sasaran(k, a[k]));
    return sasaran.every(q => q && jarak(q, p) < 5);
}
function aksi(a, dari) { // hanya host/solo; dari = posisi tamu pengirim
    if (!a || a.b !== st.benih) return; // pesan dari level lama
    if (dari && !dekatAksi(a, dari)) return;
    dn.aksi(a); simpan();
    if (a.kaset >= 0 && st.ambil[a.kaset] === false && (a.kaset < 3 || dn.kering())) { st.ambil[a.kaset] = true; st.cp = { x: posKaset[a.kaset].x, y: posKaset[a.kaset].y, z: posKaset[a.kaset].z }; simpan(); }
    if (a.pasang && !st.pasang && (st.level < 3 || st.tvOk) && st.ambil.every(Boolean)) { st.pasang = true; st.cp = { x: posTV.x, y: posTV.y, z: posTV.z }; simpan(); }
    if (st.pasang && !st.kunci && a.kode === jawaban()) { st.kunci = true; st.cp = { x: keluar.x, y: keluar.y, z: keluar.z }; simpan(); }
}
const kirimAksi = a => { a.b = st.benih; peran === 'guest' ? conn?.open && conn.send({ a }) : aksi(a); };

function pakai() {
    if (cs.aktif) return;
    if (gugur) return void tonton++; // penonton: klik / E untuk ganti pemain
    if (dn.pakai()) return;
    const i = posKaset.findIndex((p, i) => st.ambil[i] === false && jarak(p, cam.position) < 2);
    if (i > 2 && !dn.kering()) return notif('Kaset ini terkunci. Putar 3 tuas air dulu.');
    if (i >= 0) { aksiKu = { n: aksiKu.n + 1, j: 'ambil' }; nada(880, .3, .15, 'square'); if (st.level !== 3) setTimeout(() => kaget(hantu[i % hantu.length], .45), 900); return kirimAksi({ kaset: i }); }
    if (jarak(posTV, cam.position) < 2.2) {
        if (st.pasang) { // tampilan dekat supaya angka terbaca di layar HP
            document.exitPointerLock?.();
            $('teksDialog').textContent = rekaman().map(r => `Rekaman ${r.huruf}   ${r.jam}   angka ${r.angka}`).join('\n') + '\n\nPutar sesuai waktu.';
            return void ($('dialog').hidden = false);
        }
        if (!st.ambil.every(Boolean)) return notif('Butuh semua kaset untuk memutar rekaman.');
        aksiKu = { n: aksiKu.n + 1, j: 'pakai' }; nada(220, .4, .2, 'square');
        return kirimAksi({ pasang: true });
    }
    if (!st.kunci && jarak(panel, cam.position) < 2.5) {
        if (!$('pad').hidden) return; // sudah terbuka, jangan hapus angka yang sedang diketik
        if (!st.pasang) return notif('Panel belum aktif. Putar dulu ketiga rekaman di TV.'); aksiKu = { n: aksiKu.n + 1, j: 'pakai' }; ketik = ''; $('typed').textContent = '_'.repeat(st.kode.length); $('pad').hidden = false; document.exitPointerLock?.(); }
}
let ketik = '';
function tekanAngka(n) {
    ketik += n; aksiKu = { n: aksiKu.n + 1, j: 'pakai' }; $('typed').textContent = ketik.padEnd(st.kode.length, '_');
    if (ketik.length < st.kode.length) return;
    kirimAksi({ kode: ketik }); info = ''; $('pad').hidden = true;
    notif(ketik === jawaban() ? 'Kode benar. Panel terbuka.' : 'Kode salah. Coba lagi.');
    kunciMouse();
}
for (let n = 1; n <= 9; n++) {
    const b = document.createElement('button'); b.textContent = n; $('keys').append(b);
    b.onclick = () => { b.blur(); tekanAngka(n); };
}
const tutupPad = () => { $('pad').hidden = true; kunciMouse(); };
$('close').onclick = tutupPad;
// keypad juga bisa dipakai dari keyboard (baris angka atau numpad)
addEventListener('keydown', e => {
    if ($('pad').hidden || e.repeat) return;
    if (/^[1-9]$/.test(e.key)) tekanAngka(e.key);
    else if (e.key === 'Backspace') { ketik = ketik.slice(0, -1); $('typed').textContent = ketik.padEnd(st.kode.length, '_'); }
    else if (e.key === 'Escape') tutupPad();
});
$('use').onpointerdown = () => main && pakai();

const panggung = new THREE.Scene(), kamKaget = new THREE.PerspectiveCamera(62, 1, .05, 30);
const sorot = new THREE.PointLight(0xffe8d0, 6, 8), merah = new THREE.PointLight(0xff1010, 9, 8);
panggung.add(sorot, merah, new THREE.AmbientLight(0x404048, 1));
let durasi = 1;
function tampilkanKaget() {
    const i = hantu.indexOf(pelaku), { badan, tinggi } = pelaku.userData, t = 1 - scare / durasi;
    const induk = pelaku.parent, asli = pelaku.position.clone(), putar = pelaku.rotation.y, tampak = pelaku.visible;
    const e = 1 - (1 - Math.min(1, t * 4)) ** 3; // terjang cepat
    let jauh = 3 - 2.25 * e, y = 0, x = 0, miring = 0;
    if (i === 1) y = -1.4 * (1 - e);                                   // muncul dari bawah
    if (i === 2) { jauh = t < .45 ? 2.2 - t : .62; miring = t < .45 ? t * .9 : -.25; } // merayap lalu menyergap
    if (i === 3) { jauh = [2.6, 1.7, .7, .7][t * 9 & 3]; x = [-.35, .3, 0, 0][t * 9 & 3]; } // berpindah-pindah
    const getar = t > .2 ? .045 : .01;
    panggung.add(pelaku); pelaku.visible = badan.visible = true; badan.rotation.set(0, 0, 0);
    const [mukaX, mukaZ] = pelaku.userData.muka || [0, 0];
    pelaku.position.set(x - mukaX + (Math.random() - .5) * getar, y - tinggi * wajah[i][0] + (Math.random() - .5) * getar, -jauh - mukaZ);
    pelaku.rotation.set(0, 0, 0); badan.rotation.z = miring;
    sorot.position.set(0, -.5, -jauh + .7); merah.position.set(Math.sin(t * 40), .4, -jauh + .3);
    panggung.background = new THREE.Color(Math.random() < .12 ? 0x330000 : 0x000000);
    kamKaget.aspect = cam.aspect; kamKaget.rotation.z = (Math.random() - .5) * getar; kamKaget.updateProjectionMatrix();
    renderer.render(panggung, kamKaget);
    induk.add(pelaku); pelaku.position.copy(asli); pelaku.rotation.set(0, putar, 0); pelaku.visible = tampak;
}
// siapkan shader dan tekstur hantu (di peta dan di layar jumpscare) sekali tiap peta / model selesai dimuat
let sudahHangat = '';
function hangatkan() {
    const siap = hantu.filter(h => h.userData.badan), tanda = `${st.benih}:${siap.length}`;
    if (tanda === sudahHangat) return;
    sudahHangat = tanda;
    renderer.compile(scene, cam);
    for (const h of siap) {
        const induk = h.parent, tampak = h.visible;
        panggung.add(h); h.visible = true; renderer.compile(panggung, kamKaget);
        h.traverse(o => { for (const m of [o.material].flat()) if (m?.map) renderer.initTexture(m.map); });
        induk.add(h); h.visible = tampak;
    }
}
function kaget(h, lama = .6) {
    if (scare > 0 || st.menang || !h.userData.badan) return;
    pelaku = h; scare = durasi = Math.max(.8, lama * 1.4); hentak(hantu.indexOf(h));
    $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
    navigator.vibrate?.(300);
}

// ! kontrol keyboard, mouse, sentuh
const keys = {}, jari = {};
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyE' && main) pakai(); });
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; }); // tombol tidak nyangkut saat pindah tab
const cv = renderer.domElement;
cv.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    const b = document.body.appendChild(document.createElement('button'));
    b.textContent = 'Grafis terhenti (memori HP/GPU penuh?). Ketuk untuk memuat ulang.';
    b.style.cssText = 'position:fixed;inset:0;z-index:10;background:#000;color:#ffc83d;padding:20px';
    document.exitPointerLock?.(); b.onclick = () => location.reload();
});
cv.onpointerdown = e => { if (e.pointerType === 'mouse') { if (main) document.pointerLockElement === cv ? pakai() : kunciMouse(); return; } cv.setPointerCapture(e.pointerId); jari[e.pointerId] = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, jalan: false }; };
cv.onpointermove = e => {
    const j = jari[e.pointerId]; if (!j) return;
    if (!j.jalan) {
        cam.rotation.y -= (e.clientX - j.lx) * .007 * sensi;
        cam.rotation.x = THREE.MathUtils.clamp(cam.rotation.x - (e.clientY - j.ly) * .004 * sensi, -1, 1);
    }
    j.lx = e.clientX; j.ly = e.clientY;
};
cv.onpointerup = cv.onpointercancel = e => delete jari[e.pointerId];

// ! audio statis
let ac, keluaran;
let latar, jalurSuara, redam = 1; // latar = semua bunyi game, jalurSuara = suara teman
const KERAS_TEMAN = 4; // naikkan kalau suara teman masih kurang keras
const VOLUME_GAME = .4; // volume semua bunyi game (0..1), suara teman tidak ikut
const SAAT_BICARA = .4; // sisa volume bunyi lain saat teman bicara (0..1)
const buffer = {};
const musik = new Audio('./audio/musik.mp3'); musik.loop = true; musik.volume = 1;
const suaraHantu = [];
let jeritan, jeritTerakhir = -9;
function suara() {
    musik.play().catch(console.error);
    if (ac) return void ac.resume(); // dipakai ulang setelah room dibatalkan
    try {
        ac = new AudioContext();
        keluaran = ac.createDynamicsCompressor(); latar = ac.createGain(); latar.gain.value = VOLUME_GAME; keluaran.connect(latar).connect(ac.destination);
        jalurSuara = ac.createDynamicsCompressor(); // limiter supaya suara yang diperbesar tidak pecah
        jalurSuara.threshold.value = -6; jalurSuara.knee.value = 6; jalurSuara.ratio.value = 12; jalurSuara.attack.value = .003;
        jalurSuara.connect(ac.destination);
        const muat = n => fetch(`./audio/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => buffer[n] = b);
        const putar = (buffer, keras, pan, loop) => {
            const src = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner();
            src.buffer = buffer; src.loop = loop; g.gain.value = keras; p.pan.value = pan;
            src.connect(g).connect(p).connect(keluaran); src.start(); return { g, p };
        };
        ['nyanyi', 'anak', 'tawa'].forEach((n, i) => muat(n).then(b => suaraHantu[i] = putar(b, 0, 0, true)).catch(console.error));
        for (const n of ['hantu-jalan', 'jumpscare', 'langkah', 'raksasa-jalan', 'raksasa-jerit']) muat(n).catch(console.error);
        muat('jerit').then(b => jeritan = keras => ac.currentTime - jeritTerakhir > 6 && (jeritTerakhir = ac.currentTime, putar(b, keras * 1.8, 0, false))).catch(console.error);
    } catch (e) { console.error(e); }
}
// volume dan arah suara mengikuti posisi hantu
function aturSuara() {
    suaraHantu.forEach((a, i) => {
        if (!a) return;
        const h = hantu[i], d = jarak(h.position, cam.position), r = cam.rotation.y;
        a.g.gain.value = h.visible && main && st.level !== 3 ? Math.max(0, 1 - d / 26) ** 1.5 * 2.5 : 0;
        a.p.pan.value = THREE.MathUtils.clamp(((h.position.x - cam.position.x) * Math.cos(r) - (h.position.z - cam.position.z) * Math.sin(r)) / (d || 1), -1, 1);
    });
}
// ledakan derau + nada sumbang + suara khas hantu
function hentak() { // jumpscare: sama untuk semua monster
    if (!ac || !keluaran || !buffer.jumpscare) return;
    const src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime;
    src.buffer = buffer.jumpscare;
    g.gain.setValueAtTime(.9, t); g.gain.setValueAtTime(.9, t + 1.7); g.gain.linearRampToValueAtTime(0, t + 2.3);
    src.connect(g).connect(keluaran); src.start(t, 2.4, 2.3); // 2,4 detik awal file hening
}

// ! suara langkah
const kanalHantu = [], jejak = new Map(); // jejak: id -> posisi dan jarak tempuh
function arahDari(p) { // volume menurut jarak, kiri/kanan menurut arah pandang
    const d = jarak(p, cam.position), r = cam.rotation.y;
    return [d, THREE.MathUtils.clamp(((p.x - cam.position.x) * Math.cos(r) - (p.z - cam.position.z) * Math.sin(r)) / Math.max(d, 1), -1, 1)];
}
function satuLangkah(keras, pan) {
    if (!buffer.langkah) return;
    const src = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner();
    src.buffer = buffer.langkah; src.playbackRate.value = .95 + Math.random() * .1;
    g.gain.value = keras; p.pan.value = pan;
    src.connect(g).connect(p).connect(keluaran);
    src.start(ac.currentTime, [.55, 1.79, 3.02, 4.26][Math.random() * 4 | 0], .55); // file berisi 4 langkah
}
function pemainMelangkah(id, x, z, diam, keras, pan) {
    const j = jejak.get(id) || { x, z, tempuh: 0 }; jejak.set(id, j);
    const geser = Math.hypot(x - j.x, z - j.z); j.x = x; j.z = z;
    if (diam || geser > 1) return; // geser besar = pindah ke checkpoint
    if ((j.tempuh += geser) > 1.5) { j.tempuh = 0; satuLangkah(keras, pan); }
}
function bunyiLangkah() {
    if (!ac || !keluaran) return;
    const aktif = main && !st.menang;
    pemainMelangkah('aku', cam.position.x, cam.position.z, !aktif || gugur || udara > 0, jongkok ? .35 : 1, 0);
    for (const [id] of teman) {
        const m = wujud.get(id), t = teman.get(id); if (!m) continue;
        const [d, pan] = arahDari(m.position);
        pemainMelangkah(id, m.position.x, m.position.z, !aktif || t.m || t.h > 0, Math.max(0, 1 - d / 14) * (t.j ? .25 : .7), pan);
    }
    hantu.forEach((h, i) => {
        if (st.level === 3) return void kanalHantu[i]?.g.gain.setTargetAtTime(0, ac.currentTime, .08);
        if (!kanalHantu[i]) {
            const b = buffer['hantu-jalan']; if (!b) return;
            const src = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner();
            src.buffer = b; src.loop = true; src.loopStart = 1.86; src.loopEnd = 9.9; g.gain.value = 0;
            src.connect(g).connect(p).connect(keluaran); src.start(ac.currentTime, 1.86 + i * 1.7);
            kanalHantu[i] = { src, g, p, x: h.position.x, z: h.position.z, sampai: 0 };
        }
        const k = kanalHantu[i], geser = Math.hypot(h.position.x - k.x, h.position.z - k.z);
        if (geser > .005 && geser < 1) k.sampai = waktu + .25;
        k.x = h.position.x; k.z = h.position.z;
        const [d, pan] = arahDari(h.position);
        k.g.gain.setTargetAtTime(aktif && h.visible && waktu < k.sampai ? Math.max(0, 1 - d / 18) ** 1.3 * 2 : 0, ac.currentTime, .08);
        k.p.pan.value = pan; k.src.playbackRate.value = otak[i].kejar ? 1.5 : 1;
    });
}
function nada(f, lama, keras, tipe = 'sine') {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.value = f;
    g.gain.setValueAtTime(keras, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + lama);
    o.connect(g).connect(keluaran); o.start(); o.stop(ac.currentTime + lama);
}

// ! AI: lihat, dengar, kejar, cari, patroli (jalur pakai BFS)
const otak = hantu.map(() => ({ tuju: null, ingat: 0, hitung: 0, jalur: null, kejar: false }));
function terlihat(a, b) {
    const n = Math.ceil(jarak(a, b) / .5);
    for (let i = 1; i < n; i++) if (tembok(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false;
    return true;
}
let jarakSel = new Int16Array(0), antrean = new Int32Array(0); // dipakai ulang, tidak dialokasikan tiap panggilan
function langkah(dari, ke) {
    const tx = G(ke.x), tz = G(ke.z);
    if (peta[tz]?.[tx] === undefined) return dari; // tujuan di luar peta
    if (jarakSel.length !== N * N) { jarakSel = new Int16Array(N * N); antrean = new Int32Array(N * N + 1); }
    jarakSel.fill(32767); jarakSel[tz * N + tx] = 0; antrean[0] = tz * N + tx;
    let ekor = 1;
    const coba = (x, z, d) => { if (peta[z]?.[x] === 0 && jarakSel[z * N + x] > d) { jarakSel[z * N + x] = d; antrean[ekor++] = z * N + x; } };
    for (let i = 0; i < ekor; i++) {
        const s = antrean[i], x = s % N, z = s / N | 0, d = jarakSel[s] + 1;
        coba(x + 1, z, d); coba(x - 1, z, d); coba(x, z + 1, d); coba(x, z - 1, d);
    }
    const x = G(dari.x), z = G(dari.z);
    if (peta[z]?.[x] !== undefined && !jarakSel[z * N + x]) return ke;
    let pilih, terbaik = Infinity;
    for (const [a, b] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]])
        if (peta[b]?.[a] === 0 && jarakSel[b * N + a] < terbaik) { terbaik = jarakSel[b * N + a]; pilih = [a, b]; }
    return pilih ? sel(pilih[0], pilih[1]) : dari;
}
function pikir(h, i, pemain, dt) {
    const o = otak[i];
    const q = st.level === 3 ? [...pemain].sort((a, b) => jarak(a, h.position) - jarak(b, h.position))[0] : pemain.find(p => { const d = jarak(p, h.position); return (d < (p.j ? 7 : 16) && terlihat(h.position, p)) || (p.l && d < 14) || d < (p.s || 0); });
    o.kejar = !!q;
    if (q) { o.tuju = V(q.x, q.z); o.ingat = 7; }
    o.ingat -= dt;
    if (!o.tuju || jarak(h.position, o.tuju) < .4) {
        // baru kehilangan jejak: geledah sekitar. kalau tidak: patroli, kadang mendekati pemain
        const p = pemain[0], pusat = o.ingat > 0 ? h.position : Math.random() < .4 ? p : null;
        let x, z;
        do {
            x = pusat ? G(pusat.x) + (Math.random() * 7 | 0) - 3 : Math.random() * N | 0;
            z = pusat ? G(pusat.z) + (Math.random() * 7 | 0) - 3 : Math.random() * N | 0;
        } while (peta[z]?.[x] !== 0);
        o.tuju = sel(x, z); o.jalur = null;
    }
    if ((o.hitung -= dt) < 0 || !o.jalur || jarak(h.position, o.jalur) < .15) { o.jalur = langkah(h.position, o.tuju); o.hitung = .4; }
    const arah = V(o.jalur.x - h.position.x, o.jalur.z - h.position.z), sisa = arah.length();
    const laju = q ? 2.5 + i * .15 + st.level * .2 : o.ingat > 0 ? 2.1 : 1.3;
    if (sisa > .01) { h.position.addScaledVector(arah.normalize(), Math.min(sisa, laju * dt)); h.rotation.y = Math.atan2(arah.x, arah.z); }
}

// ! teror pelan: sosok di ujung lorong, langkah di belakang, lampu padam
const redup = scene.children.find(o => o.isHemisphereLight);
scene.fog.density = .148;
let sosok, dilihat = 0, umur = 0, tungguSosok = 25, jalanLama = 0, tungguPadam = 70, padamSampai = 0;
const posLama = new THREE.Vector3();
function langkahPalsu(tunda) {
    if (!ac) return;
    const d = ac.createBuffer(1, ac.sampleRate * .12 | 0, ac.sampleRate), x = d.getChannelData(0);
    for (let n = 0; n < x.length; n++) x[n] = (Math.random() * 2 - 1) * (1 - n / x.length) ** 4;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = d; f.frequency.value = 280; g.gain.value = 1.6;
    src.connect(f).connect(g).connect(keluaran); src.start(ac.currentTime + tunda);
}
function teror(dt) {
    if (st.level === 3) { if (sosok) sosok.visible = false; return; }
    // kamu berhenti, tapi masih ada dua langkah lagi
    const bergerak = posLama.distanceTo(cam.position) > .01; posLama.copy(cam.position);
    if (bergerak) jalanLama += dt;
    else { if (jalanLama > 4 && Math.random() < .35) { langkahPalsu(.45); langkahPalsu(1); } jalanLama = 0; }
    if ((tungguPadam -= dt) < 0) { tungguPadam = 60 + Math.random() * 60; padamSampai = waktu + 3; }
    if (sosok?.visible) {
        const arah = sosok.position.clone().sub(cam.position).setY(0).normalize();
        if (cam.getWorldDirection(new THREE.Vector3()).dot(arah) > .9) dilihat += dt;
        umur += dt;
        if (dilihat > .8 || umur > 7 || jarak(sosok.position, cam.position) < 6) { sosok.visible = false; padamSampai = waktu + .35; }
        return;
    }
    if ((tungguSosok -= dt) > 0 || !hantu[0].userData.badan) return;
    if (!sosok) { sosok = hantu[0].userData.badan.clone(); sosok.visible = false; scene.add(sosok); }
    const maju = cam.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    for (let d = 15; d >= 8; d--) {
        const p = V(cam.position.x + maju.x * d, cam.position.z + maju.z * d);
        if (tembok(p.x, p.z) || !terlihat(cam.position, p)) continue;
        sosok.position.copy(p); sosok.rotation.set(0, Math.atan2(-maju.x, -maju.z), 0); sosok.visible = true;
        dilihat = umur = 0; tungguSosok = 30 + Math.random() * 30; break;
    }
}

// ! lompat
let tinggiMata = 1.6, udara = 0, vy = 0, bunyiJatuh = 0;
function lompat() { if (main && !gugur && !jongkok && udara === 0) vy = 3.6; }
addEventListener('keydown', e => { if (e.code === 'Space' && main) { e.preventDefault(); document.activeElement?.blur(); if (!e.repeat) lompat(); } });
$('lompat').onpointerdown = lompat;

// ! voice chat jarak dekat. Semua pemain saling menelepon langsung.
let peer, aliranKu, micAktif = true, meter, bisingSampai = 0, radiusBising = 0, bicaraSampai = 0;
const obrolan = new Map(); // id pemain -> { call, gain, pan, audio }
const sampel = new Float32Array(512);
async function siapMic() {
    try {
        aliranKu = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
        meter = ac.createAnalyser(); meter.fftSize = 512; ac.createMediaStreamSource(aliranKu).connect(meter);
    } catch (e) {
        console.error(e); info = 'Mic tidak aktif. Izinkan akses mic (perlu https atau localhost).';
        aliranKu = ac.createMediaStreamDestination().stream; // aliran hening, tetap bisa mendengar teman
        micAktif = false;
    }
    tombolMic();
}
function tombolMic() { $('mic').textContent = micAktif ? 'Mic nyala' : 'Mic mati'; aliranKu?.getAudioTracks().forEach(t => t.enabled = micAktif); }
function gantiMic() { if (!meter) return; micAktif = !micAktif; tombolMic(); }
$('mic').onclick = e => { gantiMic(); e.target.blur(); };
addEventListener('keydown', e => { if (e.code === 'KeyV' && !e.repeat && main) gantiMic(); });
function pasang(id, call) {
    const o = { call }; obrolan.set(id, o);
    call.on('stream', aliran => {
        if (o.gain) return;
        o.audio = new Audio(); o.audio.srcObject = aliran; o.audio.muted = true; o.audio.play().catch(() => {}); // Chrome butuh ini agar aliran jalan
        o.gain = ac.createGain(); o.gain.gain.value = 0; o.pan = ac.createStereoPanner();
        ac.createMediaStreamSource(aliran).connect(o.gain).connect(o.pan).connect(jalurSuara);
    });
    const lepas = () => obrolan.get(id) === o && putusSuara(id);
    call.on('close', lepas); call.on('error', lepas);
}
function putusSuara(id) {
    const o = obrolan.get(id); if (!o) return;
    obrolan.delete(id); o.gain?.disconnect(); o.call.close();
}
const jawab = call => { call.answer(aliranKu); pasang(call.peer, call); };
// makin jauh makin pelan, hilang di 18 m
function aturObrolan() {
    ac?.resume();
    // pemain hidup tidak mendengar yang sudah gugur; sesama yang gugur tetap bisa ngobrol
    const bicara = id => { const t = teman.get(id); return !!t?.v && (gugur || !t.m) && (gugur && t.m || jarak(t, cam.position) < 18); };
    const adaBicara = [...obrolan.keys()].some(bicara);
    redam += ((adaBicara ? SAAT_BICARA : 1) - redam) * .12; // turun dan naik halus
    if (latar) latar.gain.value = redam * VOLUME_GAME;
    for (const [id, o] of obrolan) {
        const t = teman.get(id); if (!t || !o.gain) continue;
        const d = jarak(t, cam.position), r = cam.rotation.y;
        o.gain.gain.setTargetAtTime((t.m ? (gugur ? 1 : 0) : Math.max(0, 1 - d / 18)) * KERAS_TEMAN * (adaBicara && !bicara(id) ? SAAT_BICARA : 1), ac.currentTime, .05);
        o.pan.pan.value = THREE.MathUtils.clamp(((t.x - cam.position.x) * Math.cos(r) - (t.z - cam.position.z) * Math.sin(r)) / Math.max(d, 1), -1, 1);
    }
}
// seberapa jauh suaramu terdengar hantu (meter)
function bising() {
    if (meter && micAktif) {
        meter.getFloatTimeDomainData(sampel);
        const keras = Math.sqrt(sampel.reduce((n, v) => n + v * v, 0) / sampel.length);
        if (keras > .015) bicaraSampai = waktu + .35;
        if (keras > .03) { radiusBising = Math.min(22, 7 + keras * 120); bisingSampai = waktu + .6; }
    }
    if (waktu < bunyiJatuh) return Math.max(9, waktu < bisingSampai ? radiusBising : 0);
    return waktu < bisingSampai ? radiusBising : 0;
}

// ! suasana: dengung rendah, desis neon, ketukan jauh, debu di sorot senter
let dengung, desis, tungguKetuk = 14;
const debu = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 450 }, () => (Math.random() - .5) * 7), 3)),
    new THREE.PointsMaterial({ color: 0x9a9270, size: .012, transparent: true, opacity: .6 }));
scene.add(debu);
function nadaTetap(f, tipe, tujuan) { const o = ac.createOscillator(); o.type = tipe; o.frequency.value = f; o.connect(tujuan); o.start(); }
function ketuk(tunda, pan) {
    const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(), t = ac.currentTime + tunda;
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .2);
    g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); p.pan.value = pan;
    o.connect(g).connect(p).connect(keluaran); o.start(t); o.stop(t + .5);
}
function suasana(dt, takut) {
    debu.position.copy(cam.position); debu.rotation.y = waktu * .03; debu.position.y += Math.sin(waktu * .4) * .1;
    if (!ac || !keluaran) return;
    if (!dengung) {
        dengung = ac.createGain(); desis = ac.createGain(); dengung.gain.value = desis.gain.value = 0;
        dengung.connect(keluaran); desis.connect(keluaran);
        nadaTetap(41, 'sine', dengung); nadaTetap(43.3, 'sine', dengung); // selisih kecil = denyut tidak nyaman
        nadaTetap(120, 'sawtooth', desis);
    }
    const hening = main && !st.menang && st.level !== 3 ? Math.max(0, 1 - takut * 1.6) : 0;
    dengung.gain.setTargetAtTime(.22 * hening, ac.currentTime, .5);
    desis.gain.setTargetAtTime(waktu < padamSampai ? 0 : .012 * hening, ac.currentTime, .03);
    if (main && st.level !== 3 && (tungguKetuk -= dt) < 0) {
        tungguKetuk = 18 + Math.random() * 25; const sisi = Math.random() < .5 ? -.9 : .9;
        for (let i = 0; i < 3; i++) ketuk(i * .55, sisi);
    }
}

// ! menu & multiplayer
// minta gerakan mentah (tanpa akselerasi Windows); kalau tidak didukung, kunci biasa
const kunciMouse = () => {
    if (!matchMedia('(pointer:fine)').matches) return;
    cv.requestPointerLock?.({ unadjustedMovement: true })?.catch?.(e => e.name === 'NotSupportedError' && cv.requestPointerLock()?.catch?.(() => {}));
};
let lalu = 0, abaikan = 1;
// buang lompatan palsu dari browser: terlalu besar, atau mendadak jauh di atas gerakan sebelumnya
function lompatan(x, y) {
    const n = Math.hypot(x, y), palsu = n > 300 || (n > 120 && n > lalu * 4);
    lalu = n; return palsu;
}
function mulai() {
    // pembuka hanya untuk permainan baru, bukan lanjut dari checkpoint
    if (st.level === 1 && !st.kunci && !st.pasang && !st.ambil.some(Boolean)) cs.putar('pembuka');
    main = true; $('menu').hidden = true; document.body.classList.add('main'); kunciMouse(); }
document.addEventListener('mousemove', e => {
    if (document.pointerLockElement !== cv) return;
    if (abaikan > 0) { abaikan--; return; }
    if (lompatan(e.movementX, e.movementY)) return;
    cam.rotation.y -= e.movementX * .0022 * sensi;
    cam.rotation.x = THREE.MathUtils.clamp(cam.rotation.x - e.movementY * .0022 * sensi, -1.2, 1.2);
});
document.addEventListener('pointerlockchange', () => abaikan = 1);
document.addEventListener('pointerlockchange', () => document.body.classList.toggle('kunci', document.pointerLockElement === cv));
function terapkan(d) {
    const baru = stSah(d.st); if (!baru) return;
    st = baru; d = { h: hantuSah(d.h), pemain: daftarSah(d.pemain) };
    d.h.forEach((h, i) => { hantu[i].position.set(h[0], 0, h[1]); hantu[i].rotation.y = h[2]; hantu[i].visible = h[3]; otak[i].kejar = h[4]; });
    const ada = new Set(d.pemain.map(([id]) => id));
    for (const [id, t] of teman) if (!ada.has(id)) { notif(`${bersih(t.n) || 'Pemain'} terputus.`); hapus(id); }
    for (const [id, p] of d.pemain) {
        teman.set(id, p);
        // tamu menelepon host; antar tamu, id yang lebih kecil yang menelepon
        if (!obrolan.has(id) && (id === 'host' || peer.id < id)) pasang(id, peer.call(id === 'host' ? conn.peer : id, aliranKu));
    }
}
// lepas model pemain beserta memori GPU-nya
function buang(m) {
    scene.remove(m);
    m.traverse(o => {
        if (o.isMesh) o.geometry.dispose();
        o.skeleton?.dispose();
        if (o.material) for (const b of [o.material].flat()) { if (b.map !== gambarIkon) b.map?.dispose(); b.dispose(); }
    });
}
function hapus(id) { putusSuara(id); teman.delete(id); const m = wujud.get(id); if (m) buang(m); wujud.delete(id); }
function sambung(c) { // sisi tamu
    conn = c;
    let terbuka = false; urutTerima = 0;
    c.on('open', () => {
        terbuka = true; hostJeda = false;
        menyambung = false; hostTerakhir = Date.now();
        if (main) notif('Tersambung kembali.'); else mulai();
    });
    c.on('data', d => {
        if (c !== conn) return;
        hostTerakhir = Date.now();
        if (d.hb) { if (d.jeda && !hostJeda) notif('Host sedang membuka aplikasi lain. Menunggu…'); hostJeda = !!d.jeda; return; }
        if (d.st) { if (d.s <= urutTerima) return; urutTerima = d.s; sesiAdmin = d.adm || 0; } // buang keadaan lama yang datang terlambat
        if (d.penuh) return keMenu('Room penuh (maks. 4 pemain).');
        if ([0, 1, 2, 3].includes(d.no)) { nomor = d.no; aku = [0, 1, 2, 3, 4, 5].includes(d.k) ? d.k : 0; if (!main) keTitikAwal(); }
        if (d.st) terapkan(d);
        if (d.chat) tampilChat(d.chat);
    });
    c.on('close', () => c === conn && terbuka && putusDariHost()); // gagal sebelum terbuka diurus sambungTamu
}
const tamu = new Map(); // sisi host: id -> koneksi
function keluarkan(c) {
    if (tamu.get(c.peer) !== c) return;
    tamu.delete(c.peer); hapus(c.peer); c.close();
    notif(`${c.nama || 'Pemain'} terputus. Bisa masuk lagi dengan kode ${kodeRoom}.`);
}
const posisiHantu = () => hantu.map((h, i) => [h.position.x, h.position.z, h.rotation.y, h.visible, otak[i].kejar]);
const keadaan = untuk => ({ adm: lapor.sesi(), st, h: posisiHantu(), pemain: [...(posKu ? [['host', posKu]] : []), ...[...teman].filter(([id]) => id !== untuk)] });
function terima(c) {
    const m = c.metadata || {}; // diisi tamu yang menyambung ulang
    for (const t of [...tamu.values()]) // sambungan lama dari tamu yang sama jangan memakan slot
        if (m.uid && t.metadata?.uid === m.uid) { tamu.delete(t.peer); hapus(t.peer); t.close(); }
    if (tamu.size >= 3) return c.on('open', () => { c.send({ penuh: true }); setTimeout(() => c.close(), 500); });
    const bebas = n => n !== nomor && ![...tamu.values()].some(t => t.no === n);
    const no = [0, 1, 2, 3].includes(m.no) && bebas(m.no) ? m.no : [0, 1, 2, 3].find(bebas);
    c.no = no; c.terakhir = Date.now(); tamu.set(c.peer, c);
    c.on('open', () => { c.terakhir = Date.now(); c.send({ no, k: [0, 1, 2, 3, 4, 5].includes(m.k) ? m.k : karakterSlot(no) }); if (!main) mulai(); if (dibangun === st.benih) c.send({ s: ++urutKirim, ...keadaan(c.peer) }); }); // peta langsung dikirim, tak menunggu layar host
    c.on('data', d => {
        c.terakhir = Date.now();
        if (!d || typeof d !== 'object') return;
        if (d.hb) return void (c.jeda = !!d.jeda);
        const p = d.p && pemainSah(d.p);
        if (p) { teman.set(c.peer, p); if (c.nama === undefined) { c.nama = p.n; notif(`${c.nama || 'Pemain'} bergabung.`); } }
        if (d.a && teman.has(c.peer)) aksi(d.a, teman.get(c.peer));
        if (typeof d.c === 'string') sebarChat(c.nama, teman.get(c.peer)?.m, d.c);
    });
    c.on('close', () => keluarkan(c)); c.on('error', () => keluarkan(c));
}

// ! sambungan: notifikasi, sambung ulang, dan pindah host
let posKu = null, kodeRoom = '', menyambung = false, hostTerakhir = 0, giliran = 1, waktuNotif;
const idRoom = () => 'siaran0302-' + kodeRoom;
const UID = crypto.getRandomValues(new Uint32Array(2)).join('-'); // penanda tamu saat mencoba menyambung berkali-kali
const BATAS_PUTUS = 30000, BATAS_JEDA = 180000; // diam 30 dtk = putus; sedang di aplikasi lain = tunggu 3 menit
let urutKirim = 0, urutTerima = 0, hostJeda = false;
let adminPanel = null; // panel admin, hanya ada di game.html#admin
const lancar = c => c.open && !(c.dataChannel?.bufferedAmount > 65536); // jangan menumpuk antrean di jaringan lambat
const ingatRoom = () => { try { localStorage.setItem('siaran-room', kodeRoom); } catch {} };
try { $('code').value = localStorage.getItem('siaran-room') || ''; } catch {}
function notif(teks) {
    $('notif').textContent = teks; $('notif').hidden = false;
    clearTimeout(waktuNotif); waktuNotif = setTimeout(() => $('notif').hidden = true, 4500);
}
function bukaPeer(id) {
    const p = id ? new Peer(id) : new Peer();
    peer = p; p.on('call', jawab);
    p.on('disconnected', () => setTimeout(() => p === peer && !p.destroyed && p.reconnect(), 1000));
    return p;
}
function tutupPeer() {
    const p = peer; conn = peer = null;
    [...obrolan.keys()].forEach(putusSuara); p?.destroy();
}
function keMenu(pesan) {
    $('batal').onclick();
    main = false; cobaKu = -1; gugur = false; $('menu').hidden = false; $('pad').hidden = true;
    document.body.classList.remove('main', 'spek'); document.exitPointerLock?.();
    $('msg').textContent = ''; $('teksDialog').textContent = pesan; $('dialog').hidden = false;
}
function sambungTamu(n, ulangSambung) {
    const s = sesi; tutupPeer();
    const p = bukaPeer(); let selesai = false;
    const gagalSekali = jenis => {
        if (selesai || s !== sesi || p !== peer) return;
        selesai = true; clearTimeout(batas);
        // host hilang: tamu dengan nomor terkecil mengambil alih room
        if (ulangSambung && jenis === 'peer-unavailable' && n >= giliran + 3) return jadiHost(n);
        if (n >= (ulangSambung ? 15 : 5)) return keMenu(jenis === 'peer-unavailable' ? 'Room sudah tidak digunakan.' : 'Tidak bisa terhubung ke room. Cek koneksi internet.');
        setTimeout(() => s === sesi && sambungTamu(n + 1, ulangSambung), 2000);
    };
    const batas = setTimeout(() => gagalSekali('timeout'), 15000); // jaringan seluler sering butuh > 8 dtk
    p.on('error', e => gagalSekali(e.type));
    p.once('open', () => { // once: sambung ulang ke server sinyal tidak boleh membuat koneksi kedua
        if (p !== peer) return;
        const c = p.connect(idRoom(), { metadata: ulangSambung ? { uid: UID, no: nomor, k: aku } : { uid: UID } });
        c.on('open', () => { selesai = true; clearTimeout(batas); ingatRoom(); });
        sambung(c);
    });
}
function jadiHost(n) {
    const s = sesi; tutupPeer();
    const p = bukaPeer(idRoom());
    p.on('error', e => { if (s === sesi && p === peer && e.type === 'unavailable-id') sambungTamu(n + 1, true); });
    p.on('connection', terima);
    p.once('open', () => {
        if (s !== sesi || p !== peer) return;
        peran = 'host'; menyambung = false; urutKirim = 0; simpan();
        notif('Host keluar. Sekarang kamu jadi host.');
    });
}
function putusDariHost() {
    if (peran !== 'guest' || menyambung) return;
    menyambung = true; conn = null;
    giliran = 1 + 3 * [...teman].filter(([id, t]) => id !== 'host' && t.no < nomor).length;
    [...teman.keys()].forEach(hapus);
    notif('Koneksi ke host terputus. Menyambung ulang…');
    const s = sesi; setTimeout(() => s === sesi && sambungTamu(1, true), 1000);
}
// ! admin yang memantau: tiap pemain diberi tahu, lalu mengirim mic-nya (satu arah) ke admin
let sesiAdmin = 0, sadap = null;
function aturSadap() {
    const sesiKini = peran === 'host' ? lapor.sesi() : peran === 'guest' && conn?.open ? sesiAdmin : 0;
    if (sadap && (sadap.sesi !== sesiKini || sadap.peer !== peer)) { sadap.call.close(); sadap = null; }
    if (!sesiKini || sadap || !aliranKu || !peer?.open) return;
    const call = peer.call(HUB, aliranKu); if (!call) return;
    sadap = { call, sesi: sesiKini, peer };
    const lepas = () => { if (sadap?.call === call) sadap = null; };
    call.on('close', lepas); call.on('error', lepas);
    notif('Admin sedang memantau room ini dan bisa mendengar suaramu.');
}
setInterval(aturSadap, 1000);
// detak jantung terpisah dari loop gambar: tetap terkirim saat layar tidak digambar (pindah aplikasi, memuat level)
function kirimDetak() {
    const d = { hb: 1, jeda: document.hidden };
    if (peran === 'host') { for (const c of tamu.values()) if (c.open) c.send(d); }
    else if (peran === 'guest' && conn?.open) conn.send(d);
}
const segarkanWaktu = () => { hostTerakhir = Date.now(); for (const c of tamu.values()) c.terakhir = Date.now(); };
function pulihkan() { // sambungkan lagi ke server sinyal supaya kode room tetap bisa dimasuki
    if (!peer) return;
    if (!peer.destroyed) { if (peer.disconnected) peer.reconnect(); }
    else if (peran === 'host' && kodeRoom) bukaPeer(idRoom()).on('connection', terima);
}
let tik = Date.now();
setInterval(() => {
    const kini = Date.now();
    if (kini - tik > 8000) segarkanWaktu(); // HP ini sendiri baru saja beku, jangan tendang siapa pun
    tik = kini; kirimDetak(); pulihkan();
    if (document.hidden) return;
    if (peran === 'host') { for (const c of [...tamu.values()]) if (kini - c.terakhir > (c.jeda ? BATAS_JEDA : BATAS_PUTUS)) keluarkan(c); }
    else if (peran === 'guest' && conn?.open && kini - hostTerakhir > (hostJeda ? BATAS_JEDA : BATAS_PUTUS)) putusDariHost();
}, 2000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { segarkanWaktu(); tik = Date.now(); pulihkan(); } kirimDetak(); });
addEventListener('online', pulihkan);
addEventListener('pagehide', e => { if (!e.persisted) peer?.destroy(); });
// ! chat teks. Tamu mengirim ke host, host meneruskan ke semua
function tampilChat({ n, t, m, a }) {
    const baris = document.createElement('div');
    baris.textContent = `${a ? '★ ADMIN' : bersih(n) || 'Pemain'}${m ? ' (gugur)' : ''}: ${String(t).slice(0, 80)}`; // textContent: aman dari HTML
    $('log').append(baris);
    while ($('log').children.length > 5) $('log').firstChild.remove();
    setTimeout(() => baris.remove(), 9000);
}
function sebarChat(n, m, t, a = false) {
    const chat = { n, m: !!m, t: String(t).slice(0, 80), a };
    for (const c of tamu.values()) if (c.open) c.send({ chat });
    if (lapor.menonton()) lapor.kirim({ chat });
    tampilChat(chat);
}
function bukaChat() {
    if (!main || peran === 'solo' || !$('pad').hidden) return;
    for (const k in keys) keys[k] = false; // tombol gerak jangan tertinggal tertekan
    $('formChat').hidden = false; document.exitPointerLock?.(); $('pesanChat').focus();
}
function tutupChat() { $('formChat').hidden = true; $('pesanChat').value = ''; $('pesanChat').blur(); if (main) kunciMouse(); }
$('chat').onclick = () => $('formChat').hidden ? bukaChat() : tutupChat();
$('formChat').onsubmit = e => {
    e.preventDefault();
    const t = $('pesanChat').value.trim();
    if (t) {
        if (modeAdmin === 'tonton') { if (!adminPanel.kirimChat(t)) notif('Pilih room dulu untuk ikut chat.'); }
        else if (peran === 'host') sebarChat(nick, gugur, t);
        else if (conn?.open) conn.send({ c: t });
        else notif('Belum tersambung, pesan tidak terkirim.');
    }
    tutupChat();
};
$('pesanChat').onkeydown = e => { e.stopPropagation(); if (e.code === 'Escape') tutupChat(); }; // jangan gerakkan karakter saat mengetik
addEventListener('keydown', e => { if ((e.code === 'Enter' || e.code === 'KeyT') && main && $('formChat').hidden) { e.preventDefault(); bukaChat(); } });

$('tutupDialog').onclick = () => $('dialog').hidden = true;

const gagal = e => $('msg').textContent = `Gagal terhubung (${e.type}). Tekan Batalkan lalu coba lagi.`;
$('reset').onclick = () => { hapusCp(); $('msg').textContent = 'Checkpoint dihapus.'; };
$('solo').onclick = () => { muatCp(); suara(); mulai(); siapMic(); };
let sesi = 0; // naik tiap dibatalkan, supaya proses yang masih menunggu mic ikut berhenti
const stopMic = () => { aliranKu?.getTracks().forEach(t => t.stop()); aliranKu = meter = null; micAktif = true; };
function kunciMenu(label) {
    ['solo', 'host', 'join', 'level'].forEach(n => $(n).disabled = true);
    $('batal').textContent = label; $('batal').hidden = false;
}
$('batal').onclick = () => {
    sesi++;
    tamu.clear(); tutupPeer(); menyambung = false; $('log').textContent = '';
    [...teman.keys()].forEach(hapus);
    stopMic(); peran = 'solo'; nomor = 0; info = ''; aku = urutan[0];
    ['solo', 'host', 'join', 'level'].forEach(n => $(n).disabled = false);
    $('batal').hidden = true; $('msg').textContent = 'Dibatalkan.';
};
$('host').onclick = async () => {
    const pilihan = +$('level').value; // 0 = lanjut dari checkpoint
    kunciMenu('Batalkan room'); muatCp(); if (pilihan) ulang(pilihan, 'pilih'); suara(); peran = 'host';
    const s = sesi; await siapMic();
    if (s !== sesi) return stopMic();
    kodeRoom = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); ingatRoom();
    const p = bukaPeer(idRoom()); p.on('error', e => p === peer && !main && gagal(e));
    p.on('open', () => $('msg').textContent = `Kode room: ${kodeRoom}. Menunggu teman…`);
    p.on('connection', terima);
};
$('join').onclick = async () => {
    const kode = $('code').value.trim().toLowerCase();
    if (!kode) return void ($('msg').textContent = 'Isi kode room dulu.');
    kunciMenu('Batalkan gabung'); suara(); peran = 'guest'; kodeRoom = kode; $('msg').textContent = 'Menghubungkan…';
    const s = sesi; await siapMic();
    if (s !== sesi) return stopMic();
    sambungTamu(1, false);
};

// ! karakter pemain, diacak tiap game
const urutan = [0, 1, 2];
for (let i = 2; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [urutan[i], urutan[j]] = [urutan[j], urutan[i]]; }
let aku = urutan[0];
const karakterSlot = no => urutan[no % 3] + (no >= 3 ? 3 : 0); // 3..5 = model sama, warna beda
let gambarIkon;
function ikonSuara() {
    gambarIkon ||= gambar(g => {
        g.clearRect(0, 0, 128, 128);
        g.fillStyle = '#000c'; g.fillRect(8, 24, 112, 80);
        g.fillStyle = g.strokeStyle = '#f4f0d8'; g.lineWidth = 8;
        g.beginPath(); g.moveTo(24, 50); g.lineTo(42, 50); g.lineTo(64, 32); g.lineTo(64, 96); g.lineTo(42, 78); g.lineTo(24, 78); g.fill();
        for (const r of [16, 33]) { g.beginPath(); g.arc(68, 64, r, -.85, .85); g.stroke(); }
    });
    const ikon = new THREE.Sprite(new THREE.SpriteMaterial({ map: gambarIkon, transparent: true, fog: false }));
    ikon.position.y = 2.28; ikon.visible = false; return ikon;
}
const wujud = new Map(); // id -> model di scene
function buatKarakter(k) {
    const id = ['p2', 'p4', 'p5'][k % 3] || 'p2';
    const g = new THREE.Group(); g.visible = false;
    loader.load(`./models/pemain/${id}/scene.gltf`, ({ scene: m, animations }) => {
        const b = ukur(m), s = 1.65 / (b.max.y - b.min.y), c = b.getCenter(new THREE.Vector3());
        m.scale.multiplyScalar(s); m.position.multiplyScalar(s).sub(V(c.x * s, c.z * s, b.min.y * s)); g.add(m);
        m.traverse(o => { if (o.isMesh) { ps1(o.material); o.frustumCulled = false; if (k > 2) o.material.color?.set(0x7f9cff); if (o.material.map) o.material.map.magFilter = THREE.NearestFilter; } });
        g.userData.pose = rangka(m); g.userData.fase = 0;
        if (!HP) { const cahaya = new THREE.PointLight(0xfff2cc, 1.5, 4); cahaya.position.set(0, 1.4, .6); g.add(cahaya); }
    }, undefined, e => {
        console.error(e); gagalModel = `Model ${id} gagal dimuat. Cek folder models/pemain.`;
        const pengganti = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 1.1), new THREE.MeshLambertMaterial({ color: 0x3377aa }));
        pengganti.position.y = .85; g.add(pengganti);
    });
    return g;
}
let gagalModel = '', aksiKu = { n: 0, j: '' };

// ! nickname (dibersihkan karena nama teman ikut masuk ke innerHTML)
let nick = '';
try { nick = bersih(localStorage.getItem('siaran-nick')); } catch {}
function labelNama() {
    const c = document.createElement('canvas'); c.width = 192; c.height = 40;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, fog: false }));
    s.material.map.magFilter = THREE.NearestFilter;
    s.scale.set(1.2, .25, 1); s.position.y = 1.92; return s;
}
function tulisNama(s, teks) {
    if (s.userData.teks === teks) return;
    s.userData.teks = teks; s.visible = !!teks;
    const c = s.material.map.image, g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.font = '30px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(teks).width + 16;
    g.fillStyle = '#000b'; g.fillRect((c.width - w) / 2, 2, w, 36);
    g.fillStyle = '#f4f0d8'; g.fillText(teks, c.width / 2, 22);
    s.material.map.needsUpdate = true;
}
const pajangan = buatKarakter(aku);
const namaKu = labelNama(); pajangan.add(namaKu); tulisNama(namaKu, nick);
$('nick').value = nick;
$('nick').oninput = e => { nick = bersih(e.target.value); tulisNama(namaKu, nick); try { localStorage.setItem('siaran-nick', nick); } catch {} };
const etalase = new THREE.Scene(), kamEtalase = new THREE.PerspectiveCamera(40, 1, .1, 20);
etalase.add(new THREE.HemisphereLight(0xffffff, 0x222222, 1.6), pajangan);

// ! jongkok & sensitivitas
let jongkokSentuh = false, jongkok = false, sensi = 1;
try { sensi = +localStorage.getItem('siaran-sensi') || 1; } catch {}
$('jongkok').onpointerdown = () => $('jongkok').classList.toggle('aktif', jongkokSentuh = !jongkokSentuh);
$('sensi').value = sensi;
$('sensi').oninput = e => { sensi = +e.target.value; try { localStorage.setItem('siaran-sensi', sensi); } catch {} };
$('ganti').onclick = () => tonton++;
$('atur').onclick = () => $('geserSensi').hidden = !$('geserSensi').hidden;

// ! HP: joystick, tombol lari, layar penuh
const gerakStik = { x: 0, y: 0 }; let lariSentuh = false;
const stik = $('stik'), knop = stik.firstElementChild;
function geser(e) {
    const r = stik.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
    const n = Math.max(1, Math.hypot(x, y)); gerakStik.x = x /= n; gerakStik.y = y /= n;
    knop.style.transform = `translate(${x * R * .6}px, ${y * R * .6}px)`;
}
stik.onpointerdown = e => { stik.setPointerCapture(e.pointerId); geser(e); };
stik.onpointermove = e => stik.hasPointerCapture(e.pointerId) && geser(e);
stik.onpointerup = stik.onpointercancel = () => { gerakStik.x = gerakStik.y = 0; knop.style.transform = ''; };
$('lari').onpointerdown = () => $('lari').classList.toggle('aktif', lariSentuh = !lariSentuh);
$('penuh').onclick = async () => {
    const d = document.documentElement, minta = d.requestFullscreen || d.webkitRequestFullscreen;
    if (document.fullscreenElement || document.webkitFullscreenElement) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (!minta) return alert('Browser ini belum mendukung layar penuh. Di iPhone: tombol Bagikan > Tambah ke Layar Utama, lalu buka dari ikonnya.');
    try { await minta.call(d); await screen.orientation?.lock?.('landscape'); } catch {}
};

// ! loop
const clock = new THREE.Clock();
const dn = buatDunia({ renderer, THREE, scene, gambar, sel, S, peta, st: () => st, cam, dinding: dindingMesh.material, dasar, atap, redup, notif, kirim: a => kirimAksi(a), desa: () => desa, petunjuk });
let filterLama = '', hudLama = '';
// sejauh ini saja kabut masih tembus pandang; yang lebih jauh tidak perlu digambar
const batasLihat = () => st.level === 3 ? 250 : st.level === 1 ? 24 : st.level === 2 && !HP ? 75 : 40;
let sedangLari = false, stamina = 4, kirim = 0, platT = [-99, -99];
const cs = buatCutscene({ renderer, scene, hantu, daun, keluar, awal, tembok, S, nada, status: () => st,
    titik: dn.titik, buatKarakter, raksasa: { get tinggi() { return raksasa?.tinggi ?? 23; }, tanah: (x, z) => desa?.tanah(x, z) ?? 0 }, // karakter tiap pemain yang tersambung, diri sendiri di urutan pertama
    pemain: () => [aku, ...(peran === 'host' ? [...tamu.values()].map(c => teman.get(c.peer)?.k ?? karakterSlot(c.no))
        : [...teman.values()].map(t => t.k))].slice(0, 4) });
$('kualitas').value = mutu;
$('kualitas').onchange = e => {
    mutu = e.target.value; skala = 1; Q = PRESET[mutu] || PRESET[HP ? 'sedang' : 'tinggi'];
    try { localStorage.setItem('siaran-kualitas', mutu); } catch {}
    renderer.shadowMap.enabled = Q.bayang; desa?.kualitas(Q);
    scene.traverse(o => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; });
    resize(); gayaLevel(st.level);
};
$('gaya').value = GAYA;
$('gaya').onchange = e => {
    if (HP && e.target.value === 'realistis' && !confirm('Mode Realistis berat untuk HP: bisa patah-patah dan cepat panas. Lanjut?')) return void (e.target.value = GAYA);
    try { localStorage.setItem('siaran-gaya', e.target.value); } catch {}
    location.reload();
};
// pacing: jadwal tetap, jadi rata-rata tepat 60 (HP 30) juga di layar 90/120/144 Hz
const TARGET = HP ? 30 : 60, JEDA = 1000 / TARGET;
let jadwal = 0, frameLalu = 0, lama = 0, hitung = 0, lancarBerturut = 0;
const meterFps = new URLSearchParams(location.search).has('fps') ? document.body.appendChild(document.createElement('div')) : null;
if (meterFps) { meterFps.style.cssText = 'position:fixed;left:4px;bottom:40%;z-index:9;background:#000c;color:#3f6;padding:4px 8px;font:14px monospace;pointer-events:none;white-space:pre'; renderer.info.autoReset = false; }
function ukurFps(kini) {
    const jeda = kini - frameLalu; frameLalu = kini;
    if (jeda > 250) { lama = hitung = 0; return; } // baru memuat level / pindah tab: jangan dihitung
    lama += jeda; hitung++;
    if (lama < 1000) return;
    const fps = hitung * 1000 / lama, i = renderer.info.render; lama = hitung = 0;
    if (meterFps) meterFps.textContent = `FPS ${fps.toFixed(0)}\ndraw call ${i.calls}\nsegitiga ${i.triangles}\nresolusi ${renderer.domElement.height}p`;
    if (!main) return;
    if (HP && nyata && levelGaya === 1 && fps < TARGET * .85 && tingkat() > 0) { // HP kewalahan: turunkan satu tingkat
        Q = Object.values(PRESET)[tingkat() - 1]; gayaLevel(1); return notif('Kualitas diturunkan supaya lancar.');
    }
    if (mutu !== 'otomatis') return;
    const lambat = fps < TARGET * .85;
    lancarBerturut = fps > TARGET * .95 ? lancarBerturut + 1 : 0;
    const baru = lambat ? Math.max(.6, skala - .1) : lancarBerturut >= 5 ? Math.min(1, skala + .1) : skala;
    if (baru !== skala) { skala = baru; lancarBerturut = 0; resize(); }
}
renderer.setAnimationLoop(kini => {
    if (kini < jadwal - 2) return;
    jadwal += JEDA; if (jadwal < kini) jadwal = kini + JEDA;
    ukurFps(kini);
    if (meterFps) renderer.info.reset();
    const dt = Math.min(clock.getDelta(), .05);
    if (st.benih !== dibangun) { bangun(); cobaKu = -1; gayaLevel(st.level); }
    if (st.coba !== cobaKu) { cobaKu = st.coba; bangkit(); }
    const penonton = modeAdmin === 'tonton' || modeAdmin === 'terbang';
    if (penonton) { // admin: tidak punya badan, tidak dihitung, tidak bisa tertangkap
        if (!gugur) { gugur = true; document.body.classList.add('spek'); }
        if (!ditontonId) { // terbang bebas: WASD, Spasi naik, C turun
            const v = V((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + gerakStik.x, (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + gerakStik.y).multiplyScalar(9 * dt);
            v.applyAxisAngle(V(0, 0, 1), cam.rotation.y); cam.position.x += v.x; cam.position.z += v.z;
            cam.position.y += ((keys.Space ? 1 : 0) - (keys.KeyC ? 1 : 0)) * 6 * dt;
        }
    }
    if (main && !st.menang && !cs.aktif) {
        // gerak
        if (!gugur) {
        let mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), mz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
        if (gerakStik.x || gerakStik.y) { mx = gerakStik.x; mz = gerakStik.y; }
        jongkok = !!(keys.KeyC || jongkokSentuh);
        const lari = !jongkok && (keys.ShiftLeft || lariSentuh) && stamina > 0 && (mx || mz);
        stamina = THREE.MathUtils.clamp(stamina + (lari ? -dt : dt * .5), 0, 4);
        const v = V(mx, mz).clampLength(0, 1).multiplyScalar((lari ? 5.4 : jongkok ? 1.5 : 3.2) * dt).applyAxisAngle(V(0, 0, 1), cam.rotation.y);
        const p = cam.position;
        const muat = (x, z) => ![[.35,.35],[-.35,.35],[.35,-.35],[-.35,-.35]].some(([a, b]) => tembok(x + a, z + b));
        const diKolam = st.level === 2, dasarMata = tinggiMata + udara;
        const diDesa = st.level === 3 && !!desa;
        if (diDesa) desa.jalan(p, v.x * 1.4, v.z * 1.4, kaki);
        else if (!diKolam) { if (muat(p.x + v.x, p.z)) p.x += v.x; if (muat(p.x, p.z + v.z)) p.z += v.z; }
        sedangLari = !!lari;
        tinggiMata = THREE.MathUtils.damp(tinggiMata, jongkok ? 1 : 1.6, 10, dt);
        if (vy || udara) { vy -= 11 * dt; udara = Math.max(0, udara + vy * dt); if (!udara) { vy = 0; bunyiJatuh = waktu + .5; } }
        if (diDesa) { kaki = THREE.MathUtils.damp(kaki, desa.pijak(p.x, p.z, kaki), 14, dt); p.y = kaki + tinggiMata + udara; }
        else if (!diKolam) p.y = tinggiMata + udara;
        else { // di kolam: tombol lompat/Spasi = berenang naik, jongkok/C = menyelam
            p.y -= lompatLalu;
            const dalam = dn.kolam().gerak(p, v.x, v.z, keys.Space || vy > 0, jongkok, tinggiMata, dt);
            if (dalam) udara = vy = 0;
            p.y += lompatLalu = udara;
        }
        }
        const p = cam.position;
        const pemain = [...(gugur ? [] : [{ x: p.x, z: p.z, y: st.level === 3 ? kaki : undefined, l: sedangLari, j: jongkok, s: bising() }]), ...[...teman.values()].filter(hidup)];
        // gugur semua hanya jika host DAN setiap tamu yang tersambung sudah melapor gugur di percobaan ini
        const habis = gugur && [...tamu.keys()].every(id => { const t = teman.get(id); return t && t.m && t.b === st.benih && t.c === st.coba; });
        if (peran !== 'guest' && habis) semuaGugur();
        else if (peran !== 'guest') { // simulasi host
            st.t += dt;
            const n = st.ambil.filter(Boolean).length;
            hantu.forEach((h, i) => {
                h.visible = st.level === 3 ? i < JML_RAKSASA : st.t > 20 && i <= n;
                if (st.level === 3) { if (!raksasaTampak) sebarRaksasa(pemain); pikirRaksasa(i, pemain, dt); return; }
                if (!h.visible) return;
                pikir(h, i, pemain.filter(o => !dn.aman(o)), dt);
            });
            // plat: injakan bertahan 2 dtk (co-op) atau 14 dtk (solo)
            plat.forEach((q, i) => { if (st.kunci && pemain.some(o => jarak(o, q) < 1)) platT[i] = st.t; });
            if (platT.every(t => st.t - t < (pemain.length > 1 ? 2 : 14))) st.buka = true;
            if (st.buka && dn.beres() && pemain.some(o => jarak(o, keluar) < 1.2)) { if (st.level < 3) { const nyawa = st.nyawa; ulang(st.level + 1, 'naik'); st.nyawa = nyawa; simpan(); } else { st.menang = true; hapusCp(); } }
        }
        // tertangkap
        let dekat = 99;
        hantu.forEach(h => { if (h.visible) dekat = Math.min(dekat, jarak(h.position, p)); });
        if (dekat < (st.level === 3 ? (st.malam ? 5 : 0) : .9) && !gugur && !dn.aman({ x: p.x, z: p.z, y: st.level === 3 ? kaki : undefined, j: jongkok }) && st.coba === cobaKu) { // tertangkap: jadi penonton sampai semua gugur
            gugur = true; mayat = { x: p.x, z: p.z }; document.body.classList.add('spek'); $('pad').hidden = true; sedangLari = false;
            if (st.level === 3) { kagetRaksasa = 1.8; jeritRaksasa(2, 0); navigator.vibrate?.(500); }
            else kaget(hantu.find(h => h.visible && jarak(h.position, p) === dekat), 1.2);
        }
    }
    if ((conn?.open || tamu.size || lapor.menonton()) && (kirim += dt) > .066) {
        kirim = 0;
        const me = { x: gugur ? mayat.x : cam.position.x, z: gugur ? mayat.z : cam.position.z, /* bukan posisi kamera penonton */ l: sedangLari, j: jongkok, u: udara > 0, s: bising(), v: micAktif && waktu < bicaraSampai, h: st.level > 1 ? cam.position.y - tinggiMata : udara, b: st.benih, r: cam.rotation.y, k: aku, a: aksiKu, n: nick, c: st.coba, m: gugur, no: nomor };
        if (peran === 'guest') { if (conn?.open && lancar(conn)) conn.send({ p: me }); }
        else {
            const h = posisiHantu(); posKu = me;
            if (lapor.menonton()) lapor.kirim({ st, h, pemain: [['host', me], ...teman] });
            urutKirim++;
            for (const [id, c] of tamu) if (lancar(c)) c.send({ s: urutKirim, adm: lapor.sesi(), st, h, pemain: [['host', me], ...[...teman].filter(([lain]) => lain !== id)] });
        }
    }
    let ancam = 99;
    hantu.forEach(h => { if (h.visible && (st.level !== 3 || st.malam)) ancam = Math.min(ancam, jarak(h.position, cam.position)); });
    const takut = Math.max(0, 1 - ancam / (st.level === 3 ? 45 : 8));
    if (main && !st.menang && takut && (detak -= dt) < 0) { nada(55, .18, .4); detak = 1.1 - takut * .7; }
    senter.intensity = waktu < padamSampai ? 0 : Math.random() < takut * .25 ? 3 : 40;
    redup.intensity = waktu < padamSampai ? .02 : .26;
    dn.update(dt, peran !== 'guest');
    aturRaksasa(dt);
    if (st.level === 3 && cam.far !== Q.jauh) { cam.far = Q.jauh; cam.updateProjectionMatrix(); }
    hangatkan();
    musik.volume = Math.max(0, 1 - takut * 1.6) * redam * VOLUME_GAME; // hening saat ia dekat
    suasana(dt, takut);
    if (main && !st.menang && !cs.aktif) teror(dt);
    // filter CSS di canvas berat di HP: pasang hanya saat ada ancaman
    const t10 = Math.round(takut * 10) / 10, filter = t10 ? `saturate(${1 - t10 * .8}) brightness(${1 - t10 * .2})` : '';
    if (filter !== filterLama) cv.style.filter = filterLama = filter;
    if (main && ++frame % (HP ? 10 : 4) === 0 && st.level === 1) gambarTV(st.t);
    aturSuara();
    aturObrolan();
    gambarLayarKaset(frame);
    bunyiLangkah();
    document.body.classList.toggle('multi', peran !== 'solo');
    if ((!main || peran === 'solo') && !$('formChat').hidden) tutupChat();
        if (main && st.level !== 3 && hantu.some((h, i) => h.visible && otak[i].kejar && jarak(h.position, cam.position) < 12)) jeritan?.(.6);
    neon.color.setHex(Math.random() < .03 + takut * .3 ? 0x151408 : 0x8a8550);
    const dekatBenda = posKaset.some((q, i) => st.ambil[i] === false && jarak(q, cam.position) < 2) || (!st.kunci && jarak(panel, cam.position) < 2.5) || jarak(posTV, cam.position) < 2.2;
    $('cross').style.color = dekatBenda ? '#ffd23f' : '#fff9';
    // lampu kaset diredupkan, bukan disembunyikan: jumlah lampu berubah = semua shader dikompilasi ulang (macet)
    kaset.forEach((k, i) => { const ada = st.ambil[i] === false; for (const c of k.children) if (c.isLight) c.intensity = ada ? 1.5 : 0; else c.visible = ada; k.rotation.y += dt; });
    daun.position.y = THREE.MathUtils.damp(daun.position.y, st.buka ? 2.7 : 0, 3, dt);
    lampu.material.color.set(st.kunci ? 0x33ff66 : 0xff2222);
    lantai.forEach(l => l.material.emissive.set(st.kunci ? 0x223388 : 0));
    for (const [id, data] of teman) {
        let t = wujud.get(id);
        if (t && t.userData.k !== data.k) { buang(t); t = null; }
        if (!t) { t = buatKarakter(data.k); t.userData.k = data.k; t.userData.ikon = ikonSuara(); t.add(t.userData.ikon); t.userData.nama = labelNama(); t.add(t.userData.nama); wujud.set(id, t); scene.add(t); t.position.set(data.x, 0, data.z); }
        const u = t.userData; tulisNama(u.nama, bersih(data.n) || 'Pemain'); u.ikon.visible = !!data.v; u.ikon.scale.setScalar(.38 + Math.sin(waktu * 14) * .03);
        const sisa = Math.hypot(data.x - t.position.x, data.z - t.position.z);
        const halus = sisa > 4 ? 1 : 1 - Math.exp(-15 * dt);
        t.visible = !data.m && jarak(data, cam.position) < batasLihat();
        t.position.set(t.position.x + (data.x - t.position.x) * halus, (data.j ? -.35 : 0) + (data.h || 0), t.position.z + (data.z - t.position.z) * halus);
        t.rotation.y = data.r + Math.PI;
        if (data.a && data.a.n !== (u.aksi || 0)) { u.aksi = data.a.n; u.mulai = waktu; }
        const p = (waktu - (u.mulai ?? -9)) / 1.1;
        if (sisa > .02) u.jalanSampai = waktu + .15;
        const jalan = waktu < u.jalanSampai;
        if (jalan) u.fase += dt * (data.l ? 11 : 8);
        if (t.visible) u.pose?.(u.fase, jalan ? (data.k % 3 === 0 ? .5 : 1) : 0, p < 1 ? data.a.j : null, p, data.j, false, data.l, data.u);
    }
    // kamera penonton: ikut mata pemain yang masih hidup
    let ditonton = '';
    ditontonId = null;
    if (gugur && (!penonton || ikuti)) {
        const daftarHidup = [...teman].filter(([, d]) => hidup(d));
        if (daftarHidup.length) {
            const [id, d] = daftarHidup[tonton % daftarHidup.length], m = wujud.get(id);
            if (m) {
                ditontonId = id; m.visible = false;
                for (const lain of wujud.values()) if (Math.hypot(lain.position.x - m.position.x, lain.position.z - m.position.z) < .9) lain.visible = false; // jangan menutupi kamera
                cam.position.set(m.position.x, (d.j ? 1 : 1.6) + (d.h || 0), m.position.z);
                cam.rotation.set(0, d.r, 0);
                ditonton = bersih(d.n) || 'teman';
            }
        }
    }
    waktu += dt;
    hantu.forEach((h, i) => {
        h.position.y = st.level === 2 ? Math.max(-1.2, dn.kolam()?.lantai(h.position.x, h.position.z) ?? 0) : st.level === 3 && desa ? desa.tanah(h.position.x, h.position.z) : 0;
        const { badan, mx, tinggi } = h.userData; if (!badan) return;
        if (st.level === 3) return void (badan.visible = false); // di desa hanya ada makhluk raksasa
        badan.visible = cs.aktif || (h.visible && jarak(h.position, cam.position) < batasLihat());
        if (!badan.visible) return; // tidak terlihat: animasi tulang tidak dihitung
        const k = otak[i].kejar, t = waktu * (k ? 11 : 4) + i * 2;
        mx?.update(dt * (k ? 2.2 : .8));
        const sentak = Math.random() < (k ? .08 : .015) ? (Math.random() - .5) * .35 : 0;
        badan.position.y = Math.abs(Math.sin(t)) * (k ? .16 : .06);
        badan.rotation.set(k ? .22 : Math.sin(t / 3) * .04, sentak, Math.sin(t) * (k ? .1 : .05) + sentak / 2);
        if (i < 3) badan.scale.set(1 - Math.sin(t / 2) * .02, 1 + Math.sin(t / 2) * .035, 1); // Destare tidak diubah bentuknya
    });
    // co-op: host melihat angka, guest melihat urutan
    const slot = st.ambil.map((ada, i) => {
        const isi = !ada ? '--' : st.pasang ? 'diputar' : 'ada';
        return `<span class="slot${ada ? ' ada' : ''}"><small>${'ABCDE'[i]}</small>${isi}</span>`;
    }).join('');
    const tugas = penonton ? `Admin: ${ditonton ? 'menonton ' + ditonton : 'terbang bebas'}` : gugur && !st.menang ? `Kamu tertangkap. Menonton ${ditonton || '…'}` : st.menang ? 'Siaran berakhir. Kamu lolos.' : st.buka ? 'Pintu terbuka. Lari!' : st.kunci ? 'Injak dua plat biru.' : st.pasang ? 'Susun kodenya, masukkan di panel hijau.' : st.ambil.every(Boolean) ? 'Cari TV, pasang semua kaset.' : `Cari ${st.ambil.length} kaset rekaman.`;
    const jam = `03:${String(st.t / 60 | 0).padStart(2, '0')}:${String(st.t % 60 | 0).padStart(2, '0')}`;
    const baris = (nama, v) => `<span class="${v ? 'bicara' : ''}">${v ? '◀)) ' : ''}${nama}</span>`;
    const daftar = peran === 'solo' ? '' : (penonton ? '' : baris(nick || 'Kamu', micAktif && waktu < bicaraSampai)) + [...teman.values()].map((t, i) => baris(`${bersih(t.n) || `Teman ${i + 1}`}, ${t.m ? 'gugur' : `${Math.round(jarak(t, cam.position))} m`}`, t.v && (gugur || !t.m))).join('');
    const warta = st.t % 25 < 6 && st.t > 6 ? siaran[st.t / 25 & 3] : '';
    const hud = `<div class="tugas">${tugas}<small>${dn.tugas()}</small><span class="kaset">${slot}</span><small>Level ${st.level | 0} dari 3. Kesempatan: ${Number(st.nyawa ?? 2) | 0}. ${peran === 'solo' ? '' : `Room: ${kodeRoom}.`} ${info} ${gagalModel}</small></div><div class="rec">● REC</div><div class="daftar">${daftar}</div><div class="jam">26 DES 1996<br>${jam}</div><div class="tenaga"><i style="width:${stamina * 25}%"></i></div>${bising() ? '<div class="dengar">Ia mendengarmu</div>' : ''}${warta ? `<div class="warta">${warta}</div>` : ''}`;
    if (hud !== hudLama) $('hud').innerHTML = hudLama = hud; // tulis DOM hanya kalau berubah
    if (st.menang) document.exitPointerLock?.();
    if (cs.render(main && !penonton)) scare = kagetRaksasa = 0;
    else if (kagetRaksasa > 0 && layarKaget) tampilkanKagetRaksasa(dt);
    else if (scare > 0 && pelaku) { scare -= dt; tampilkanKaget(); } else if (!main) {
        const k = pajangan; k.visible = true; k.rotation.y = Math.sin(waktu * .6) * .5;
        const d = waktu % 9, j = d < 3 ? (aku % 3 === 0 ? .5 : 1) : 0; // contoh: jalan, ambil, pakai
        k.userData.pose?.(waktu * 7, j, d < 3 ? null : d < 6 ? 'ambil' : 'pakai', (d % 3) / 3);
        k.rotation.y = .9 + Math.sin(waktu * .4) * .4;
        kamEtalase.aspect = cam.aspect; kamEtalase.position.set(0, 1, 3.2);
        kamEtalase.setViewOffset(1000 * cam.aspect, 1000, -250 * cam.aspect, 0, 1000 * cam.aspect, 1000);
        renderer.render(etalase, kamEtalase);
    } else if (nyata && levelGaya === 1) { neon.color.multiplyScalar(4); nyata.render(waktu); } // neon terang supaya kena bloom
    else renderer.render(scene, cam);
});

// ! admin (lihat admin.js). Room hanya melapor setelah admin membuktikan kuncinya
const lapor = laporRoom({ aktif: () => peran === 'host', chat: t => sebarChat('', false, t, true), info: () => ({ kode: kodeRoom, level: st.level, suara: [peer?.id, ...tamu.keys()], pemain: [nick || 'Host', ...[...teman.values()].map(t => bersih(t.n) || 'Pemain')] }) });
function masukAdmin(mode) {
    if (modeAdmin === null) { $('batal').onclick(); $('msg').textContent = ''; }
    modeAdmin = mode; [...teman.keys()].forEach(hapus); document.body.classList.add('admin');
    gugur = false; tonton = 0; ikuti = mode === 'tonton'; document.body.classList.remove('spek');
    main = true; $('menu').hidden = true; document.body.classList.add('main');
    hantu.forEach(h => h.visible = false); cobaKu = -1; dibangun = 0; suara();
}
if (location.hash === '#admin') adminPanel = panelAdmin({
    tonton: () => { masukAdmin('tonton'); peran = 'guest'; },
    chat: c => tampilChat(c),
    data: d => {
        if (modeAdmin !== 'tonton') return;
        const sah = stSah(d.st); if (!sah) return;
        const baru = st.benih !== sah.benih; st = sah; d = { h: hantuSah(d.h), pemain: daftarSah(d.pemain) };
        d.h.forEach((h, i) => { hantu[i].position.set(h[0], 0, h[1]); hantu[i].rotation.y = h[2]; hantu[i].visible = h[3]; otak[i].kejar = h[4]; });
        const ada = new Set(d.pemain.map(([id]) => id));
        for (const id of [...teman.keys()]) if (!ada.has(id)) hapus(id);
        for (const [id, p] of d.pemain) teman.set(id, p);
        if (baru) cobaKu = -1;
    },
    selesai: () => { [...teman.keys()].forEach(hapus); ikuti = false; notif('Room sudah ditutup.'); },
    coba: n => { masukAdmin('main'); peran = 'solo'; ulang(n, 'naik'); kunciMouse(); },
    terbang: n => { masukAdmin('terbang'); peran = 'guest'; ulang(n, 'naik'); },
    ikut: () => { ikuti = !ikuti; },
});
