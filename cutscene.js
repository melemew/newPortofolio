import * as THREE from 'https://esm.sh/three@0.160.0';

export function buatCutscene({ renderer, scene, hantu, daun, keluar, awal, tembok, S, pemain, buatKarakter, status, nada, titik }) {
    const css = document.createElement('style');
    css.textContent = `body.cs :is(#hud,#cross,#use,#stik,#lari,#jongkok,#lompat,#ganti,#atur,#mic,#chat,#back,#penuh){display:none!important}
#csTeks{position:fixed;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;text-align:center;pointer-events:none;white-space:pre-line;font-size:clamp(40px,12vmin,110px);text-shadow:4px 0 #a0001e,-4px 0 #00569a}
#csLewat{position:fixed;right:20px;bottom:20px;z-index:7}`;
    document.head.append(css);
    const teks = Object.assign(document.createElement('div'), { id: 'csTeks' });
    const lewat = Object.assign(document.createElement('button'), { id: 'csLewat', textContent: 'Lewati (Spasi)', hidden: true });
    document.body.append(teks, lewat);

    // ! ruang tamu: sofa, pemain, TV tabung
    const ruang = new THREE.Scene(); ruang.background = new THREE.Color(0x07070c);
    const kotak = (w, h, d, warna, x, y, z, induk = ruang) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: warna }));
        m.position.set(x, y, z); induk.add(m); return m;
    };
    kotak(8, .1, 8, 0x3b2a1e, 0, -.05, 0); kotak(8, 3.5, .1, 0x2d3326, 0, 1.7, -2.6);
    kotak(3.4, .45, .9, 0x6b2f2a, 0, .3, 1.4); kotak(3.4, .9, .25, 0x5a2622, 0, .75, 1.95);
    for (const x of [-1.8, 1.8]) kotak(.25, .75, 1, 0x5a2622, x, .45, 1.45);
    const orang = []; // model 3D pemain, dibuat saat dibutuhkan
    const P = new THREE.Vector3();
    function dudukkan() {
        const daftar = pemain();
        for (let i = 0; i < 4; i++) {
            let o = orang[i];
            if (o && o.userData.k !== daftar[i]) { ruang.remove(o); o = orang[i] = null; }
            if (daftar[i] === undefined) continue;
            if (!o) { o = orang[i] = buatKarakter(daftar[i]); o.userData.k = daftar[i]; o.rotation.y = Math.PI; ruang.add(o); }
            const { pose, pas } = o.userData;
            o.visible = !!pose; // tunggu model selesai dimuat
            if (!pose) continue;
            pose(0, 0, null, 0, false, true);
            const x = (i - (daftar.length - 1) / 2) * .75;
            if (!pas && pose.pinggul) { // pas-kan pinggul di atas dudukan sofa
                o.position.set(0, 0, 0); o.updateWorldMatrix(true, true); pose.pinggul.getWorldPosition(P);
                o.userData.pas = { y: .66 - P.y, z: 1.17 - P.z };
            }
            o.position.set(x, o.userData.pas?.y ?? 0, o.userData.pas?.z ?? 1.17);
        }
    }
    kotak(1.5, .5, .7, 0x3a2a1a, 0, .25, -1.4); kotak(1.3, 1, .6, 0x2a2823, 0, 1, -1.5);
    const kanvas = document.createElement('canvas'); kanvas.width = 160; kanvas.height = 120;
    const g = kanvas.getContext('2d'), tekstur = new THREE.CanvasTexture(kanvas);
    tekstur.magFilter = THREE.NearestFilter; tekstur.colorSpace = THREE.SRGBColorSpace;
    const layar = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .84), new THREE.MeshBasicMaterial({ map: tekstur }));
    layar.position.set(0, 1, -1.19); ruang.add(layar);
    const cahayaTV = new THREE.PointLight(0x9fc4ff, 5, 8); cahayaTV.position.set(0, 1.2, -.7);
    ruang.add(cahayaTV, new THREE.HemisphereLight(0x8890b0, 0x201810, 1.8));

    const kam = new THREE.PerspectiveCamera(60, 1, .05, 60);
    const lampu = new THREE.PointLight(0xfff2cc, 6, 12); kam.add(lampu); scene.add(kam);

    const terang = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.7), new THREE.MeshBasicMaterial({ color: 0xdfffe8, fog: false }));
    terang.position.set(keluar.x, 1.35, keluar.z + 1.48); terang.rotation.y = Math.PI; terang.visible = false; scene.add(terang); // cahaya di balik pintu

    // ! isi layar TV
    const tulis = (t, y, ukuran = 16, warna = '#fff') => { g.fillStyle = warna; g.font = `bold ${ukuran}px monospace`; g.textAlign = 'center'; g.fillText(t, 80, y); };
    const latar = w => { g.fillStyle = w; g.fillRect(0, 0, 160, 120); };
    const statis = () => { latar('#111'); for (let i = 0; i < 700; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * 160, Math.random() * 120, 5, 2); } };
    function kuis(t) {
        latar('#1f4fb0'); tulis('KUIS KELUARGA', 22, 15, '#ffd23f');
        g.fillStyle = '#f0b48a'; g.beginPath(); g.arc(80, 58 + Math.sin(t * 6) * 3, 16, 0, 7); g.fill();
        g.fillStyle = '#c0264a'; g.fillRect(58, 74, 44, 46); tulis('Rp 1.000.000', 112, 13);
    }
    function darurat(t) {
        latar(t * 2 % 1 < .5 ? '#a00010' : '#600008'); tulis('SIARAN DARURAT', 30, 17);
        tulis('PEMERINTAH', 52, 13, '#ffd23f'); tulis('Jangan keluar rumah.', 78, 11); tulis('Jangan bersuara.', 94, 11);
    }
    function rekamanKamu(t) { // tamat: kalian masih ada di dalam labirin
        latar('#8a7a38'); g.fillStyle = '#5c5226';
        for (const s of [0, 1]) { g.beginPath(); g.moveTo(s * 160, 0); g.lineTo(55 + s * 50, 40); g.lineTo(55 + s * 50, 80); g.lineTo(s * 160, 120); g.fill(); }
        const n = pemain().length;
        for (let i = 0; i < n; i++) { const x = 80 + (i - (n - 1) / 2) * 18; g.fillStyle = '#111'; g.fillRect(x - 5, 66, 10, 24); g.fillRect(x - 4, 56, 8, 8); }
        tulis('● REKAMAN 03:00', 14, 11, '#f33'); if (t > 2.5) tulis('MASIH DI DALAM', 112, 13);
    }

    // kamera bergeser halus dari a ke b
    const A = new THREE.Vector3(), B = new THREE.Vector3();
    const halus = x => { x = THREE.MathUtils.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const geser = (a, b, k, lihat) => { kam.position.copy(A.set(...a)).lerp(B.set(...b), halus(k)); kam.lookAt(...lihat); };
    const gambarRuang = isi => { isi(); tekstur.needsUpdate = true; dudukkan(); renderer.render(ruang, kam); };

    function lorong(t) { // kamera mundur, sosok melintas
        const jalur = [[1, 0], [0, 1]].map(([x, z]) => { let n = 0; while (n < 5 && !tembok(awal.x + x * S * (n + 1), awal.z + z * S * (n + 1))) n++; return [x, z, n * S]; });
        const [dx, dz, p] = jalur.sort((a, b) => b[2] - a[2])[0];
        const titik = (d, y = 1.5) => [awal.x + dx * d, y, awal.z + dz * d];
        geser(titik(Math.max(0, p - 2.5)), titik(-.8), t / 4, titik(p + 4, 1.3));
        const h = hantu[0], asli = h.position.clone(), tampak = h.visible, putar = h.rotation.y;
        const k = (t - 2.6) / 1.1;
        if (k > 0 && k < 1) {
            const sisi = (k - .5) * 3.4;
            h.position.set(awal.x + dx * p + dz * sisi, 0, awal.z + dz * p + dx * sisi); h.visible = true; h.rotation.y = Math.atan2(dz, dx);
        }
        renderer.render(scene, kam);
        h.position.copy(asli); h.visible = tampak; h.rotation.y = putar;
    }

    const ket = t => { teks.style.cssText = 'font-size:clamp(22px,6vmin,48px);align-items:flex-end;padding:0 16px 14vh'; teks.textContent = t; };
    const foto = () => renderer.render(scene, kam);
    // putari sebuah benda, radius kecil supaya kamera tidak menembus dinding
    const putari = (p, k, y, r = 1.2) => { const a = -1 + halus(k) * 2; kam.position.set(p.x + Math.sin(a) * r, y, p.z + Math.cos(a) * r); kam.lookAt(p.x, .8, p.z); foto(); };
    const jalanDepan = () => { const [x, z] = tembok(awal.x + S, awal.z) ? [0, 1] : [1, 0]; return d => [awal.x + x * d, awal.z + z * d]; };

    const ADEGAN = {
        kolam: [13, t => {
            const d = jalanDepan(), [x0, z0] = d(0), [x1, z1] = d(S * .9), { tuas, pipa } = titik();
            if (t < 4) { // jatuh ke air lalu meluncur di permukaan
                const y = t < 1 ? 3 - halus(t) * 1.45 : 1.55 + Math.sin(t * 3) * .05;
                geser([x0, y, z0], [x1, y, z1], (t - 1) / 3, [d(S * 3)[0], 1.3, d(S * 3)[1]]); foto(); ket(t > 1.2 ? 'LEVEL 2\nKOLAM TANPA UJUNG' : '');
            } else if (t < 7) { putari(tuas[0].p, (t - 4) / 3, 2.2); ket('Putar 3 tuas untuk menyurutkan air.'); }
            else if (t < 10) { putari(pipa[0], (t - 7) / 3, 2); ket('Jongkok di pipa untuk sembunyi.'); }
            else { const x = keluar.x, z = keluar.z; geser([x, 2.4, z - 1.4], [x, 1.7, z - .7], (t - 10) / 3, [x, .9, z + 1.35]); foto(); ket('Jalan keluarnya terendam.'); }
        }],
        surut: [5, t => {
            const x = keluar.x, z = keluar.z;
            geser([x, 2.6, z - 1.4], [x, 1.5, z - 1], t / 5, [x, .5, z + 1.35]); foto(); ket('Airnya surut...');
        }],
        desa: [14, t => {
            const { tv, tanaman } = titik();
            if (t < 5) { geser([-20, 24, 40], [8, 11, 22], t / 5, [0, 1, 0]); foto(); ket('LEVEL 3\nDESA YANG TIDAK PERNAH SELESAI'); }
            else if (t < 8) { putari(tv, (t - 5) / 3, 1.8, 1.4); ket('TV-nya rusak. Perbaiki dulu.'); }
            else if (t < 11) { putari(tanaman, (t - 8) / 3, 1.6); ket('Hanya ada satu tumbuhan. Siram.'); }
            else { const x = keluar.x, z = keluar.z; geser([x, 1.6, z - 14], [x, 1.6, z - 7], (t - 11) / 3, [x, 1.5, z]); foto(); ket('Kalau langit gelap, masuk ke rumah.'); }
        }],
        malam: [4.5, t => {
            const x = keluar.x, z = keluar.z, h = hantu[0], asli = h.position.clone(), tampak = h.visible, putar = h.rotation.y;
            h.position.set(x, 0, z - 2 - halus((t - 1) / 3.5) * 8); h.visible = t > 1; h.rotation.y = Math.PI;
            geser([x, 1.6, z - 13], [x, 1.5, z - 12.4], t / 4.5, [x, 1.4, z]); foto(); ket(t < 1.8 ? 'Matahari padam.' : 'MEREKA TAHU KAMU DI MANA');
            h.position.copy(asli); h.visible = tampak; h.rotation.y = putar;
        }],
        pembuka: [19, t => {
            if (t < 4) { geser([1.8, 1.5, -.7], [-.6, 1.4, -.8], t / 4, [0, .9, 1.5]); gambarRuang(() => kuis(t)); }
            else if (t < 7) { geser([0, 2.5, 3.7], [.3, 2.2, 3.1], (t - 4) / 3, [0, 1, -1.2]); gambarRuang(() => kuis(t)); }
            else if (t < 10) { geser([.3, 2.2, 3.1], [0, 1.5, 1], (t - 7) / 3, [0, 1, -1.2]); gambarRuang(() => darurat(t)); }
            else if (t < 11.5) { geser([0, 1.4, 1.2], [0, 1, -.55], (t - 10) / 1.5, [0, 1, -1.2]); gambarRuang(statis); renderer.domElement.style.filter = `blur(${(t - 10) * 4}px)`; }
            else if (t < 14) { gambarRuang(statis); renderer.domElement.style.filter = 'blur(6px) brightness(.25)'; teks.textContent = 'SIARAN\n03:00'; }
            else { teks.textContent = ''; lorong(t - 14); }
        }],
        pintu: [6, t => {
            const x = keluar.x, z = keluar.z;
            daun.position.y = halus((t - .8) / 2.8) * 2.7;
            geser([x, 1.6, z - 1.4], [x, 1.3, z - .6], t / 4, [x, 1.3, z + 1.35]);
            terang.visible = true; renderer.render(scene, kam); terang.visible = false;
            if (t > 4) { renderer.domElement.style.filter = `brightness(${Math.random() < .5 ? 0 : 1 - (t - 4) / 2})`; teks.textContent = t > 4.8 ? 'LARI!' : ''; }
        }],
        tamat: [11, t => {
            geser([0, 1.6, 2.6], [0, 1.05, -.1], (t - 1.5) / 5, [0, 1, -1.2]);
            gambarRuang(() => t < 1.5 ? statis() : rekamanKamu(t - 1.5));
            orang.forEach(o => o && (o.visible = false)); renderer.render(ruang, kam); // sofa sudah kosong
            teks.textContent = t > 8.5 ? 'SIARAN\nBERAKHIR' : '';
        }],
    };

    let lihat = 0, sudahSurut = false, sudahMalam = 0, aktif = null, mulaiPada = 0, detik = -1, buka = false, menang = false;
    const putar = nama => { teks.textContent = ''; teks.style.cssText = ''; aktif = nama; mulaiPada = performance.now(); detik = -1; lewat.hidden = false; document.body.classList.add('cs'); };
    const selesai = () => { aktif = null; lewat.hidden = true; teks.textContent = ''; teks.style.cssText = ''; renderer.domElement.style.filter = ''; document.body.classList.remove('cs'); };
    lewat.onclick = selesai;
    addEventListener('keydown', e => {
        if (!aktif) return;
        e.stopImmediatePropagation();
        if (['Space', 'Enter', 'Escape'].includes(e.code) && !e.repeat) { e.preventDefault(); selesai(); }
    }, true);

    return {
        putar,
        get aktif() { return !!aktif; },
        render(main) { // true kalau cutscene yang menggambar frame ini
            const st = status();
            if (!main) { if (aktif) selesai(); buka = menang = false; lihat = 0; return false; }
            const surut = !!st.tuas?.every(Boolean);
            if (lihat !== st.benih) { // level baru
                lihat = st.benih; sudahSurut = surut; sudahMalam = st.malam ? st.benih : 0;
                const baru = !st.pasang && !st.tvOk && !st.air && !st.ambil.some(Boolean) && !st.tuas?.some(Boolean);
                if (baru && st.level > 1) putar(st.level === 2 ? 'kolam' : 'desa');
            }
            if (st.level === 2 && surut && !sudahSurut) { sudahSurut = true; putar('surut'); }
            if (st.level === 3 && st.malam && sudahMalam !== st.benih) { sudahMalam = st.benih; putar('malam'); }
            if (st.menang && !menang) putar('tamat'); else if (st.buka && !buka) putar('pintu');
            buka = st.buka; menang = st.menang;
            if (!aktif) return false;
            const t = (performance.now() - mulaiPada) / 1000, [lama, adegan] = ADEGAN[aktif];
            if (t >= lama) { selesai(); return false; }
            if (Math.floor(t) !== detik) { // bunyi per detik
                detik = Math.floor(t);
                if (aktif === 'pembuka' && detik >= 7 && detik < 10) nada(950, .8, .12, 'square');
                if (aktif === 'pembuka' && detik === 16) nada(60, 1, .5);
                if (aktif === 'kolam' && detik === 1) nada(90, .7, .5, 'triangle');
                if (aktif === 'surut') nada(120 - detik * 15, 1, .25, 'sawtooth');
                if (aktif === 'malam') nada(55 + detik * 8, 1, .4, 'sawtooth');
                if (aktif === 'pintu' && detik >= 1 && detik < 4) nada(70, .9, .3, 'sawtooth');
            }
            kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix();
            lampu.visible = true; adegan(t);
            return true;
        },
    };
}
