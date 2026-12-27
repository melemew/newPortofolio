// Panel admin: buka game.html#admin. Yang diakui hanya pemilik kunci privat (tidak disimpan di repo).
import { Peer } from 'https://esm.sh/peerjs@1.5.4?bundle-deps';
const PUB = {"kty":"EC","crv":"P-256","x":"7fjaaPMHJZYtcD4Kd9dV3hrIY6aI--CyY2PghbY2usc","y":"9uCX1FwfuL4lTqVgtxCd8xjjQNItIeaj9Ynk3zrcIks"};
export const HUB = 'siaran0302-pengawas';
const ALG = { name: 'ECDSA', namedCurve: 'P-256' }, TTD = { name: 'ECDSA', hash: 'SHA-256' };
const teks = s => new TextEncoder().encode(s);
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let publik; // dibuat saat dipakai: crypto.subtle hanya ada di https atau localhost
const kunciPublik = () => publik ??= crypto.subtle.importKey('jwk', PUB, ALG, false, ['verify']);
const tanda = (k, s) => crypto.subtle.sign(TTD, k, teks(s));
const sah = async (sig, s) => crypto.subtle.verify(TTD, await kunciPublik(), un64(sig), teks(s)).catch(() => false);

// ! sisi host: melapor ke panel admin, hanya setelah admin membuktikan punya kunci
export function laporRoom({ aktif, info, chat }) {
    let peer, c, resmi = false, tonton = false, nonce, sesiTonton = 0;
    const putus = () => { c?.close(); c = null; resmi = tonton = false; };
    setInterval(() => {
        if (!aktif()) { putus(); peer?.destroy(); peer = null; return; }
        if (!peer || peer.destroyed) { peer = new Peer(); peer.on('error', e => { if (e.type === 'peer-unavailable') c = null; else { putus(); peer.destroy(); } }); return; }
        if (!peer.open) return;
        if (c?.open && resmi) return void c.send({ info: info() });
        if (c && Date.now() - c.mulai < 8000) return;
        putus();
        const baru = c = peer.connect(HUB, { reliable: true }); baru.mulai = Date.now();
        baru.on('open', () => { nonce = b64(crypto.getRandomValues(new Uint8Array(24))); baru.send({ nonce }); });
        baru.on('data', async d => {
            if (baru !== c) return;
            if (d.sig && !resmi) { resmi = await sah(d.sig, nonce + '|' + peer.id); if (resmi) baru.send({ info: info() }); }
            else if (resmi && 'tonton' in d) { tonton = !!d.tonton; if (tonton) sesiTonton = Date.now(); }
            else if (resmi && tonton && typeof d.chat === 'string') chat(d.chat); // hanya admin yang sudah terbukti
        });
        baru.on('close', () => { if (baru === c) { c = null; resmi = tonton = false; } });
    }, 2000);
    const menonton = () => resmi && tonton && !!c?.open;
    return { menonton, sesi: () => menonton() ? sesiTonton : 0, kirim: d => c.send(d) };
}

// ! sisi admin
export function panelAdmin({ tonton, data, chat, selesai, coba, terbang, ikut }) {
    let kunci, hub, dipilih = null;
    const panggilan = new Map(); // id pemain -> { call, audio }
    // suara hanya diterima dari pemain di room yang sedang ditonton
    function periksaSuara() {
        const boleh = room.get(dipilih)?.suara || [];
        for (const [id, o] of panggilan) {
            if (o.audio || !boleh.includes(id)) continue;
            o.audio = new Audio(); o.call.on('stream', aliran => { o.audio.srcObject = aliran; o.audio.play().catch(console.error); });
            o.call.answer();
        }
    }
    function tutupSuara() { for (const o of panggilan.values()) { if (o.audio) o.audio.srcObject = null; o.call.close(); } panggilan.clear(); }
    const room = new Map(); // koneksi -> info
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;top:8px;right:8px;z-index:9;width:min(320px,90vw);max-height:80dvh;overflow:auto;background:#000e;border:1px solid #ffc83d;padding:10px;font-size:16px';
    document.body.appendChild(panel);
    const el = (tag, isi, aksi, induk = panel) => { const e = document.createElement(tag); e.textContent = isi; if (aksi) e.onclick = () => { e.blur(); aksi(); }; induk.appendChild(e); return e; };
    const tombol = (isi, aksi) => el('button', isi, aksi, el('div', ''));
    let daftar;
    async function masuk(rahasia) {
        const k = await crypto.subtle.importKey('jwk', JSON.parse(atob(rahasia.trim())), ALG, false, ['sign']);
        if (!await sah(b64(await tanda(k, 'uji')), 'uji')) throw new Error('kunci salah');
        kunci = k; try { localStorage.setItem('siaran-admin', rahasia.trim()); } catch {}
        buka(); gambar();
    }
    function formulir(pesan = '') {
        panel.textContent = ''; el('div', 'Masuk admin');
        const i = el('input', ''); i.type = 'password'; i.placeholder = 'tempel kunci admin'; i.style.width = '100%';
        tombol('Masuk', () => masuk(i.value).catch(() => formulir('Kunci salah.')));
        el('div', pesan);
    }
    function buka() {
        hub = new Peer(HUB);
        hub.on('error', e => { if (daftar) daftar.textContent = e.type === 'unavailable-id' ? 'Panel admin sedang terbuka di tab lain.' : 'Gagal tersambung (' + e.type + ').'; });
        hub.on('connection', c => {
            c.on('data', async d => {
                if (d.chat && c === dipilih) return void chat(d.chat);
                if (d.nonce) return void c.send({ sig: b64(await tanda(kunci, d.nonce + '|' + c.peer)) });
                if (d.info) { room.set(c, d.info); segarkan(); periksaSuara(); }
                else if (d.st && c === dipilih) data(d);
            });
            c.on('close', () => { room.delete(c); segarkan(); if (c === dipilih) { dipilih = null; tutupSuara(); selesai(); gambar(); } });
        });
        hub.on('call', call => {
            panggilan.get(call.peer)?.call.close();
            panggilan.set(call.peer, { call }); periksaSuara();
        });
    }
    function lepas() { if (dipilih?.open) dipilih.send({ tonton: false }); dipilih = null; tutupSuara(); }
    function gambar() {
        panel.textContent = '';
        const isi = document.createElement('div'); let tutup = false;
        el('button', 'Panel admin ▾', () => { tutup = !tutup; isi.hidden = tutup; }); panel.appendChild(isi);
        const t = (s, f) => el('button', s, f, el('div', '', null, isi));
        daftar = el('div', '', null, isi); segarkan();
        for (const n of [1, 2, 3]) {
            const baris = el('div', `Level ${n}: `, null, isi);
            el('button', 'Main', () => { lepas(); coba(n); }, baris); el('button', 'Spectate', () => { lepas(); terbang(n); }, baris);
        }
        t('Ikuti pemain / terbang bebas', ikut);
        t('Keluar admin', () => { try { localStorage.removeItem('siaran-admin'); } catch {} location.href = 'game.html'; });
    }
    function segarkan() {
        if (!daftar) return;
        daftar.textContent = ''; el('div', `Room aktif: ${room.size}`, null, daftar);
        for (const [c, r] of room) {
            const b = el('button', `${r.kode} · level ${r.level} · ${r.pemain.join(', ')}${c === dipilih ? ' (ditonton)' : ''}`, () => { lepas(); dipilih = c; tonton(); c.send({ tonton: true }); segarkan(); }, el('div', '', null, daftar));
            b.title = 'Spectate tanpa terlihat';
        }
    }
    const kirimChat = t => { if (!dipilih?.open) return false; dipilih.send({ chat: t }); return true; };
    let simpanan; try { simpanan = localStorage.getItem('siaran-admin'); } catch {}
    if (simpanan) masuk(simpanan).catch(() => formulir()); else formulir();
    return { kirimChat };
}
