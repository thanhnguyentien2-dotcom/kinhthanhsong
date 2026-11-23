import type * as THREE from 'three';
import type { SVGLoader as Loader } from 'three/addons/loaders/SVGLoader.js';
import type { Scene, SceneItem } from '#lib/content/schema.ts';
import { Pen, PRIMS } from '#lib/scene/prims.ts';
import { hash, place, restOf } from '#lib/scene/motion.ts';

type Three = typeof THREE;
type Params = SceneItem['p'];
const n = (p: Params, key: string, fallback: number) => typeof p[key] === 'number' ? p[key] as number : fallback;
const color = (p: Params, key: string, fallback: string) => typeof p[key] === 'string' ? p[key] as string : fallback;

/** Procedural toy dioramas. Keep the existing scene coordinates and biblical content. */
export function buildToyScene(T: Three, SVGLoader: typeof Loader, scene: Scene, id: string) {
	const root = new T.Group();
	const materials = new Map<string, THREE.MeshPhysicalMaterial>();
	const geometry = new Set<THREE.BufferGeometry>();
	const sphereGeo = new T.SphereGeometry(1, 20, 14);
	geometry.add(sphereGeo);
	const animations: ((time: number) => void)[] = [];
	const material = (c: string, glow = false) => {
		const key = c + glow;
		if (!materials.has(key)) materials.set(key, new T.MeshPhysicalMaterial({
			color: c, roughness: glow ? .5 : .28, metalness: .02, clearcoat: glow ? 0 : .85,
			clearcoatRoughness: .18, ...(glow ? { emissive: c, emissiveIntensity: .8 } : {})
		}));
		return materials.get(key)!;
	};
	const mesh = (g: THREE.BufferGeometry, c: string, x = 0, y = 0, z = 0, glow = false) => {
		geometry.add(g);
		const m = new T.Mesh(g, material(c, glow));
		m.position.set(x, y, z); m.castShadow = !glow; m.receiveShadow = true;
		return m;
	};
	const ball = (c: string, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, glow = false) => {
		const m = mesh(sphereGeo, c, x, y, z, glow); m.scale.set(sx, sy, sz); return m;
	};
	const cylinder = (c: string, x: number, y: number, z: number, top: number, bottom: number, h: number) => mesh(new T.CylinderGeometry(top, bottom, h, 20), c, x, y, z);
	const box = (c: string, x: number, y: number, z: number, w: number, h: number, d: number) => {
		// Beveled extrusions give blocks soft, rounded edges.
		const shape = new T.Shape();
		const r = Math.min(w, h) * .12;
		shape.moveTo(-w / 2 + r, -h / 2);
		shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
		shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
		shape.lineTo(-w / 2 + r, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
		shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
		const g = new T.ExtrudeGeometry(shape, { depth: Math.max(.02, d - .08), bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, steps: 1 });
		g.translate(0, 0, -d / 2);
		return mesh(g, c, x, y, z);
	};
	const rod = (parent: THREE.Group, c: string, a: number[], b: number[], radius: number) => {
		const start = new T.Vector3(...a as [number, number, number]);
		const end = new T.Vector3(...b as [number, number, number]);
		const dir = end.clone().sub(start);
		const o = cylinder(c, 0, 0, 0, radius, radius, dir.length());
		o.position.copy(start.add(end).multiplyScalar(.5));
		o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()); parent.add(o);
	};
	const torus = (c: string, x: number, y: number, z: number, r: number, tube: number) => mesh(new T.TorusGeometry(r, tube, 10, 32), c, x, y, z);
	const bob = (g: THREE.Object3D, phase: number, amount = .035) => {
		const y = g.position.y;
		animations.push((time) => { g.position.y = y + Math.sin(time * 1.8 + phase) * amount; });
	};
	function person(p: Params, seed: number, simple = false) {
		const g = new T.Group(); const pen = new Pen(seed);
		const robe = color(p, 'robe', '#2f6bff'); const skin = ['#f3bd91', '#dfaa78', '#c58a58'][Math.floor(pen.rnd() * 3)];
		const pose = String(p.pose ?? 'stand'); const kneel = pose === 'kneel';
		const body = new T.Group(); g.add(body);
		body.add(cylinder(robe, 0, kneel ? .55 : 1.05, 0, .3, .53, kneel ? .9 : 1.55));
		const hy = kneel ? 1.55 : 2.3;
		body.add(ball(skin, 0, hy, 0, .52, .56, .46));
		if (simple) { body.add(ball('#fff2df', 0, hy + .18, -.12, .55, .46, .42)); return g; }
		body.add(ball('#704525', 0, hy + .26, -.15, .54, .39, .42));
		body.add(ball('#fff4dc', 0, hy + .44, -.08, .59, .16, .5));
		const scarf = box('#fff4dc', -.4, hy -.06, -.2, .22, .75, .25); scarf.rotation.z = -.1; body.add(scarf);
		for (const x of [-.2, .2]) {
			body.add(ball('#ffffff', x, hy + .04, .405, .14, .19, .06));
			body.add(ball('#282047', x + .025, hy + .035, .463, .075, .105, .035));
			body.add(ball('#ffffff', x + .005, hy + .08, .491, .025));
			body.add(ball('#ef967e', x * 1.65, hy -.15, .36, .11, .065, .04));
		}
		body.add(ball(skin, 0, hy -.07, .48, .09, .1, .09));
		const smile = torus('#984f3c', 0, hy -.2, .43, .13, .018); smile.scale.y = .65; body.add(smile);
		if (p.beard) body.add(ball('#794829', 0, hy -.35, .3, .32, .3, .21));
		body.add(torus('#ffd045', 0, .7, 0, .44, .055)); body.children.at(-1)!.rotation.x = Math.PI / 2;
		for (const x of [-.26, .26]) body.add(ball('#794829', x, .1, .15, .2, .12, .31));
		for (const side of [-1, 1]) {
			const arm = new T.Group(); arm.position.set(side * .37, kneel ? .88 : 1.63, 0);
			let angle = side * .18;
			if (['raise', 'carry', 'spread', 'dance'].includes(pose)) angle = side * (pose === 'spread' ? 1.6 : 2.25);
			if (['staff', 'teach', 'strike', 'throw'].includes(pose) && side === 1) angle = -1.2;
			arm.rotation.z = angle;
			arm.add(cylinder(robe, 0, -.25, 0, .17, .14, .5), ball(skin, 0, -.57, 0, .17)); body.add(arm);
		}
		if (p.staff || ['staff', 'strike'].includes(pose)) rod(body, '#9e612b', [.65, .1, .25], [.65, 2.8, .25], .055);
		if (pose === 'tablets') for (const side of [-1, 1]) body.add(box('#ccd4ed', side * .25, 1.35, .55, .46, .7, .15));
		if (p.halo) { const halo = torus('#ffda52', 0, hy + .9, 0, .65, .05); halo.rotation.x = Math.PI / 2; body.add(halo); }
		if (p.crown) { body.add(cylinder('#ffd045', 0, hy + .52, 0, .48, .48, .18)); for (let i = 0; i < 5; i++) body.add(ball('#ffda52', Math.cos(i * Math.PI * .4) * .46, hy + .69, Math.sin(i * Math.PI * .4) * .46, .09)); }
		bob(body, pen.rnd() * 6);
		return g;
	}
	function draw(it: SceneItem, seed: number): THREE.Group {
		const g = new T.Group(); const p = it.p; const pen = new Pen(seed);
		const w = n(p, 'w', 100) / 20; const h = n(p, 'h', 70) / 20;
		switch (it.k) {
			case 'person': return person(p, seed);
			case 'crowd': {
				const count = Math.min(36, n(p, 'n', 15));
				for (let i = 0; i < count; i++) {
					const o = person({ robe: ['#ff7659','#4c8cff','#ffca44','#7dc961','#b28bf0'][i % 5] }, seed + i, true);
					o.scale.setScalar(.35 + pen.rnd() * .13); o.position.set(pen.j(w * .45), 0, pen.j(.7)); g.add(o);
				} break;
			}
			case 'ground': return g;
			case 'mountain': {
				const m = mesh(new T.ConeGeometry(w / 2, h, 5), color(p,'color','#b895e0'), 0,h/2,0); m.scale.z=.55; g.add(m);
				g.add(mesh(new T.ConeGeometry(w * .17, h * .3,5),'#fff5e7',0,h*.84,0)); break;
			}
			case 'pyramid': { const o = mesh(new T.ConeGeometry(w*.55,h,4),'#ffc951',0,h/2,0); o.rotation.y=Math.PI/4; g.add(o); break; }
			case 'sun': case 'moon': { const r=n(p,'r',25)/20; g.add(ball(it.k==='sun'?'#ffda51':'#ffe5ac',0,0,0,r,r,r,true)); if(it.k==='moon') for(let i=0;i<4;i++) g.add(ball('#edc98c',pen.j(r*.7),pen.j(r*.7),r*.86,r*.13)); break; }
			case 'stars': { for(let i=0;i<Math.min(45,n(p,'n',22));i++){const o=ball('#ffecc0',pen.j(w/2),pen.j(h/2),0,.025+pen.rnd()*.035,undefined,undefined,true); g.add(o); animations.push(time=>{o.scale.setScalar(.03+Math.sin(time+i)*.01)});} break; }
			case 'star': { const shape=new T.Shape(); const r=n(p,'r',13)/20; for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2; const k=i%2?.45:1; const x=Math.cos(a)*r*k,y=Math.sin(a)*r*k; if(i)shape.lineTo(x,y);else shape.moveTo(x,y);} shape.closePath();g.add(mesh(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3}),'#ffd045',0,0,0,true));break; }
			case 'cloud': { const cw=n(p,'w',65)/20; for(const [x,y,r] of [[-.3,0,.26],[0,.12,.4],[.35,0,.3]]) g.add(ball('#fff9f0',x*cw,y*cw,0,r*cw,r*cw*.65,r*cw*.5));bob(g,seed,.1);break; }
			case 'rock': { g.add(ball('#b0a1bb',0,h*.35,0,w*.5,h*.5,w*.34));if(p.water)g.add(box('#49c8ff',w*.55,.06,.3,w*.7,.15,.5));break; }
			case 'bush': { for(let i=0;i<7;i++)g.add(ball('#51b74e',pen.j(.6),.3+pen.rnd()*.7,pen.j(.4),.4));break; }
			case 'palm': { const ph=n(p,'h',85)/20;g.add(cylinder('#c39150',0,ph/2,0,.12,.2,ph));for(let i=0;i<7;i++){const a=i*Math.PI*2/7; const leaf=ball('#63c751',Math.cos(a)*.75,ph-.15,Math.sin(a)*.75,1.1,.12,.3);leaf.rotation.y=-a;leaf.rotation.z=Math.cos(a)*-.25;g.add(leaf);}break; }
			case 'flame': case 'pillarFire': { const fh=n(p,'h',it.k==='flame'?38:150)/20; const fire=ball('#ff7b28',0,fh*.4,0,fh*.23,fh*.55,fh*.23,true);const core=ball('#ffe170',0,fh*.24,.08,fh*.13,fh*.32,fh*.13,true);g.add(fire,core);animations.push(time=>{fire.scale.y=fh*.55*(1+Math.sin(time*7)*.09);fire.rotation.z=Math.sin(time*5)*.05;});break; }
			case 'waveWall': { const water=box('#229df5',-w/2,h/2,0,w,h,.6);g.add(water);for(let i=0;i<12;i++)g.add(ball('#def7ff',-i*w/12,h+pen.j(.1),0,.22,.18,.3));break; }
			case 'river': case 'pool': { const water=ball(color(p,'color','#2cafff'),0,-.01,0,w/2,.06,(it.k==='river'?n(p,'h',26):n(p,'h',22))/25);g.add(water);break; }
			case 'house': case 'temple': case 'tabernacle': case 'tent': {
				const ww=it.k==='house'?n(p,'w',65)/20:it.k==='tent'?n(p,'w',60)/20:w;
				const hh=it.k==='house'?n(p,'h',60)/20:it.k==='tent'?n(p,'h',45)/20:h;
				g.add(box(it.k==='tabernacle'?'#ad84df':'#ffe6ad',0,hh*.35,0,ww*.8,hh*.7,ww*.45));
				const roof=mesh(new T.ConeGeometry(ww*.7,hh*.4,4),it.k==='tabernacle'?'#f05f5c':it.k==='tent'?'#8c79df':'#ef9872',0,hh*.9,0);roof.rotation.y=Math.PI/4;roof.scale.z=.65;g.add(roof);
				g.add(box('#675795',0,hh*.22,ww*.235,ww*.2,hh*.44,.08));
				if(it.k==='temple')for(let i=0;i<5;i++)g.add(cylinder('#fff3d8',-ww*.4+i*ww*.2,hh*.4,ww*.27,.1,.13,hh*.8));break;
			}
			case 'sheep': case 'cow': case 'calf': case 'donkey': case 'goat': {
				const sheep=it.k==='sheep'; const c=sheep?'#fffcf3':it.k==='calf'?'#ffd044':it.k==='donkey'?'#a9a1b5':'#b78d6c';
				const size=sheep?.65:1; g.scale.setScalar(size);
				g.add(ball(c,0,.9,0,.75,.5,.4),ball(c,.7,1.15,0,.35,.4,.3));
				for(const x of [-.4,.4])for(const z of [-.24,.24])g.add(cylinder('#6e564b',x,.25,z,.08,.08,.5));
				g.add(ball('#ffffff',.81,1.23,.25,.12),ball('#282047',.83,1.23,.35,.06));
				if(sheep)for(let i=0;i<10;i++)g.add(ball(c,pen.j(.6),.9+pen.rnd()*.4,pen.j(.3),.27));
				if(it.k==='donkey')for(const z of [-.15,.15])g.add(ball(c,.63,1.75,z,.1,.4,.1)); bob(g,seed);break;
			}
			case 'boat': { g.add(ball('#be7840',0,.18,0,w/2,.4,.65));g.add(box('#ffe5b6',0,.4,0,w*.75,.06,.8));if(p.sail!==false){rod(g,'#9d643c',[0,.4,0],[0,3.5,0],.06);const sh=new T.Shape();sh.moveTo(.08,.9);sh.lineTo(1.4,1.4);sh.lineTo(.08,3.3);sh.closePath();g.add(mesh(new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false}),'#fff6df'));}bob(g,seed,.08);break; }
			case 'cross': { const ch=n(p,'h',110)/20;g.add(box('#ad774b',0,ch/2,0,.32,ch,.3),box('#c38c57',0,ch*.74,0,ch*.52,.32,.3));break; }
			case 'tomb': { g.add(ball('#b6a4c6',0,h*.4,0,w*.5,h*.55,w*.32));g.add(ball('#382b55',0,h*.2,w*.31,.5,h*.25,.08));g.add(ball('#d3c4df',p.open?1.4:0,.55,w*.35,.6,.6,.2));break; }
			case 'altar': { g.add(box('#ddc7a4',0,.5,0,1.5,1,1));for(const x of [-.6,.6])for(const z of [-.4,.4])g.add(mesh(new T.ConeGeometry(.13,.3,10),'#f0d9ad',x,1.1,z));break; }
			case 'frog': { g.add(ball('#65c957',0,.22,0,.37,.24,.27));for(const x of [-.2,.2])g.add(ball('#8cdc63',x,.47,.14,.15),ball('#ffffff',x,.49,.26,.1),ball('#282047',x,.5,.34,.045));break; }
			default: {
				// All remaining symbols retain their exact authored silhouette as beveled 3D solids.
				const shapes=PRIMS[it.k](new Pen(seed),p);
				const svg=new SVGLoader();
				for(const wash of shapes.wash){
					const paths=svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${wash.d}"/></svg>`).paths;
					for(const path of paths)for(const shape of path.toShapes()){
						const o=mesh(new T.ExtrudeGeometry(shape,{depth:3,bevelEnabled:true,bevelSize:.7,bevelThickness:.7,bevelSegments:2}),wash.c);
						o.scale.set(.05,-.05,.05);g.add(o);
					}
				}
				if(!g.children.length)for(const line of shapes.lines){const paths=svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${line}"/></svg>`).paths;for(const path of paths)for(const sub of path.subPaths){const points=sub.getPoints(20).map(v=>new T.Vector3(v.x/20,-v.y/20,0));if(points.length>1)g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),40,.045,6,false),shapes.ink??'#7c5b91'));}}
			}
		}
		return g;
	}
	const skyKinds = new Set(['sun','moon','stars','star','cloud','birds','dove']);
	const entries = scene.items.map((it,i) => {
		const carrier=new T.Group();const object=draw(it,hash(id)+i*977);carrier.add(object);root.add(carrier);
		if(it.loop){animations.push(time=>{
			if(['sway','flicker','buzz'].includes(it.loop!))object.rotation.z=Math.sin(time*(it.loop==='buzz'?9:2)+i)*.035;
			if(['bob','hop','drift'].includes(it.loop!))object.position.y=Math.sin(time*2+i)*.07;
			if(it.loop==='pulse')object.scale.setScalar(1+Math.sin(time*2+i)*.025);
		});}
		return {it,carrier,sky:skyKinds.has(it.k)};
	});
	const ground=mesh(new T.PlaneGeometry(60,40),scene.time==='night'?'#a49ac4':'#f5cf86',0,-.09,0);
	ground.rotation.x=-Math.PI/2;ground.castShadow=false;root.add(ground);
	return {
		root,
		update(time:number, progress:number, motion:boolean){
			for(const {it,carrier,sky} of entries){const at=place(it,restOf(progress));carrier.position.set((at.x-200)/20,sky?(260-at.y)/20:0,sky?-6:(at.y-230)/18);carrier.rotation.z=-at.r*Math.PI/180;carrier.scale.set(at.s*(it.flip?-1:1),at.s,at.s);carrier.visible=at.o>.02;}
			if(motion)for(const animate of animations)animate(time);
		},
		dispose(){for(const g of geometry)g.dispose();for(const m of materials.values())m.dispose();}
	};
}
