// Gaya "Realistis": hanya tampilan (level 1). Tidak boleh memakai acak() atau mengubah geometri posisi.
// Semua tekstur dibuat sendiri lewat kode di sini, jadi tidak ada aset pihak ketiga.
const A = 'https://esm.sh/three@0.160.0/examples/jsm/postprocessing/';

export async function buatRealistis(THREE, renderer, scene, cam, senter, dinding, lantai, atap) {
    const [{ EffectComposer }, { RenderPass }, { SSAOPass }, { UnrealBloomPass }, { OutputPass }, { ShaderPass }] = await Promise.all(
        ['EffectComposer', 'RenderPass', 'SSAOPass', 'UnrealBloomPass', 'OutputPass', 'ShaderPass'].map(n => import(`${A}${n}.js`)));
    const U = 512;
    const bintik = (g, n, w, r) => { g.fillStyle = w; for (let i = 0; i < n; i++) g.fillRect(Math.random() * U, Math.random() * U, r, r); };
    function bahan(ulang, kasar, kuat, lukis) {
        const c = document.createElement('canvas'); c.width = c.height = U;
        const g = c.getContext('2d', { willReadFrequently: true }); lukis(g);
        const d = g.getImageData(0, 0, U, U).data, terang = (x, y) => d[(((y + U) % U) * U + (x + U) % U) * 4] / 255;
        const n = g.createImageData(U, U), r = g.createImageData(U, U);
        for (let y = 0; y < U; y++) for (let x = 0; x < U; x++) {
            const i = (y * U + x) * 4, dx = (terang(x - 1, y) - terang(x + 1, y)) * kuat, dy = (terang(x, y + 1) - terang(x, y - 1)) * kuat, p = Math.hypot(dx, dy, 1);
            n.data.set([128 + 127 * dx / p, 128 + 127 * dy / p, 128 + 127 / p, 255], i);
            const k = 255 * Math.min(1, kasar + (.5 - terang(x, y)) * .35); r.data.set([k, k, k, 255], i);
        }
        const tekstur = (sumber, warna) => {
            const t = new THREE.CanvasTexture(sumber); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulang, ulang);
            t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (warna) t.colorSpace = THREE.SRGBColorSpace; return t;
        };
        const peta = data => { const k = document.createElement('canvas'); k.width = k.height = U; k.getContext('2d').putImageData(data, 0, 0); return tekstur(k); };
        return new THREE.MeshStandardMaterial({ map: tekstur(c, true), normalMap: peta(n), roughnessMap: peta(r), roughness: 1 });
    }
    dinding.material = bahan(1, .8, 1, g => {
        g.fillStyle = '#a89a62'; g.fillRect(0, 0, U, U);
        g.fillStyle = '#948650'; for (let x = 0; x < U; x += 64) { g.fillRect(x, 0, 12, U); g.fillRect(x + 32, 0, 3, U); }
        bintik(g, 14000, '#0001', 3); bintik(g, 5000, '#fff1', 2);
        for (let i = 0; i < 14; i++) {
            const x = Math.random() * (U - 80) + 40, w = 10 + Math.random() * 30, t = 100 + Math.random() * 300, a = g.createLinearGradient(0, 0, 0, t);
            a.addColorStop(0, '#3a280c66'); a.addColorStop(1, '#3a280c00'); g.fillStyle = a; g.fillRect(x, 0, w, t);
        }
        g.fillStyle = '#4a3820'; g.fillRect(0, 470, U, 42); g.fillStyle = '#6b5432'; g.fillRect(0, 470, U, 6);
    });
    lantai.material = bahan(32, .95, 1.5, g => { g.fillStyle = '#665b36'; g.fillRect(0, 0, U, U); bintik(g, 30000, '#0004', 3); bintik(g, 14000, '#c9b97833', 2); });
    atap.material = bahan(21, .9, 1.5, g => {
        g.fillStyle = '#a39e85'; g.fillRect(0, 0, U, U); bintik(g, 9000, '#0003', 3);
        g.fillStyle = '#35332a'; for (const p of [0, 256]) { g.fillRect(p, 0, 7, U); g.fillRect(0, p, U, 7); }
    });
    for (const m of [dinding, lantai, atap]) m.castShadow = m.receiveShadow = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    senter.shadow.mapSize.set(1024, 1024); senter.shadow.bias = -.001; senter.shadow.normalBias = .03;

    const komposer = new EffectComposer(renderer);
    const ssao = new SSAOPass(scene, cam, 512, 512); ssao.kernelRadius = .35; ssao.minDistance = .0005; ssao.maxDistance = .02;
    const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .45, .4, .9);
    const film = new ShaderPass({ // color grading (bayangan kehijauan, terang hangat), vignette, butiran film
        uniforms: { tDiffuse: { value: null }, waktu: { value: 0 } },
        vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform sampler2D tDiffuse; uniform float waktu; varying vec2 v;
void main(){ vec3 c = texture2D(tDiffuse, v).rgb; float l = dot(c, vec3(.299, .587, .114));
    c = mix(vec3(l), c, .82) * mix(vec3(.9, 1.02, 1.04), vec3(1.07, 1., .9), smoothstep(.1, .7, l));
    c *= 1. - .55 * smoothstep(.35, .85, distance(v, vec2(.5)));
    c += (fract(sin(dot(v * 913. + fract(waktu), vec2(12.9898, 78.233))) * 43758.5453) - .5) * .035;
    gl_FragColor = vec4(c, 1.); }`,
    });
    for (const p of [new RenderPass(scene, cam), ssao, bloom, new OutputPass(), film]) komposer.addPass(p);
    return {
        atur(tingkat) { ssao.enabled = tingkat > 1; bloom.enabled = tingkat > 0; senter.castShadow = tingkat > 0; },
        ukuran(w, h) { komposer.setSize(w, h); },
        render(waktu) { film.uniforms.waktu.value = waktu; komposer.render(); },
    };
}
