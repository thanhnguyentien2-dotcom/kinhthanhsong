import type * as THREE from 'three';
import type { ModelId } from './anchors.ts';

/**
 * Dựng mô hình 3D bằng hình khối cơ bản, theo mô tả trong Kinh Thánh. Không dùng file mô hình hay ảnh
 * ngoài: toàn bộ là mã, nên nhẹ và chạy offline. Three.js được truyền vào (T) để thư viện chỉ tải khi cần.
 * Đơn vị: khuỷu tay (≈ 45 cm), trục y hướng lên, cửa Đền Tạm hướng về +z.
 */
type T = typeof THREE;

export type Built = {
	root: THREE.Group;
	/** Điểm neo để gắn nhãn; vị trí tính theo hệ tọa độ của root. */
	anchors: Record<string, THREE.Object3D>;
	/** Các nhóm có thể ẩn/hiện mượt. */
	groups: Record<string, THREE.Object3D[]>;
	/** Cập nhật hoạt cảnh nhẹ (lửa bập bùng…), gọi mỗi khung hình đang vẽ. */
	tick?: (t: number) => void;
	/** Tách các bộ phận ra (0 = nguyên, 1 = tách hết). */
	explode?: (k: number) => void;
	/** Có lửa đang cháy (cần vẽ liên tục thay vì chỉ khi có thay đổi). */
	animated: boolean;
};

const rad = (d: number) => (d * Math.PI) / 180;

function kit(T: T) {
	const std = (color: number, metalness: number, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
		new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
	const M = {
		gold: std(0xe6c15a, 0.95, 0.24),
		goldDull: std(0xd2ab4a, 0.75, 0.38),
		bronze: std(0xb87333, 0.8, 0.34),
		silver: std(0xcfd2d6, 0.9, 0.28),
		wood: std(0x7a5a30, 0.05, 0.75),
		linen: std(0xf1e9d3, 0, 0.92, { side: T.DoubleSide }),
		blue: std(0x2d4e9c, 0, 0.8),
		purple: std(0x6d3a7e, 0, 0.8),
		scarlet: std(0x9d2e2a, 0, 0.8),
		goat: std(0x3b2f28, 0, 1),
		ram: std(0x8c3a30, 0, 0.95),
		seaCow: std(0x6b6354, 0, 0.95),
		sand: std(0xffffff, 0, 1),
		floor: std(0x8f7e58, 0, 1),
		stone: std(0x9a917e, 0, 0.95),
		plinth: std(0x4a4338, 0.1, 0.8),
		skin: std(0xd9a97c, 0, 0.7),
		hair: std(0x2b2320, 0, 1),
		dark: std(0x1a1612, 0.2, 0.5),
		water: std(0x4f93b3, 0.1, 0.15, { transparent: true, opacity: 0.85 }),
		bread: std(0xdba860, 0, 0.9),
		flame: new T.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.88, toneMapped: false, depthWrite: false }),
		flameCore: new T.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false })
	};
	const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true) => {
		const o = new T.Mesh(g, m);
		o.position.set(x, y, z);
		o.castShadow = shadow;
		o.receiveShadow = true;
		return o;
	};
	const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
	const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 20) => mesh(new T.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
	const sphere = (r: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 18) => mesh(new T.SphereGeometry(r, seg, seg), m, x, y, z);
	const anchor = (x: number, y: number, z: number, parent: THREE.Object3D) => {
		const a = new T.Object3D();
		a.position.set(x, y, z);
		parent.add(a);
		return a;
	};
	/** Vải dệt xanh – tím – đỏ thẫm (và vàng) theo chiều dọc: dùng cho màn, ê-phót, thắt lưng. */
	const woven = (bands: string[], w = 256, h = 128, repeat: [number, number] = [1, 1], horizontal = false) => {
		const c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		const g = c.getContext('2d')!;
		const n = bands.length;
		for (let i = 0; i < (horizontal ? h : w); i += 1) {
			const k = Math.floor(i / ((horizontal ? h : w) / (n * 4)));
			g.fillStyle = bands[k % n];
			if (horizontal) g.fillRect(0, i, w, 1);
			else g.fillRect(i, 0, 1, h);
		}
		// Sợi ngang nhẹ cho giống vải.
		g.globalAlpha = 0.1;
		g.fillStyle = '#000';
		for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
		const tex = new T.CanvasTexture(c);
		tex.colorSpace = T.SRGBColorSpace;
		tex.wrapS = tex.wrapT = T.RepeatWrapping;
		tex.repeat.set(repeat[0], repeat[1]);
		tex.anisotropy = 4;
		return tex;
	};
	/** Ngọn lửa hình giọt nước (tiện), đỉnh nhọn và hơi cong. */
	const drop = (r: number, h: number) =>
		new T.LatheGeometry(
			[[0, 0], [r * 0.7, h * 0.06], [r, h * 0.28], [r * 0.82, h * 0.52], [r * 0.46, h * 0.76], [r * 0.14, h * 0.93], [0, h]].map(([x, y]) => new T.Vector2(x, y)),
			14
		);
	const flameCone = (r: number, h: number) => {
		const g = new T.Group();
		g.add(new T.Mesh(drop(r, h), M.flame), new T.Mesh(drop(r * 0.5, h * 0.62), M.flameCore));
		return g;
	};
	const groundTex = () => {
		const c = document.createElement('canvas');
		c.width = c.height = 512;
		const g = c.getContext('2d')!;
		const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256);
		gr.addColorStop(0, '#a98f62');
		gr.addColorStop(0.55, '#917850');
		gr.addColorStop(1, '#1a1510');
		g.fillStyle = gr;
		g.fillRect(0, 0, 512, 512);
		// Hạt cát li ti.
		for (let i = 0; i < 5000; i++) {
			g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,240,210' : '90,70,40'},${Math.random() * 0.07})`;
			g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
		}
		const tex = new T.CanvasTexture(c);
		tex.colorSpace = T.SRGBColorSpace;
		return tex;
	};
	return { M, mesh, box, cyl, sphere, anchor, woven, flameCone, groundTex };
}
type Kit = ReturnType<typeof kit>;

// ───────────────────────────── Cherubim và hòm giao ước ─────────────────────────────

function cherub(T: T, K: Kit, faceDir: 1 | -1) {
	const { M, mesh } = K;
	const g = new T.Group();
	// Thân, cổ, đầu (mặt hướng về +z cục bộ).
	const body = mesh(new T.SphereGeometry(0.26, 18, 14), M.gold, 0, 0.34, 0);
	body.scale.set(0.9, 1.3, 0.8);
	const neck = mesh(new T.CylinderGeometry(0.075, 0.11, 0.26, 12), M.gold, 0, 0.74, 0.02);
	const head = mesh(new T.SphereGeometry(0.155, 16, 14), M.gold, 0, 0.93, 0.05);
	head.scale.set(1, 1.05, 1.1);
	const crest = mesh(new T.ConeGeometry(0.05, 0.12, 8), M.gold, 0, 1.12, 0.04);
	const beak = mesh(new T.ConeGeometry(0.045, 0.14, 8), M.gold, 0, 0.9, 0.2);
	beak.rotation.x = Math.PI / 2;
	g.add(body, neck, head, crest, beak);
	// Hai cánh dang lên và vươn về phía nắp thi ân: mỗi cánh là một quạt lông (elip dẹt) xòe dần (Xuất 25:20).
	const up = new T.Vector3(0.0, 0.72, 0.55).normalize();
	for (const s of [-1, 1]) {
		const lateral = new T.Vector3(s * 1, 0.25, 0.1).normalize();
		const wing = new T.Group();
		wing.position.set(s * 0.17, 0.5, -0.02);
		for (let i = 0; i < 6; i++) {
			const t = i / 5;
			const dir = up.clone().lerp(lateral, 0.12 + t * 0.62).normalize();
			const len = 1.55 - t * 0.5;
			const feather = mesh(new T.SphereGeometry(1, 14, 8), M.gold, 0, 0, 0);
			feather.scale.set(len / 2, 0.028, 0.15 - t * 0.02);
			const holder = new T.Group();
			holder.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), dir);
			feather.position.x = len / 2;
			holder.add(feather);
			wing.add(holder);
		}
		g.add(wing);
	}
	g.rotation.y = faceDir === 1 ? rad(90) : rad(-90);
	return g;
}

function buildArk(T: T, K: Kit, withCherubim = true): { g: THREE.Group; lid: THREE.Group; tablets: THREE.Group; a: Record<string, THREE.Object3D> } {
	const { M, box, cyl, mesh, anchor } = K;
	const g = new T.Group();
	const L = 2.5, W = 1.5, H = 1.5;
	// Hòm: bốn vách và đáy bằng gỗ si-tim bọc vàng (rỗng để thấy hai bảng bên trong khi mở nắp).
	const wallT = 0.1;
	g.add(box(L, wallT, W, M.gold, 0, wallT / 2, 0));
	g.add(box(L, H, wallT, M.gold, 0, H / 2, W / 2 - wallT / 2), box(L, H, wallT, M.gold, 0, H / 2, -W / 2 + wallT / 2));
	g.add(box(wallT, H, W, M.gold, L / 2 - wallT / 2, H / 2, 0), box(wallT, H, W, M.gold, -L / 2 + wallT / 2, H / 2, 0));
	// Viền vàng quanh miệng hòm.
	const crown = new T.Group();
	crown.add(box(L + 0.12, 0.1, 0.1, M.gold, 0, H, W / 2 + 0.02), box(L + 0.12, 0.1, 0.1, M.gold, 0, H, -W / 2 - 0.02));
	crown.add(box(0.1, 0.1, W + 0.12, M.gold, L / 2 + 0.02, H, 0), box(0.1, 0.1, W + 0.12, M.gold, -L / 2 - 0.02, H, 0));
	g.add(crown);
	// Bốn khoen ở bốn chân và hai đòn khiêng.
	const rings = new T.Group();
	for (const sx of [-1, 1])
		for (const sz of [-1, 1]) {
			const r = mesh(new T.TorusGeometry(0.11, 0.035, 8, 16), M.gold, sx * (L / 2 - 0.15), 0.28, sz * (W / 2 + 0.08));
			r.rotation.y = rad(90);
			rings.add(r);
		}
	g.add(rings);
	const poles = new T.Group();
	for (const sz of [-1, 1]) {
		const p = cyl(0.06, 0.06, L + 1.6, M.wood, 0, 0.28, sz * (W / 2 + 0.08));
		p.rotation.z = rad(90);
		poles.add(p);
		for (const sx of [-1, 1]) poles.add(mesh(new T.SphereGeometry(0.08, 10, 8), M.gold, sx * (L / 2 + 0.8), 0.28, sz * (W / 2 + 0.08)));
	}
	g.add(poles);
	// Hai bảng đá bên trong.
	const tablets = new T.Group();
	for (const sx of [-1, 1]) {
		const t = box(0.55, 0.9, 0.09, M.stone, sx * 0.4, 0.6, 0);
		t.rotation.z = sx * rad(-4);
		tablets.add(t);
	}
	g.add(tablets);
	// Nắp thi ân bằng vàng ròng + hai chê-ru-bim đối mặt nhau.
	const lid = new T.Group();
	lid.add(box(L + 0.1, 0.12, W + 0.1, M.gold, 0, H + 0.1, 0));
	if (withCherubim) {
		const c1 = cherub(T, K, 1);
		c1.position.set(-L / 2 + 0.55, H + 0.16, 0);
		const c2 = cherub(T, K, -1);
		c2.position.set(L / 2 - 0.55, H + 0.16, 0);
		lid.add(c1, c2);
	}
	g.add(lid);
	const a = {
		'mercy-seat': anchor(0, H + 0.2, 0, lid),
		cherub: anchor(-L / 2 + 0.55, H + 1.35, 0, lid),
		pole: anchor(L / 2 + 0.8, 0.28, W / 2 + 0.08, g),
		ring: anchor(L / 2 - 0.15, 0.28, W / 2 + 0.2, g),
		tablets: anchor(0, 0.7, 0, g),
		crown: anchor(L / 2 + 0.05, H, W / 2 + 0.05, g),
		wood: anchor(0, 0.75, W / 2, g)
	};
	return { g, lid, tablets, a };
}

// ───────────────────────────── Bàn thờ của lễ thiêu ─────────────────────────────

function buildAltar(T: T, K: Kit) {
	const { M, box, cyl, mesh, anchor, flameCone } = K;
	const g = new T.Group();
	const S = 5, H = 3;
	const wall = 0.14;
	// Bốn vách bằng gỗ bọc đồng, hở ở trên; lưới đồng nằm lưng chừng (Xuất 27:4–5).
	g.add(box(S, H, wall, M.bronze, 0, H / 2, S / 2 - wall / 2), box(S, H, wall, M.bronze, 0, H / 2, -S / 2 + wall / 2));
	g.add(box(wall, H, S, M.bronze, S / 2 - wall / 2, H / 2, 0), box(wall, H, S, M.bronze, -S / 2 + wall / 2, H / 2, 0));
	g.add(box(S, 0.12, S, M.bronze, 0, 0.06, 0));
	const grate = new T.Group();
	for (let i = -9; i <= 9; i++) {
		grate.add(box(0.05, 0.05, S - 0.2, M.bronze, i * 0.25, 1.5, 0, ));
		grate.add(box(S - 0.2, 0.05, 0.05, M.bronze, 0, 1.52, i * 0.25));
	}
	g.add(grate);
	// Bốn sừng ở bốn góc, làm liền với bàn thờ.
	const horns = new T.Group();
	for (const sx of [-1, 1])
		for (const sz of [-1, 1]) {
			const h = mesh(new T.ConeGeometry(0.17, 0.85, 12), M.bronze, sx * (S / 2 - 0.12), H + 0.4, sz * (S / 2 - 0.12));
			h.rotation.set(sz * rad(-12), 0, sx * rad(12));
			horns.add(h);
		}
	g.add(horns);
	// Củi và lửa.
	const fire = new T.Group();
	for (let i = 0; i < 5; i++) {
		const log = cyl(0.12, 0.12, 2.8, M.wood, (i - 2) * 0.5, 1.78, 0);
		log.rotation.z = rad(90);
		log.rotation.y = rad(i * 18 - 36);
		g.add(log);
	}
	const flames: THREE.Object3D[] = [];
	for (let i = 0; i < 9; i++) {
		const f = flameCone(0.34 + (i % 3) * 0.08, 1.2 + (i % 4) * 0.28);
		f.position.set(((i % 3) - 1) * 0.9, 1.85, (Math.floor(i / 3) - 1) * 0.9);
		fire.add(f);
		flames.push(f);
	}
	g.add(fire);
	// Hai đòn khiêng.
	const rings = new T.Group();
	for (const sz of [-1, 1]) {
		const pole = cyl(0.07, 0.07, S + 1.8, M.wood, 0, 1.4, sz * (S / 2 + 0.1));
		pole.rotation.z = rad(90);
		rings.add(pole);
		for (const sx of [-1, 1]) {
			const r = mesh(new T.TorusGeometry(0.12, 0.04, 8, 14), M.bronze, sx * (S / 2 - 0.5), 1.4, sz * (S / 2 + 0.1));
			r.rotation.y = rad(90);
			rings.add(r);
		}
	}
	g.add(rings);
	const a = {
		horn: anchor(S / 2 - 0.12, H + 0.85, S / 2 - 0.12, g),
		grate: anchor(0, 1.5, S / 2 - 0.3, g),
		fire: anchor(0, 2.9, 0, g),
		pole: anchor(S / 2 + 0.9, 1.4, S / 2 + 0.1, g),
		ring: anchor(S / 2 - 0.5, 1.4, S / 2 + 0.2, g),
		bronze: anchor(-S / 2, H * 0.6, S / 2, g)
	};
	const tick = (t: number) => {
		flames.forEach((f, i) => {
			const k = 1 + 0.18 * Math.sin(t * 9 + i * 1.7) + 0.1 * Math.sin(t * 17 + i * 3.1);
			f.scale.set(1 + 0.05 * Math.sin(t * 11 + i), k, 1 + 0.05 * Math.cos(t * 13 + i));
		});
	};
	return { g, a, tick };
}

// ───────────────────────────── Chân đèn, bàn bánh, bàn thờ hương ─────────────────────────────

function buildMenorah(T: T, K: Kit) {
	const { M, cyl, mesh, sphere, flameCone } = K;
	const g = new T.Group();
	g.add(cyl(0.55, 0.7, 0.18, M.gold, 0, 0.09), cyl(0.12, 0.3, 0.5, M.gold, 0, 0.42));
	const H = 3.1;
	g.add(cyl(0.065, 0.075, H, M.gold, 0, 0.35 + H / 2));
	const flames: THREE.Object3D[] = [];
	const lamp = (x: number, y: number) => {
		const cup = cyl(0.17, 0.09, 0.2, M.gold, x, y, 0);
		g.add(cup);
		const f = flameCone(0.09, 0.38);
		f.position.set(x, y + 0.1, 0);
		g.add(f);
		flames.push(f);
	};
	lamp(0, 0.35 + H + 0.05);
	// Sáu nhánh: ba cặp, các nhánh dài dần nhưng đỉnh ngang nhau (Xuất 25:31–37).
	for (let i = 1; i <= 3; i++) {
		const yStart = 0.35 + 0.55 * i + 0.4;
		const dx = 0.5 * i;
		const yTop = 0.35 + H;
		for (const s of [-1, 1]) {
			const path = new T.CatmullRomCurve3([
				new T.Vector3(0, yStart, 0),
				new T.Vector3(s * dx * 0.55, yStart - 0.12, 0),
				new T.Vector3(s * dx, yStart + 0.35, 0),
				new T.Vector3(s * dx, yTop - 0.05, 0)
			]);
			g.add(mesh(new T.TubeGeometry(path, 24, 0.055, 8), M.gold));
			// Hoa hạnh nhân (chén, nụ, hoa) trên mỗi nhánh.
			g.add(sphere(0.1, M.gold, s * dx, yStart + 0.8, 0, 12));
			lamp(s * dx, yTop);
		}
		g.add(sphere(0.13, M.gold, 0, yStart, 0, 12));
	}
	return { g, tick: (t: number) => flames.forEach((f, i) => f.scale.set(1, 1 + 0.2 * Math.sin(t * 10 + i * 2.1) + 0.08 * Math.sin(t * 19 + i), 1)) };
}

function buildTable(T: T, K: Kit) {
	const { M, box } = K;
	const g = new T.Group();
	const top = box(2, 0.1, 1, M.gold, 0, 1.5, 0);
	g.add(top, box(2.1, 0.08, 0.08, M.gold, 0, 1.58, 0.5), box(2.1, 0.08, 0.08, M.gold, 0, 1.58, -0.5));
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.1, 1.5, 0.1, M.goldDull, sx * 0.9, 0.75, sz * 0.4));
	// Mười hai ổ bánh trần thiết, hai chồng sáu (Lê-vi 24:5–6).
	for (const sz of [-1, 1])
		for (let i = 0; i < 6; i++) g.add(box(0.7, 0.085, 0.38, M.bread, 0, 1.6 + i * 0.09, sz * 0.22));
	return g;
}

function buildIncense(T: T, K: Kit) {
	const { M, box, mesh } = K;
	const g = new T.Group();
	g.add(box(1, 2, 1, M.gold, 0, 1, 0), box(1.1, 0.08, 1.1, M.gold, 0, 2.04, 0));
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new T.ConeGeometry(0.07, 0.35, 8), M.gold, sx * 0.47, 2.25, sz * 0.47));
	return g;
}

function buildLaver(T: T, K: Kit) {
	const { M, mesh, cyl } = K;
	const g = new T.Group();
	g.add(cyl(0.55, 0.9, 0.35, M.bronze, 0, 0.18), cyl(0.28, 0.4, 1.0, M.bronze, 0, 0.85));
	const pts = [new T.Vector2(0.02, 0), new T.Vector2(0.9, 0.12), new T.Vector2(1.5, 0.55), new T.Vector2(1.6, 0.85), new T.Vector2(1.5, 0.82), new T.Vector2(0.9, 0.35), new T.Vector2(0.02, 0.22)];
	const basin = mesh(new T.LatheGeometry(pts, 28), M.bronze, 0, 1.4);
	g.add(basin);
	g.add(cyl(1.42, 1.42, 0.02, M.water, 0, 2.15, 0, 28));
	return g;
}

// ───────────────────────────── Đền Tạm ─────────────────────────────

function buildTabernacle(T: T, K: Kit): Built {
	const { M, box, cyl, mesh, anchor, woven } = K;
	const root = new T.Group();
	const groups: Built['groups'] = { roof: [], 'wall-near': [], 'court-near': [] };
	const tickers: ((t: number) => void)[] = [];

	// Nền cát.
	const groundMat = new T.MeshStandardMaterial({ map: K.groundTex(), roughness: 1 });
	const ground = mesh(new T.CircleGeometry(120, 64), groundMat, 0, -0.02, 0, false);
	ground.rotation.x = -Math.PI / 2;
	root.add(ground);

	// ── Sân: 60 cột bạc cao 5 khuỷu, 100 × 50, màn vải gai mịn (Xuất 27:9–19) ──
	const courtW = 50, courtL = 100;
	const posts = new T.InstancedMesh(new T.CylinderGeometry(0.16, 0.16, 5, 10), M.silver, 60);
	const bases = new T.InstancedMesh(new T.CylinderGeometry(0.34, 0.4, 0.3, 12), M.bronze, 60);
	posts.castShadow = true;
	bases.receiveShadow = true;
	const tmp = new T.Object3D();
	let pi = 0;
	const frontPosts: number[] = [];
	const addPost = (x: number, z: number) => {
		tmp.position.set(x, 2.5, z);
		tmp.updateMatrix();
		posts.setMatrixAt(pi, tmp.matrix);
		tmp.position.set(x, 0.15, z);
		tmp.updateMatrix();
		bases.setMatrixAt(pi, tmp.matrix);
		if (z === courtL / 2) frontPosts.push(pi);
		pi++;
	};
	for (let z = -courtL / 2; z <= courtL / 2; z += 5) {
		addPost(-courtW / 2, z);
		addPost(courtW / 2, z);
	}
	for (let x = -courtW / 2 + 5; x <= courtW / 2 - 5; x += 5) {
		addPost(x, -courtL / 2);
		addPost(x, courtL / 2);
	}
	root.add(posts, bases);

	const curtain = (len: number, m: THREE.Material, x: number, z: number, rotY: number) => {
		const c = mesh(new T.PlaneGeometry(len, 4.7), m, x, 2.55, z, false);
		c.rotation.y = rotY;
		c.castShadow = true;
		return c;
	};
	const hang = new T.Group();
	hang.add(curtain(courtL, M.linen, -courtW / 2, 0, rad(90)), curtain(courtL, M.linen, courtW / 2, 0, rad(90)), curtain(courtW, M.linen, 0, -courtL / 2, 0));
	root.add(hang);
	// Mặt trước: hai nửa vải gai (15 khuỷu) và cổng 20 khuỷu bằng vải xanh – tím – đỏ thẫm.
	const gateTex = woven(['#2d4e9c', '#6d3a7e', '#9d2e2a', '#f1e9d3'], 256, 128, [3, 1]);
	const gateMat = new T.MeshStandardMaterial({ map: gateTex, roughness: 0.85, side: T.DoubleSide });
	const front = new T.Group();
	front.add(curtain(15, M.linen, -17.5, courtL / 2, 0), curtain(15, M.linen, 17.5, courtL / 2, 0), curtain(20, gateMat, 0, courtL / 2, 0));
	root.add(front);
	groups['court-near'].push(front);

	// ── Lều (Xuất 26): 30 × 10 × 10 khuỷu, 20 tấm ván mỗi bên ──
	const tent = new T.Group();
	root.add(tent);
	const tz0 = -40, tz1 = -10;
	// Sàn lều.
	tent.add(box(10.2, 0.06, 30.2, M.floor, 0, 0.02, (tz0 + tz1) / 2));
	const boardMat = M.goldDull;
	const side = (sx: number, group: 'wall-near' | null) => {
		const g = new T.Group();
		for (let i = 0; i < 20; i++) g.add(box(0.28, 10, 1.46, boardMat, 0, 5, tz0 + 0.75 + i * 1.5));
		// Ổ bạc ở chân ván (hai ổ mỗi tấm).
		for (let i = 0; i < 20; i++) g.add(box(0.5, 0.35, 1.5, M.silver, 0, 0.17, tz0 + 0.75 + i * 1.5));
		g.position.x = sx * 5;
		tent.add(g);
		if (group) groups[group].push(g);
	};
	side(-1, null);
	side(1, 'wall-near');
	const rear = new T.Group();
	for (let i = 0; i < 7; i++) rear.add(box(1.44, 10, 0.28, boardMat, -4.3 + i * 1.43, 5, tz0));
	tent.add(rear);
	// Màn che cửa lều (Xuất 26:36–37) trên năm cột si-tim bọc vàng.
	const screenTex = woven(['#2d4e9c', '#6d3a7e', '#9d2e2a', '#f1e9d3'], 256, 128, [2, 1]);
	const screenMat = new T.MeshStandardMaterial({ map: screenTex, roughness: 0.85, side: T.DoubleSide });
	const doorScreen = mesh(new T.PlaneGeometry(10, 9), screenMat, 0, 5, tz1, false);
	tent.add(doorScreen);
	for (let i = 0; i < 5; i++) tent.add(cyl(0.2, 0.2, 10, M.gold, -4 + i * 2, 5, tz1 + 0.15));
	// Bức màn ngăn nơi thánh và nơi chí thánh (Xuất 26:31–33) có hình chê-ru-bim.
	const veilTex = woven(['#2d4e9c', '#6d3a7e', '#9d2e2a', '#f1e9d3'], 256, 128, [1.5, 1]);
	const veil = mesh(new T.PlaneGeometry(10, 9.6), new T.MeshStandardMaterial({ map: veilTex, roughness: 0.85, side: T.DoubleSide }), 0, 5.1, -30, false);
	tent.add(veil);
	for (const x of [-4.6, -1.5, 1.5, 4.6]) tent.add(cyl(0.2, 0.2, 10, M.gold, x, 5, -29.85));

	// ── Bốn lớp phủ (Xuất 26:1–14): vải gai mịn, lông dê, da chiên đực nhuộm đỏ, da hải mã ──
	const layer = (m: THREE.Material, grow: number, y: number, drop: number) => {
		const g = new T.Group();
		g.add(box(10.8 + grow * 2, 0.16, 31 + grow * 2, m, 0, y, (tz0 + tz1) / 2));
		for (const s of [-1, 1]) g.add(box(0.14, drop, 31 + grow * 2, m, s * (5.4 + grow), y - drop / 2, (tz0 + tz1) / 2));
		g.add(box(10.8 + grow * 2, drop, 0.14, m, 0, y - drop / 2, tz0 - 0.2 - grow));
		return g;
	};
	const roof = new T.Group();
	const innerTex = woven(['#2d4e9c', '#6d3a7e', '#9d2e2a'], 256, 128, [5, 1]);
	const innerMat = new T.MeshStandardMaterial({ map: innerTex, roughness: 0.85 });
	roof.add(layer(innerMat, 0.0, 10.1, 3.2), layer(M.goat, 0.3, 10.3, 3.6), layer(M.ram, 0.6, 10.5, 4.0), layer(M.seaCow, 0.9, 10.7, 4.4));
	tent.add(roof);
	groups.roof.push(roof);

	// ── Đồ đạc trong Nơi Thánh và Nơi Chí Thánh ──
	const arkB = buildArk(T, K);
	arkB.g.position.set(0, 0.05, -35);
	arkB.g.scale.setScalar(0.9);
	arkB.g.rotation.y = rad(90);
	tent.add(arkB.g);
	const menorah = buildMenorah(T, K);
	menorah.g.position.set(3.2, 0, -20);
	tent.add(menorah.g);
	tickers.push(menorah.tick);
	const table = buildTable(T, K);
	table.position.set(-3.2, 0, -20);
	table.rotation.y = rad(90);
	tent.add(table);
	const incense = buildIncense(T, K);
	incense.position.set(0, 0, -26.5);
	tent.add(incense);

	// ── Sân: bàn thờ của lễ thiêu và thùng đồng ──
	const altar = buildAltar(T, K);
	altar.g.position.set(0, 0, 30);
	root.add(altar.g);
	tickers.push(altar.tick);
	const laver = buildLaver(T, K);
	laver.position.set(0, 0, 10);
	laver.scale.setScalar(0.9);
	root.add(laver);

	const a = {
		court: anchor(-courtW / 2, 5, -10, root),
		gate: anchor(0, 5.2, courtL / 2, root),
		altar: anchor(0, 3.2, 30, root),
		laver: anchor(0, 2.4, 10, root),
		tent: anchor(5, 10.8, -25, root),
		holy: anchor(0, 1.2, -18, root),
		'most-holy': anchor(0, 1.2, -36, root),
		veil: anchor(0, 9.2, -30, root),
		ark: anchor(0, 1.9, -35, root),
		table: anchor(-3.2, 1.9, -20, root),
		menorah: anchor(3.2, 3.6, -20, root),
		incense: anchor(0, 2.4, -26.5, root),
		'roof-layers': anchor(5.4, 10.2, -18, root),
		boards: anchor(5.2, 6, -14, root)
	};
	return { root, anchors: a, groups, tick: (t) => tickers.forEach((f) => f(t)), animated: true };
}

// ───────────────────────────── Y phục thầy tế lễ thượng phẩm ─────────────────────────────

function buildEphod(T: T, K: Kit): Built {
	const { M, box, cyl, mesh, sphere, anchor, woven } = K;
	const root = new T.Group();
	// Bệ đá tròn.
	root.add(cyl(1.3, 1.45, 0.16, M.plinth, 0, 0.08, 0, 40));
	// Áo choàng xanh dài (Xuất 28:31): hình tiện, gấu loe.
	const prof = [[0.0, 0.18], [0.78, 0.18], [0.7, 0.9], [0.5, 1.6], [0.44, 2.2], [0.38, 2.55], [0.24, 2.72], [0.0, 2.74]].map(([x, y]) => new T.Vector2(x, y));
	const robe = mesh(new T.LatheGeometry(prof, 40), M.blue, 0, 0, 0);
	root.add(robe);
	// Quả lựu (xanh, tím, đỏ thẫm) xen chuông vàng ở viền áo (Xuất 28:33–35).
	const hem = new T.Group();
	const pomMats = [M.blue, M.purple, M.scarlet];
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * Math.PI * 2;
		const r = 0.8;
		const isBell = i % 2 === 1;
		const o = isBell ? sphere(0.075, M.gold, 0, 0, 0, 10) : sphere(0.1, pomMats[(i / 2) % 3 | 0], 0, 0, 0, 12);
		o.position.set(Math.sin(a) * r, 0.26, Math.cos(a) * r);
		hem.add(o);
	}
	root.add(hem);
	// Ê-phót: dệt vàng, xanh, tím, đỏ thẫm và vải gai mịn.
	const eTex = woven(['#d9b24a', '#2d4e9c', '#6d3a7e', '#9d2e2a', '#f1e9d3'], 256, 128, [2, 1]);
	const eMat = new T.MeshStandardMaterial({ map: eTex, roughness: 0.65, metalness: 0.2, side: T.DoubleSide });
	const ephod = mesh(new T.CylinderGeometry(0.55, 0.64, 1.05, 40, 1, true), eMat, 0, 1.95, 0);
	root.add(ephod);
	// Hai dây vai và hai hòn ngọc sắc-đô-ni (Xuất 28:9–12).
	const shoulder = new T.Group();
	for (const s of [-1, 1]) {
		shoulder.add(box(0.3, 0.07, 0.7, M.gold, s * 0.38, 2.56, 0));
		shoulder.add(sphere(0.12, M.dark, s * 0.38, 2.62, 0.02, 14));
		const ring = mesh(new T.TorusGeometry(0.14, 0.025, 8, 18), M.gold, s * 0.38, 2.62, 0.02);
		ring.rotation.x = Math.PI / 2;
		shoulder.add(ring);
	}
	root.add(shoulder);
	// Bảng đeo ngực (Xuất 28:15–21): vuông, 12 viên đá chia 4 hàng.
	const breast = new T.Group();
	breast.add(box(0.72, 0.72, 0.05, M.gold, 0, 0, 0));
	const stones = [
		[0xb2222a, 0xd6d94a, 0x1f9d55],
		[0x2ec4b6, 0x1f3f9f, 0xe8f2ff],
		[0xe8832a, 0xb98a5c, 0x8a4fb0],
		[0x3fb0a8, 0x1c1c1c, 0x7fa83a]
	];
	stones.forEach((row, ri) =>
		row.forEach((c, ci) => {
			const st = new T.Mesh(new T.OctahedronGeometry(0.095, 0), new T.MeshStandardMaterial({ color: c, roughness: 0.15, metalness: 0.15 }));
			st.scale.set(1, 1, 0.45);
			st.position.set((ci - 1) * 0.215, (1.5 - ri) * 0.165, 0.045);
			st.castShadow = true;
			breast.add(st);
			const set = mesh(new T.TorusGeometry(0.1, 0.014, 6, 14), M.gold, (ci - 1) * 0.215, (1.5 - ri) * 0.165, 0.035);
			breast.add(set);
		})
	);
	breast.position.set(0, 2.12, 0.58);
	breast.rotation.x = rad(-4);
	root.add(breast);
	// Dây xích vàng nối bảng ngực với dây vai.
	for (const s of [-1, 1]) {
		const chain = cyl(0.016, 0.016, 0.62, M.gold, s * 0.32, 2.38, 0.45);
		chain.rotation.set(rad(-28), 0, s * rad(12));
		root.add(chain);
	}
	// Dây nịt (Xuất 28:8) cùng chất liệu với ê-phót, buông tua.
	const gTex = woven(['#d9b24a', '#2d4e9c', '#6d3a7e', '#9d2e2a'], 256, 64, [3, 1]);
	const girdle = mesh(new T.CylinderGeometry(0.66, 0.67, 0.17, 40, 1, true), new T.MeshStandardMaterial({ map: gTex, roughness: 0.7, side: T.DoubleSide }), 0, 1.35, 0);
	root.add(girdle);
	root.add(box(0.1, 0.55, 0.04, M.blue, 0.2, 1.05, 0.7), box(0.1, 0.55, 0.04, M.scarlet, 0.33, 1.05, 0.7), box(0.1, 0.5, 0.04, M.purple, 0.07, 1.07, 0.7));
	// Tay áo, tay.
	for (const s of [-1, 1]) {
		const sleeve = cyl(0.17, 0.2, 1.2, M.blue, s * 0.78, 1.95, 0.05);
		sleeve.rotation.z = s * rad(10);
		root.add(sleeve);
		root.add(sphere(0.13, M.skin, s * 0.86, 1.28, 0.1, 14));
	}
	// Đầu, râu, mão và bảng vàng "Biệt riêng ra thánh cho Đức Giê-hô-va" (Xuất 28:36–38).
	root.add(sphere(0.33, M.skin, 0, 3.0, 0, 24));
	const beard = sphere(0.3, M.hair, 0, 2.8, 0.1, 18);
	beard.scale.set(0.82, 1.15, 0.58);
	root.add(beard);
	for (const e of [-1, 1]) root.add(sphere(0.032, M.dark, e * 0.11, 3.06, 0.3, 8));
	root.add(sphere(0.045, M.skin, 0, 2.98, 0.34, 10));
	const turban = mesh(new T.SphereGeometry(0.4, 28, 18), M.linen, 0, 3.28, -0.02);
	turban.scale.set(1, 0.72, 1);
	root.add(turban);
	const band = mesh(new T.TorusGeometry(0.4, 0.06, 10, 36), M.linen, 0, 3.12, 0);
	band.rotation.x = Math.PI / 2;
	root.add(band);
	const plate = box(0.42, 0.13, 0.025, M.gold, 0, 3.18, 0.4);
	root.add(plate);
	root.add(box(0.5, 0.025, 0.02, M.blue, 0, 3.12, 0.395));

	const a = {
		'turban-plate': anchor(0, 3.2, 0.42, root),
		'shoulder-stone': anchor(0.38, 2.7, 0.05, root),
		breastplate: anchor(0.36, 2.2, 0.62, root),
		ephod: anchor(-0.55, 1.75, 0.32, root),
		girdle: anchor(0.6, 1.35, 0.3, root),
		hem: anchor(0.78, 0.26, 0.3, root),
		robe: anchor(-0.6, 0.95, 0.2, root)
	};
	return { root, anchors: a, groups: {}, animated: false };
}

// ───────────────────────────── Mô hình riêng: hòm và bàn thờ ─────────────────────────────

function buildArkModel(T: T, K: Kit): Built {
	const root = new T.Group();
	const ark = buildArk(T, K);
	ark.g.position.y = 0.2;
	root.add(ark.g);
	root.add(K.cyl(2.4, 2.6, 0.2, K.M.plinth, 0, 0.1, 0, 40));
	const baseY = ark.lid.position.y;
	const tabY = ark.tablets.position.y;
	return {
		root,
		anchors: ark.a,
		groups: { lid: [ark.lid] },
		explode: (k) => {
			ark.lid.position.y = baseY + k * 3.2;
			ark.tablets.position.y = tabY + k * 0.15;
		},
		animated: false
	};
}

function buildAltarModel(T: T, K: Kit): Built {
	const root = new T.Group();
	const altar = buildAltar(T, K);
	root.add(altar.g);
	root.add(K.cyl(4.6, 4.9, 0.14, K.M.plinth, 0, -0.07, 0, 40));
	return { root, anchors: altar.a, groups: {}, tick: altar.tick, animated: true };
}

export function buildModel(T: T, id: ModelId): Built {
	const K = kit(T);
	switch (id) {
		case 'tabernacle':
			return buildTabernacle(T, K);
		case 'ephod':
			return buildEphod(T, K);
		case 'ark':
			return buildArkModel(T, K);
		case 'altar':
			return buildAltarModel(T, K);
	}
}
