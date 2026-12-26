// Level 2 (poolrooms) dan level 3 (desa siang/malam ala Level 94)
export function buatDunia({ THREE, scene, gambar, sel, S, peta, st, cam, dinding, dasar, atap, lama, redup, notif, kirim }) {
    const grup = new THREE.Group(); scene.add(grup);
    const L = (color, map = null, o = {}) => new THREE.MeshLambertMaterial({ color, map, side: 2, ...o });
    const ada = (geo, mat, x, y, z, induk = grup) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); induk.add(m); return m; };
    const K = (w, h, d) => new THREE.BoxGeometry(w, h, d), Sl = (r, h, n = 12, buka = false) => new THREE.CylinderGeometry(r, r, h, n, 1, buka);
    const ubin = u => gambar(g => { g.fillStyle = '#e4e6d6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#9aa595'; for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 1, 128); g.fillRect(0, i, 128, 1); } }, u);
    const ubinDinding = ubin(2), ubinLantai = ubin(70);
    const rumput = gambar(g => { g.fillStyle = '#4f7a32'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? '#6b9a40' : '#3b5f27'; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 4); } }, 40);
    const papan = gambar(g => { g.fillStyle = '#e8dcb4'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff8e4'; g.fillRect(34, 34, 60, 52); g.fillStyle = '#222'; for (const x of [40, 68]) for (const y of [40, 63]) g.fillRect(x, y, 20, 18); g.fillStyle = '#fff8e4'; for (const x of [49, 77]) g.fillRect(x, 34, 2, 52); });
    const asli = [dinding.map, dasar.material.map, atap.material.map], langit = scene.fog.color.clone(), sinar = redup.color.clone();
    let air, tuas = [], pipa = [], tv, ember, tanaman, daun, malamLalu = false;
    const dekat = (a, r = 2) => a && Math.hypot(a.x - cam.position.x, a.z - cam.position.z) < r;
    const kering = () => st().level !== 2 || st().tuas?.every(Boolean);

    function bangun(level, acakSel, keluar, posTV) {
        grup.clear(); tuas = []; pipa = []; air = ember = tanaman = null; malamLalu = false;
        dinding.map = level === 2 ? ubinDinding : asli[0];
        dasar.material.map = [asli[1], ubinLantai, rumput][level - 1];
        atap.material.map = level === 2 ? ubinLantai : asli[2]; atap.visible = level < 3;
        for (const m of [dinding, dasar.material, atap.material]) m.needsUpdate = true;
        scene.fog.color.copy(langit); scene.fog.density = .148; redup.color.copy(sinar);
        if (level === 2) {
            air = ada(new THREE.PlaneGeometry(35 * S, 35 * S), L(0x2fc4b2, null, { transparent: true, opacity: .68, depthWrite: false }), 0, st().tuas?.every(Boolean) ? .08 : 1.3, 0);
            air.rotation.x = -Math.PI / 2;
            for (let i = 0; i < 3; i++) {
                const p = acakSel(), g = new THREE.Group(); g.position.copy(p); grup.add(g);
                ada(Sl(.12, 1.7), L(0x8a9296), 0, .85, 0, g);
                const roda = ada(new THREE.TorusGeometry(.32, .07, 6, 16), L(0xd02828, null, { emissive: 0x500000 }), 0, 1.75, 0, g); roda.rotation.x = Math.PI / 2;
                tuas.push({ p, roda });
            }
            for (let i = 0; i < 7; i++) {
                const p = acakSel(), m = ada(Sl(1.05, 2.6, 14, true), L(0x6f8f86), p.x, 1, p.z); m.rotation.z = Math.PI / 2; pipa.push(p);
            }
            // pilar dan lengkungan bundar
            const putih = L(0xffffff, ubinDinding), busur = new THREE.TorusGeometry(1.55, .28, 8, 20, Math.PI);
            peta.forEach((b, z) => b.forEach((v, x) => {
                if (v || (x < 3 && z < 3)) return;
                const p = sel(x, z);
                if (x % 2 === 0 && z % 2 === 0) ada(Sl(.32, 3.2), putih, p.x, 1.6, p.z);
                else if ((x * 3 + z) % 5 === 0) ada(busur, putih, p.x, 1.55, p.z).rotation.y = peta[z][x - 1] ? 0 : Math.PI / 2;
            }));
        }
        if (level === 3) {
            const dindingRumah = L(0xffffff, papan), genteng = L(0x7a3228), pagar = L(0xf4f4ee);
            for (let z0 = 4; z0 < 30; z0 += 6) for (let x0 = 4; x0 < 30; x0 += 6) {
                const c = sel(x0 + 1, z0 + 1);
                for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++)
                    if (peta[z0 + dz][x0 + dx] === 1) { const p = sel(x0 + dx, z0 + dz); ada(K(S, 3.2, S), dindingRumah, p.x, 1.6, p.z); }
                ada(K(3 * S, .1, 3 * S), genteng, c.x, 3.25, c.z);
                ada(new THREE.ConeGeometry(2.25 * S, 3, 4), genteng, c.x, 4.8, c.z).rotation.y = Math.PI / 4;
                const l = new THREE.PointLight(0xffd28a, 6, 6); l.position.set(c.x, 2.6, c.z); grup.add(l);
            }
            const tepi = sel(34, 34).x - S / 2;
            for (let a = -tepi; a <= tepi; a += .8) for (const s of [-tepi, tepi]) { ada(K(.3, 1.3, .08), pagar, a, .65, s); ada(K(.08, 1.3, .3), pagar, s, .65, a); }
            for (const [x, z] of [[-62, -40], [58, -55], [50, 62]]) { // menara air di bukit
                ada(new THREE.SphereGeometry(14, 10, 6), L(0x4f7a32), x, -6, z);
                ada(Sl(.5, 9, 6), pagar, x, 12, z); ada(Sl(2.2, 2.6), pagar, x, 17, z);
            }
            tv = posTV;
            const pe = acakSel(); ember = ada(Sl(.28, .45), L(0x2f8fff, null, { emissive: 0x0a2a55 }), pe.x, .25, pe.z);
            tanaman = acakSel(); ada(Sl(.3, .4), L(0x9a5030), tanaman.x, .2, tanaman.z);
            daun = ada(new THREE.ConeGeometry(.45, 1, 7), L(0x8a7a30), tanaman.x, .9, tanaman.z);
        }
    }
    function update(dt, host) {
        const s = st();
        if (s.level === 2 && air) {
            air.position.y = THREE.MathUtils.damp(air.position.y, kering() ? .08 : 1.3, 1, dt) + Math.sin(s.t * 2) * .002;
            tuas.forEach((t, i) => { if (s.tuas[i]) { t.roda.rotation.z += dt; t.roda.material.color.set(0x2fbf4a); t.roda.material.emissive.set(0x104010); } });
            scene.fog.color.set(0x9fb8a8); scene.fog.density = .06; redup.color.set(0xf4ffe8); redup.intensity = 1.3;
        }
        if (s.level === 3) {
            if (host && s.t > s.ganti) { s.malam = !s.malam; s.ganti = s.t + (s.malam ? 20 + Math.random() * 20 : 30 + Math.random() * 35); }
            if (!!s.malam !== malamLalu) { malamLalu = !!s.malam; notif(malamLalu ? 'Malam. Mereka tahu kamu di mana. Masuk ke rumah!' : 'Pagi. Aman untuk bekerja.'); }
            scene.fog.color.set(s.malam ? 0x05070f : 0x8fc3ee); scene.fog.density = s.malam ? .07 : .018;
            redup.color.set(s.malam ? 0x6a7ab0 : 0xffffff); redup.intensity = s.malam ? .25 : 1.6;
            if (ember) ember.visible = !s.air && !s.siram;
            if (daun && s.siram) daun.material.color.set(0x35b040);
        }
    }
    // aman: jongkok di pipa (level 2) atau berada di dalam rumah (level 3)
    const aman = o => st().level === 2 ? !!o.j && pipa.some(p => Math.hypot(p.x - o.x, p.z - o.z) < 1.2)
        : st().level === 3 && peta[Math.round(o.z / S) + 17]?.[Math.round(o.x / S) + 17] === 2;
    function pakai() {
        const s = st(), i = tuas.findIndex((t, i) => !s.tuas[i] && dekat(t.p));
        if (s.level === 2 && i >= 0) return kirim({ tuas: i }), true;
        if (s.level !== 3) return false;
        if (!s.tvOk && dekat(tv, 2.2)) { kirim({ tv: 1 }); notif('Memperbaiki TV...'); return true; }
        if (!s.air && !s.siram && dekat(ember?.position)) { kirim({ air: 1 }); notif('Air diambil. Cari tanamannya.'); return true; }
        if (!s.siram && dekat(tanaman)) { if (s.air) kirim({ siram: 1 }); notif(s.air ? 'Tanaman segar kembali.' : 'Tanaman ini butuh air.'); return true; }
        return false;
    }
    function aksi(a) {
        const s = st();
        if (a.tuas >= 0) s.tuas[a.tuas] = true;
        if (a.tv) s.tvOk = true;
        if (a.air) s.air = true;
        if (a.siram && s.air) { s.siram = true; s.air = false; }
    }
    const beres = () => kering() && (st().level !== 3 || st().siram);
    const tugas = () => {
        const s = st();
        if (s.level === 2 && !kering()) return `Putar tuas air ${s.tuas.filter(Boolean).length}/3. Sembunyi: jongkok di pipa.`;
        if (s.level === 3) return `${s.malam ? 'MALAM, masuk rumah!' : 'Pagi.'} TV ${s.tvOk ? 'beres' : 'rusak'}, tanaman ${s.siram ? 'segar' : s.air ? 'siap disiram' : 'layu'}.`;
        return '';
    };
    return { titik: () => ({ tuas, pipa, tv, tanaman }), bangun, update, aman, pakai, aksi, beres, kering, tugas };
}
