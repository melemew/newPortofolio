// Semua data dari jaringan dianggap tidak bisa dipercaya: dibentuk ulang di sini
const angka = (v, min, max, d = 0) => Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
const bulat = (v, min, max, d = 0) => Math.trunc(angka(v, min, max, d));
const deret = (v, maks, fn) => Array.isArray(v) ? v.slice(0, maks).map(fn) : [];
export const bersih = s => String(s ?? '').replace(/[<>&"'`★]/g, '').trim().slice(0, 12);

export function stSah(s) {
    if (!s || typeof s !== 'object') return null;
    const level = bulat(s.level, 1, 3, 1), n = level === 1 ? 3 : 5;
    const cp = s.cp && { x: angka(s.cp.x, -2000, 2000), z: angka(s.cp.z, -2000, 2000), y: Number.isFinite(s.cp.y) ? s.cp.y : undefined };
    return {
        level, benih: bulat(s.benih, 1, 2e9, 1), cp: cp || null,
        kode: Array.from({ length: n }, (_, i) => bulat(s.kode?.[i], 1, 9, 1)),
        ambil: Array.from({ length: n }, (_, i) => !!s.ambil?.[i]),
        tuas: [0, 1, 2].map(i => !!s.tuas?.[i]),
        pintu: deret(s.pintu, 100, v => bulat(v, 0, 99)),
        nyawa: bulat(s.nyawa, 0, 2, 2), coba: bulat(s.coba, 0, 1e6), t: angka(s.t, 0, 1e7), ganti: angka(s.ganti, 0, 1e7, 20),
        kunci: !!s.kunci, buka: !!s.buka, menang: !!s.menang, pasang: !!s.pasang, tvOk: !!s.tvOk, air: !!s.air, siram: !!s.siram, malam: !!s.malam,
        sebab: ['lanjut', 'naik', 'mati', 'habis', 'pilih'].includes(s.sebab) ? s.sebab : undefined,
    };
}

export function pemainSah(p) {
    if (!p || typeof p !== 'object') return null;
    return {
        x: angka(p.x, -2000, 2000), z: angka(p.z, -2000, 2000), r: angka(p.r, -1e6, 1e6), h: angka(p.h, -100, 100), s: angka(p.s, 0, 22),
        b: angka(p.b, 0, 2e9), c: bulat(p.c, 0, 1e6), k: bulat(p.k, 0, 5), no: bulat(p.no, 0, 3), n: bersih(p.n),
        l: !!p.l, j: !!p.j, u: !!p.u, v: !!p.v, m: !!p.m,
        a: { n: bulat(p.a?.n, 0, 1e9), j: ['ambil', 'pakai'].includes(p.a?.j) ? p.a.j : '' },
    };
}

export const hantuSah = h => Array.from({ length: 4 }, (_, i) => [angka(h?.[i]?.[0], -2000, 2000), angka(h?.[i]?.[1], -2000, 2000), angka(h?.[i]?.[2], -1e6, 1e6), !!h?.[i]?.[3], !!h?.[i]?.[4]]);
export const daftarSah = d => deret(d, 4, e => [String(e?.[0] ?? '').slice(0, 64), pemainSah(e?.[1])]).filter(e => e[0] && e[1]);
