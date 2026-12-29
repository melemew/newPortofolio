import { buatKolam } from './kolam.js?v=19';
// Level 2 (poolrooms) dan level 3 (desa siang/malam ala Level 94)
export function buatDunia({ renderer, THREE, scene, gambar, sel, S, peta, st, cam, dinding, dasar, atap, lama, redup, notif, kirim, desa, petunjuk }) {
    const grup = new THREE.Group(); scene.add(grup);
    const HP = matchMedia('(pointer: coarse)').matches;
    const L = (color, map = null, o = {}) => new THREE.MeshLambertMaterial({ color, map, side: 2, ...o });
    const ada = (geo, mat, x, y, z, induk = grup) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); induk.add(m); return m; };
    const K = (w, h, d) => new THREE.BoxGeometry(w, h, d), Sl = (r, h, n = 12, buka = false) => new THREE.CylinderGeometry(r, r, h, n, 1, buka);
    const ubin = u => gambar(g => { g.fillStyle = '#e4e6d6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#9aa595'; for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 1, 128); g.fillRect(0, i, 128, 1); } }, u);
    const ubinDinding = ubin(2), ubinLantai = ubin(70);
    const asli = [dinding.map, dasar.material.map, atap.material.map], langit = scene.fog.color.clone(), sinar = redup.color.clone();
    let kolam, peta2, rumahKolam, tuas = [], tv, ember, tanaman, daun, malamLalu = false;
    const dekat = (a, r = 2) => a && Math.hypot(a.x - cam.position.x, a.z - cam.position.z) < r;
    const kabutAsli = scene.fog, latarAsli = scene.background, hemi = [redup.color.clone(), redup.groundColor.clone()], kabutKolam = new THREE.Fog(0xcfe3e0, 12, 60);
    const kering = () => st().level !== 2 || st().tuas?.every(Boolean);

    function bangun(level, acakSel, keluar, posTV) {
        kolam?.tutup(); kolam = null;
        grup.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } });
        grup.clear(); tuas = []; ember = tanaman = null; malamLalu = false;
        dinding.map = asli[0];
        scene.fog = kabutAsli; scene.background = latarAsli; redup.groundColor.copy(hemi[1]); renderer.toneMapping = THREE.NoToneMapping; cam.far = 60; cam.updateProjectionMatrix();
        dasar.material.map = asli[1]; dasar.visible = level === 1;
        atap.visible = level === 1;
        for (const m of [dinding, dasar.material, atap.material]) m.needsUpdate = true;
        scene.fog.color.copy(langit); scene.fog.density = .148; redup.color.copy(sinar);
        if (level === 2) {
            const wadah = new THREE.Group(); grup.add(wadah);
            kolam = buatKolam(THREE, wadah, HP); peta2 = kolam.bangun(st().benih);
            scene.fog = kabutKolam; scene.background = kabutKolam.color; cam.far = 100; cam.updateProjectionMatrix();
            renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
            for (let i = 0; i < 3; i++) {
                const p = new THREE.Vector3(), g = new THREE.Group(); g.position.copy(p); grup.add(g);
                ada(Sl(.12, 1.7), L(0x8a9296), 0, .85, 0, g);
                const roda = ada(new THREE.TorusGeometry(.32, .07, 6, 16), L(0xd02828, null, { emissive: 0x500000 }), 0, 1.75, 0, g); roda.rotation.x = Math.PI / 2;
                tuas.push({ p, roda, g });
            }
        }
        if (level === 3) {
            tv = posTV;
            const pe = acakSel(); ember = ada(Sl(.28, .45), L(0x2f8fff, null, { emissive: 0x0a2a55 }), pe.x, pe.y + .25, pe.z);
            tanaman = acakSel(); ada(Sl(.3, .4), L(0x9a5030), tanaman.x, tanaman.y + .2, tanaman.z);
            daun = ada(new THREE.ConeGeometry(.45, 1, 7), L(0x8a7a30), tanaman.x, tanaman.y + .9, tanaman.z);
        }
    }
    function update(dt, host) {
        const s = st();
        if (s.level === 2 && kolam) {
            tuas.forEach((t, i) => { if (s.tuas?.[i]) { t.roda.rotation.z += dt; t.roda.material.color.set(0x2fbf4a); t.roda.material.emissive.set(0x104010); } });
            const k = kolam.update(cam, performance.now(), dt); kolam.suara(true);
            kabutKolam.color.setHex(k.warna); kabutKolam.near = k.dekat; kabutKolam.far = k.jauh;
            // kamera tidak perlu menggambar melewati batas kabut
            const far = HP ? k.jauh + 4 : 100; if (cam.far !== far) { cam.far = far; cam.updateProjectionMatrix(); }
            redup.color.set(0xf4fffb); redup.groundColor.set(0x3f7f86); redup.intensity = .6;
        } else redup.color.copy(hemi[0]);
        if (s.level === 3) {
            if (host && s.t > s.ganti) { s.malam = !s.malam; s.ganti = s.t + (s.malam ? 20 + Math.random() * 20 : 30 + Math.random() * 35); }
            if (!!s.malam !== malamLalu) { malamLalu = !!s.malam; notif(malamLalu ? 'Malam. Mereka tahu kamu di mana. Masuk ke rumah!' : 'Pagi. Aman untuk bekerja.'); }
            if (ember) ember.visible = !s.air && !s.siram;
            if (daun && s.siram) daun.material.color.set(0x35b040);
        }
    }
    // aman: berada di dalam rumah (level 3)
    const aman = o => st().level === 3 && desa().diDalam(o.x, o.z, o.y);
    function pakai() {
        const s = st(), i = tuas.findIndex((t, i) => !s.tuas[i] && dekat(t.p));
        if (s.level === 2 && i >= 0) return kirim({ tuas: i }), true;
        if (s.level !== 3) return false;
        const pintu = desa().pintuDekat(cam.position);
        if (!s.tvOk && dekat(tv, 2.2)) { kirim({ tv: 1 }); notif('Memperbaiki TV...'); return true; }
        if (!s.air && !s.siram && dekat(ember?.position)) { kirim({ air: 1 }); notif('Air diambil. Cari tanamannya.'); return true; }
        if (!s.siram && dekat(tanaman)) { if (s.air) kirim({ siram: 1 }); notif(s.air ? 'Tanaman segar kembali.' : 'Tanaman ini butuh air.'); return true; }
        if (pintu >= 0) { kirim({ pintu }); return true; }
        return false;
    }
    function aksi(a) {
        const s = st();
        if (a.tuas >= 0) s.tuas[a.tuas] = true;
        if (a.tv) s.tvOk = true;
        if (a.pintu >= 0) { s.pintu = [...(s.pintu || [])]; const i = s.pintu.indexOf(a.pintu); if (i < 0) s.pintu.push(a.pintu); else s.pintu.splice(i, 1); }
        if (a.air) s.air = true;
        if (a.siram && s.air) { s.siram = true; s.air = false; }
    }
    // posisi benda yang dikenai aksi, untuk memeriksa jarak tamu
    const sasaran = (jenis, i) => jenis === 'tuas' ? tuas[i]?.p : jenis === 'tv' ? tv : jenis === 'air' ? ember?.position
        : jenis === 'siram' ? tanaman : desa()?.pintu()[i];
    const beres = () => kering() && (st().level !== 3 || st().siram);
    const tugas = () => {
        const s = st();
        if (s.level === 2 && !kering()) return `Putar tuas air ${s.tuas.filter(Boolean).length}/3.`;
        if (s.level === 3) return `${s.malam ? 'MALAM, masuk rumah!' : 'Pagi.'} TV ${s.tvOk ? 'beres' : 'rusak'}, tanaman ${s.siram ? 'segar' : s.air ? 'siap disiram' : 'layu'}. ${petunjuk()}`;
        return '';
    };
    return { sasaran, titik: () => ({ tuas, tv, tanaman }), kolam: () => kolam, data: () => peta2, bangun, update, aman, pakai, aksi, beres, kering, tugas };
}
