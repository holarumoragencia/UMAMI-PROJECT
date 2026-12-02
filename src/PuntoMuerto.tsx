import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	Series,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {Audio} from 'remotion';
import {Bloque, Clip, COLORES, FUENTE, Plano, Region, Texto as TextoBase} from './componentes';
import {
	DESCRIPTOR_ACADEMY,
	DESCRIPTOR_PROJECTS,
	PALABRA_UMAMI,
	VIEWBOX_ACADEMY,
	VIEWBOX_PROJECTS,
} from './logos-marca';

// Video para LinkedIn: 1080×1350 (4:5), 30 fps.
// Contenido y cifras: guía «El punto muerto» de Umami Academy (restaurante de ejemplo ficticio).
export const ANCHO = 1080;
export const ALTO = 1350;

// Umami Academy va en gris según la arquitectura de marca; el naranja queda como acento.
const {naranja, gris, blanco} = COLORES;
const NEGRO = '#1E1C1A';
const GRIS_CLARO = '#4A4744';

// Mismo texto animado que en «Escala», con más interlineado para que no se toquen g, p y d.
const Texto: React.FC<React.ComponentProps<typeof TextoBase>> = (props) => (
	<TextoBase interlineado={1.06} {...props} />
);

// Tarjeta sólida. Sin backdrop-filter: el desenfoque sobre video parpadea al renderizar.
const Tarjeta: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div
		style={{
			backgroundColor: 'rgba(30,28,26,0.88)',
			border: '2px solid rgba(255,255,255,0.16)',
			borderRadius: 48,
			padding: '44px 54px 50px',
			boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
			...style,
		}}
	>
		{children}
	</div>
);

// Logo de Umami (Academy o Projects): la palabra se dibuja con trazo y luego se rellena; el descriptor aparece de izquierda a derecha.
const Logo: React.FC<{
	marca: 'academy' | 'projects';
	ancho: number;
	trazo?: number;
	relleno?: number;
	descriptor?: number;
	colorDescriptor?: string;
	id: string;
}> = ({marca, ancho, trazo = 1, relleno = 1, descriptor = 1, colorDescriptor = blanco, id}) => {
	const viewBox = marca === 'academy' ? VIEWBOX_ACADEMY : VIEWBOX_PROJECTS;
	const partes = marca === 'academy' ? DESCRIPTOR_ACADEMY : DESCRIPTOR_PROJECTS;
	return (
		<svg width={ancho} viewBox={viewBox} style={{overflow: 'visible', display: 'block'}}>
			<defs>
				<clipPath id={id}>
					<rect x={0} y={370} width={1904.53 * descriptor} height={220} />
				</clipPath>
			</defs>
			<path
				d={PALABRA_UMAMI}
				fill={blanco}
				fillOpacity={relleno}
				stroke={blanco}
				strokeWidth={trazo < 1 ? 5 : 0}
				pathLength={1}
				strokeDasharray={1}
				strokeDashoffset={1 - trazo}
				fillRule="evenodd"
			/>
			<g clipPath={`url(#${id})`} opacity={descriptor > 0 ? 1 : 0}>
				{partes.map((d, i) => (
					<path key={i} d={d} fill={colorDescriptor} fillRule="evenodd" />
				))}
			</g>
		</svg>
	);
};

// ---------- utilidades ----------

const avanzar = (frame: number, desde: number, hasta: number) =>
	interpolate(frame, [desde, hasta], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});

// 68240 -> "68.240"; 37.5 con 2 decimales -> "37,50"
const miles = (n: number, decimales = 0) => {
	const [entero, dec] = n.toFixed(decimales).split('.');
	const conPuntos = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
	return dec ? `${conPuntos},${dec}` : conPuntos;
};

const Cifra: React.FC<{
	valor: number;
	desde: number;
	hasta: number;
	tamano: number;
	color?: string;
	prefijo?: string;
	sufijo?: string;
	decimales?: number;
}> = ({valor, desde, hasta, tamano, color = blanco, prefijo = '', sufijo = '', decimales = 0}) => {
	const frame = useCurrentFrame();
	const t = avanzar(frame, desde, hasta);
	return (
		<span
			style={{
				fontFamily: FUENTE,
				fontWeight: 800,
				fontSize: tamano,
				letterSpacing: '-0.05em',
				lineHeight: 1,
				color,
				WebkitTextStroke: `${Math.max(2, tamano * 0.016)}px currentColor`,
				fontVariantNumeric: 'tabular-nums',
				opacity: Math.min(1, t * 3),
			}}
		>
			{prefijo}
			{miles(valor * t, decimales)}
			{sufijo}
		</span>
	);
};

// Texto pequeño de apoyo (etiquetas, notas).
const Nota: React.FC<{children: React.ReactNode; color?: string; tamano?: number; style?: React.CSSProperties}> = ({
	children,
	color = blanco,
	tamano = 38,
	style,
}) => (
	<div
		style={{
			fontFamily: FUENTE,
			fontWeight: 700,
			fontSize: tamano,
			letterSpacing: '-0.02em',
			lineHeight: 1.2,
			color,
			...style,
		}}
	>
		{children}
	</div>
);

// Foto fija con zoom lento (fotos de la guía en public/fotos).
const Foto: React.FC<{src: string; duracion?: number; oscurecer?: number; posicion?: string}> = ({
	src,
	duracion = 90,
	oscurecer = 0.25,
	posicion = 'center',
}) => {
	const frame = useCurrentFrame();
	const escala = interpolate(frame, [0, duracion], [1.04, 1.14], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: gris}}>
			<Img
				src={staticFile(`fotos/${src}.jpg`)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: posicion,
					transform: `scale(${escala})`,
				}}
			/>
			<AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${oscurecer})`}} />
		</AbsoluteFill>
	);
};

// Etiqueta fija de «ejemplo ficticio» para que las cifras no se lean como datos reales.
const Ejemplo: React.FC<{color?: string}> = ({color = blanco}) => (
	<Nota tamano={28} color={color} style={{position: 'absolute', left: 70, bottom: 52, opacity: 0.6}}>
		Ejemplo ficticio · Guía Umami Academy
	</Nota>
);

// ---------- escenas ----------

// 1 — Gancho sobre el salón lleno
const Lleno: React.FC = () => (
	<AbsoluteFill>
		<Clip src="salon-lleno" duracion={70} oscurecer={0.35} />
		<AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 70px 150px'}}>
			<Texto texto="Tu restaurante está *lleno." tamano={170} cadencia={5} sombra />
		</AbsoluteFill>
	</AbsoluteFill>
);

// 2 — La pregunta
const Ganando: React.FC = () => (
	<Plano color={gris}>
		<Texto texto="¿Pero está *ganando *dinero?" tamano={170} />
	</Plano>
);

// 3 — Presentación del concepto
const Concepto: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - 22, fps, config: {damping: 12, stiffness: 120}});
	return (
		<Plano color={NEGRO}>
			<Texto texto="Hay una cifra que lo responde:" tamano={110} />
			<div
				style={{
					fontFamily: FUENTE,
					fontWeight: 800,
					fontSize: 205,
					letterSpacing: '-0.06em',
					lineHeight: 0.95,
					color: naranja,
					WebkitTextStroke: `4px ${naranja}`,
					marginTop: 30,
					opacity: s,
					transform: `scale(${0.6 + 0.4 * s})`,
					transformOrigin: 'left center',
				}}
			>
				el punto muerto.
			</div>
		</Plano>
	);
};

// 4 — Definición: foto de cocina arriba, panel naranja abajo
const Definicion: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: gris}}>
			<Region top={0} alto={560}>
				<Foto src="cocina-oscura" duracion={100} oscurecer={0.1} />
			</Region>
			<Bloque color={gris} desde="abajo" alto={830} radio={64} justificar="flex-start" padding="80px 70px 0">
				<Texto texto="Es la venta mínima al mes para *cubrir *todos tus costes." tamano={108} retraso={6} />
				<Nota tamano={42} style={{marginTop: 46, opacity: avanzar(frame, 40, 52)}}>
					Por debajo, pierdes dinero. Por encima, ganas.
				</Nota>
			</Bloque>
		</AbsoluteFill>
	);
};

// 5 — Costes variables y fijos (pantalla partida con dos clips)
const Costes: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const mitad = (retraso: number) => spring({frame: frame - retraso, fps, config: {damping: 20, stiffness: 140}});
	const Mitad: React.FC<{
		top: number;
		clip: string;
		titulo: string;
		detalle: string;
		retraso: number;
		lado: 1 | -1;
	}> = ({top, clip, titulo, detalle, retraso, lado}) => {
		const s = mitad(retraso);
		return (
			<div
				style={{
					position: 'absolute',
					top,
					left: 0,
					width: ANCHO,
					height: ALTO / 2,
					overflow: 'hidden',
					transform: `translateX(${(1 - s) * lado * ANCHO}px)`,
				}}
			>
				<Clip src={clip} duracion={120} oscurecer={0.5} />
				<div style={{position: 'absolute', left: 70, right: 70, bottom: 70}}>
					<Texto texto={titulo} tamano={120} retraso={retraso + 8} sombra />
					<Nota tamano={40} style={{marginTop: 18, opacity: avanzar(frame, retraso + 22, retraso + 34)}}>
						{detalle}
					</Nota>
				</div>
			</div>
		);
	};
	return (
		<AbsoluteFill style={{backgroundColor: gris}}>
			<Mitad
				top={0}
				clip="cerveza"
				titulo="Costes *variables"
				detalle="Suben con cada venta: comida, bebida, comisiones."
				retraso={0}
				lado={-1}
			/>
			<Mitad
				top={ALTO / 2}
				clip="local-lamparas"
				titulo="Costes *fijos"
				detalle="Están aunque no vendas: alquiler, plantilla, suministros."
				retraso={34}
				lado={1}
			/>
			<div style={{position: 'absolute', top: ALTO / 2 - 3, left: 0, right: 0, height: 6, backgroundColor: naranja}} />
		</AbsoluteFill>
	);
};

// 6 — Una venta de 100 €: costes variables vs margen de contribución
const CienEuros: React.FC = () => {
	const frame = useCurrentFrame();
	const barra = avanzar(frame, 24, 54);
	const margen = avanzar(frame, 50, 76);
	const anchoBarra = 940;
	const variable = anchoBarra * 0.375;
	return (
		<AbsoluteFill style={{backgroundColor: gris, padding: '150px 70px 0'}}>
			<Texto texto="De cada *100 € que vendes:" tamano={120} />
			<div
				style={{
					marginTop: 90,
					display: 'flex',
					height: 230,
					width: anchoBarra,
					borderRadius: 40,
					overflow: 'hidden',
					backgroundColor: 'rgba(255,255,255,0.06)',
				}}
			>
				<div
					style={{
						width: variable * barra,
						backgroundColor: GRIS_CLARO,
						padding: '34px 0 0 34px',
						overflow: 'hidden',
						whiteSpace: 'nowrap',
					}}
				>
					<Nota tamano={30} style={{opacity: 0.7}}>Costes variables</Nota>
					<div style={{marginTop: 10}}>
						<Cifra valor={37.5} desde={30} hasta={54} tamano={84} decimales={2} sufijo=" €" />
					</div>
				</div>
				<div
					style={{
						width: (anchoBarra - variable) * margen,
						background: `linear-gradient(90deg, ${naranja} 60%, #FFD08A)`,
						padding: '34px 0 0 34px',
						overflow: 'hidden',
						whiteSpace: 'nowrap',
					}}
				>
					<Nota tamano={30} color={gris} style={{opacity: 0.8}}>Margen de contribución</Nota>
					<div style={{marginTop: 10}}>
						<Cifra valor={62.5} desde={54} hasta={76} tamano={84} color={gris} decimales={2} sufijo=" €" />
					</div>
				</div>
			</div>
			<div style={{marginTop: 80, opacity: avanzar(frame, 80, 95), transform: `translateY(${(1 - avanzar(frame, 80, 95)) * 30}px)`}}>
				<Nota tamano={54} style={{fontWeight: 800, letterSpacing: '-0.03em'}}>
					Ese margen es el que paga
					<br />
					<span style={{color: naranja}}>el alquiler, la plantilla y la luz.</span>
				</Nota>
			</div>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 7 — La fórmula y el resultado del ejemplo
const Formula: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const caja = spring({frame: frame - 4, fps, config: {damping: 18, stiffness: 150}});
	const golpe = spring({frame: frame - 62, fps, config: {damping: 10, stiffness: 180}});
	return (
		<AbsoluteFill style={{backgroundColor: gris, padding: '130px 70px 0'}}>
			<Nota tamano={44} color={naranja}>La fórmula</Nota>
			<div
				style={{
					marginTop: 26,
					padding: '50px 56px',
					borderRadius: 48,
					backgroundColor: NEGRO,
					border: '2px solid rgba(255,255,255,0.14)',
					opacity: caja,
					transform: `translateY(${(1 - caja) * 50}px)`,
				}}
			>
				<Texto texto="Punto muerto =" tamano={88} retraso={8} />
				{/* Fracción: el signo ÷ con trazo grueso se confunde con un +. */}
				<div style={{marginTop: 34, display: 'inline-flex', flexDirection: 'column', alignItems: 'center'}}>
					<Texto texto="Costes fijos" tamano={76} retraso={18} alineacion="center" />
					<div
						style={{
							width: 800 * avanzar(frame, 22, 38),
							height: 8,
							borderRadius: 4,
							backgroundColor: naranja,
							margin: '22px 0 18px',
						}}
					/>
					<Texto texto="*Margen *de *contribución" tamano={76} retraso={30} alineacion="center" />
				</div>
			</div>
			<div style={{marginTop: 80, opacity: avanzar(frame, 40, 52)}}>
				<Nota tamano={48} style={{opacity: 0.75}}>42.650 € entre 62,5 % =</Nota>
			</div>
			<div
				style={{
					marginTop: 14,
					display: 'flex',
					alignItems: 'baseline',
					gap: 26,
					transform: `scale(${0.85 + 0.15 * golpe})`,
					transformOrigin: 'left bottom',
				}}
			>
				<Cifra valor={68240} desde={52} hasta={80} tamano={210} color={naranja} sufijo=" €" />
			</div>
			<Nota tamano={52} style={{marginTop: 10, opacity: avanzar(frame, 76, 88)}}>
				al mes
			</Nota>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 8 — Traducido al día a día: tres tarjetas de vidrio sobre el emplatado
const DiaADia: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const FILAS = [
		{valor: 68240, sufijo: ' €', texto: 'al mes', r: 10},
		{valor: 2625, sufijo: ' €', texto: 'al día (26 días de apertura)', r: 36},
		{valor: 94, sufijo: '', texto: 'comensales al día (ticket medio de 28 €)', r: 62},
	];
	return (
		<AbsoluteFill>
			<Clip src="mesa-emplatada" duracion={130} oscurecer={0.45} />
			<AbsoluteFill style={{padding: '120px 70px 0'}}>
				<Texto texto="Traducido a tu *día *a *día:" tamano={100} sombra />
				<div style={{marginTop: 60, display: 'flex', flexDirection: 'column', gap: 30}}>
					{FILAS.map(({valor, sufijo, texto, r}, i) => {
						const s = spring({frame: frame - r, fps, config: {damping: 18, stiffness: 150}});
						const ultima = i === FILAS.length - 1;
						return (
							<div key={texto} style={{opacity: s, transform: `translateX(${(1 - s) * 120}px)`}}>
								<Tarjeta
									style={{
										padding: '34px 50px 38px',
										borderRadius: 44,
										backgroundColor: ultima ? naranja : 'rgba(30,28,26,0.88)',
										border: ultima ? 'none' : '2px solid rgba(255,255,255,0.16)',
									}}
								>
									<Cifra
										valor={valor}
										desde={r + 2}
										hasta={r + 24}
										tamano={ultima ? 150 : 110}
										color={ultima ? gris : blanco}
										sufijo={sufijo}
									/>
									<Nota tamano={36} color={ultima ? gris : blanco} style={{marginTop: 8, opacity: 0.9}}>
										{texto}
									</Nota>
								</Tarjeta>
							</div>
						);
					})}
				</div>
			</AbsoluteFill>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 9 — Gráfico del punto muerto: ventas vs costes totales
const FIJOS = 42650;
const VARIABLE = 0.375;
const PM = FIJOS / (1 - VARIABLE); // 68.240
const MAX = 120000;
const G = {x: 150, y: 330, w: 840, h: 760};
const px = (v: number) => G.x + (v / MAX) * G.w;
const py = (v: number) => G.y + G.h - (v / MAX) * G.h;

const Grafico: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const costes = avanzar(frame, 12, 50);
	const ventas = avanzar(frame, 32, 72);
	const perdida = avanzar(frame, 72, 88);
	const beneficio = avanzar(frame, 84, 102);
	const punto = spring({frame: frame - 70, fps, config: {damping: 9, stiffness: 160}});
	const guia = avanzar(frame, 78, 96);
	const costeEn = (v: number) => FIJOS + VARIABLE * v;
	const cruce = {x: px(PM), y: py(PM)};
	const pulso = 0.5 + 0.5 * Math.sin(frame / 5);
	return (
		<AbsoluteFill style={{backgroundColor: NEGRO}}>
			<div style={{position: 'absolute', top: 110, left: 70, right: 70}}>
				<Texto texto="Por debajo, *pierdes. Por encima, *ganas." tamano={88} />
			</div>
			<svg width={ANCHO} height={ALTO} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="beneficio" x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" stopColor={naranja} stopOpacity={0.35} />
						<stop offset="1" stopColor="#FFD08A" stopOpacity={0.85} />
					</linearGradient>
				</defs>
				{/* rejilla */}
				{[0, 20000, 40000, 60000, 80000, 100000, 120000].map((v) => (
					<g key={v} opacity={avanzar(frame, 0, 14)}>
						<line x1={px(v)} x2={px(v)} y1={G.y} y2={G.y + G.h} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
						<text
							x={px(v)}
							y={G.y + G.h + 52}
							fill="rgba(255,255,255,0.55)"
							fontFamily="Manrope"
							fontWeight={700}
							fontSize={28}
							textAnchor="middle"
						>
							{v / 1000} k
						</text>
					</g>
				))}
				<line
					x1={G.x}
					x2={G.x + G.w}
					y1={G.y + G.h}
					y2={G.y + G.h}
					stroke="rgba(255,255,255,0.3)"
					strokeWidth={2}
					opacity={avanzar(frame, 0, 14)}
				/>
				{/* costes fijos */}
				<line
					x1={G.x}
					x2={G.x + G.w * avanzar(frame, 6, 30)}
					y1={py(FIJOS)}
					y2={py(FIJOS)}
					stroke="rgba(255,255,255,0.35)"
					strokeWidth={2}
					strokeDasharray="10 10"
				/>
				<text
					x={G.x + G.w}
					y={py(FIJOS) + 44}
					fill="rgba(255,255,255,0.6)"
					fontFamily="Manrope"
					fontWeight={700}
					fontSize={28}
					textAnchor="end"
					opacity={avanzar(frame, 22, 34)}
				>
					Costes fijos: 42.650 €
				</text>
				{/* zona de pérdidas */}
				<polygon
					points={`${px(0)},${py(costeEn(0))} ${cruce.x},${cruce.y} ${px(0)},${py(0)}`}
					fill="rgba(255,255,255,0.14)"
					opacity={perdida}
				/>
				{/* zona de beneficio */}
				<polygon
					points={`${cruce.x},${cruce.y} ${px(MAX)},${py(MAX)} ${px(MAX)},${py(costeEn(MAX))}`}
					fill="url(#beneficio)"
					opacity={beneficio}
				/>
				{/* costes totales */}
				<line
					x1={px(0)}
					y1={py(costeEn(0))}
					x2={px(MAX * costes)}
					y2={py(costeEn(MAX * costes))}
					stroke={naranja}
					strokeWidth={7}
					strokeLinecap="round"
				/>
				{/* ventas */}
				<line
					x1={px(0)}
					y1={py(0)}
					x2={px(MAX * ventas)}
					y2={py(MAX * ventas)}
					stroke={blanco}
					strokeWidth={7}
					strokeLinecap="round"
				/>
				<text
					x={px(MAX) - 8}
					y={py(MAX) - 22}
					fill={blanco}
					fontFamily="Manrope"
					fontWeight={800}
					fontSize={34}
					textAnchor="end"
					opacity={avanzar(frame, 64, 74)}
				>
					Ventas
				</text>
				<text
					x={px(MAX) - 8}
					y={py(costeEn(MAX)) + 130}
					fill={naranja}
					fontFamily="Manrope"
					fontWeight={800}
					fontSize={34}
					textAnchor="end"
					opacity={avanzar(frame, 44, 54)}
				>
					Costes totales
				</text>
				{/* etiquetas de zona */}
				<text
					x={px(18000)}
					y={py((costeEn(18000) + 18000) / 2) + 12}
					textAnchor="middle"
					fill="rgba(255,255,255,0.75)"
					fontFamily="Manrope"
					fontWeight={800}
					fontSize={34}
					opacity={perdida}
				>
					Pérdidas
				</text>
				<text
					x={px(108000)}
					y={py((costeEn(108000) + 108000) / 2) + 11}
					fill={NEGRO}
					fontFamily="Manrope"
					fontWeight={800}
					fontSize={32}
					textAnchor="middle"
					opacity={beneficio}
				>
					Beneficio
				</text>
				{/* guía vertical */}
				<line
					x1={cruce.x}
					x2={cruce.x}
					y1={cruce.y}
					y2={cruce.y + (G.y + G.h - cruce.y) * guia}
					stroke="rgba(255,255,255,0.6)"
					strokeWidth={3}
					strokeDasharray="8 8"
				/>
				{/* punto de cruce */}
				<circle cx={cruce.x} cy={cruce.y} r={(26 + 8 * pulso) * punto} fill="none" stroke={blanco} strokeOpacity={0.35} strokeWidth={3} />
				<circle cx={cruce.x} cy={cruce.y} r={16 * punto} fill={blanco} />
			</svg>
			{/* píldora con la cifra */}
			<div
				style={{
					position: 'absolute',
					left: cruce.x - 560,
					top: cruce.y - 150,
					opacity: punto,
					transform: `scale(${0.7 + 0.3 * punto})`,
					transformOrigin: 'right bottom',
				}}
			>
				<div
					style={{
						backgroundColor: naranja,
						color: gris,
						fontFamily: FUENTE,
						fontWeight: 800,
						fontSize: 44,
						letterSpacing: '-0.03em',
						padding: '14px 30px',
						borderRadius: 999,
						whiteSpace: 'nowrap',
					}}
				>
					Punto muerto: 68.240 €
				</div>
			</div>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 10 — Margen de seguridad
const Seguridad: React.FC = () => {
	const frame = useCurrentFrame();
	const VENTAS = 85000;
	const ancho = 940;
	const base = avanzar(frame, 30, 60);
	const colchon = avanzar(frame, 58, 80);
	const fraccionPM = PM / VENTAS;
	return (
		<AbsoluteFill style={{backgroundColor: gris, padding: '140px 70px 0'}}>
			<Texto texto="Si vendes 85.000 €, tus ventas pueden caer un *20 % antes de perder dinero." tamano={96} />
			<div style={{marginTop: 110, position: 'relative', width: ancho}}>
				<div style={{display: 'flex', height: 120, borderRadius: 30, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)'}}>
					<div style={{width: ancho * fraccionPM * base, backgroundColor: GRIS_CLARO}} />
					<div
						style={{
							width: ancho * (1 - fraccionPM) * colchon,
							backgroundColor: naranja,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontFamily: FUENTE,
							fontWeight: 800,
							fontSize: 48,
							color: gris,
							overflow: 'hidden',
						}}
					>
						20 %
					</div>
				</div>
				<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 26, opacity: avanzar(frame, 66, 80)}}>
					<Nota tamano={36} style={{marginLeft: ancho * fraccionPM - 300, textAlign: 'right', width: 300}}>
						Punto muerto
						<br />
						68.240 €
					</Nota>
					<Nota tamano={36} style={{textAlign: 'right'}}>
						Ventas
						<br />
						85.000 €
					</Nota>
				</div>
			</div>
			<Nota tamano={44} style={{marginTop: 80, fontWeight: 800, opacity: avanzar(frame, 84, 98)}}>
				Es tu <span style={{color: naranja}}>margen de seguridad.</span> Si baja del 10 %, cualquier mal mes duele.
			</Nota>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 11 — Decisiones: el coste de una contratación
const Contratar: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const respuesta = spring({frame: frame - 48, fps, config: {damping: 16, stiffness: 150}});
	return (
		<AbsoluteFill>
			<Foto src="cocina-cobre" duracion={110} oscurecer={0.5} />
			<AbsoluteFill style={{padding: '0 70px', justifyContent: 'center'}}>
				<Texto texto="¿Sumar un coste fijo de *2.500 € al mes?" tamano={104} sombra />
				<div style={{marginTop: 60, opacity: respuesta, transform: `translateY(${(1 - respuesta) * 60}px)`}}>
					<Tarjeta>
						<Nota tamano={40} style={{opacity: 0.85}}>Necesitas vender</Nota>
						<div style={{marginTop: 8}}>
							<Cifra valor={154} desde={52} hasta={74} tamano={150} color={naranja} prefijo="+" sufijo=" €" />
						</div>
						<Nota tamano={40} style={{marginTop: 8, opacity: 0.85}}>más cada día solo para cubrirlo.</Nota>
					</Tarjeta>
				</div>
			</AbsoluteFill>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 12 — Palancas: pequeños cambios, efecto al año
const PALANCAS = [
	{texto: 'Subir precios un 3 %', valor: 29835, r: 30},
	{texto: 'Bajar 1 punto la mercancía', valor: 10200, r: 56},
	{texto: 'Reducir un 5 % los costes fijos', valor: 25590, r: 82},
];
const Palancas: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: gris, padding: '130px 70px 0'}}>
			<Texto texto="Y te dice qué *palancas mover." tamano={110} />
			<Nota tamano={36} style={{marginTop: 30, opacity: avanzar(frame, 18, 30) * 0.7}}>
				Efecto en el resultado anual
			</Nota>
			<div style={{marginTop: 30, display: 'flex', flexDirection: 'column'}}>
				{PALANCAS.map(({texto, valor, r}) => {
					const s = spring({frame: frame - r, fps, config: {damping: 18, stiffness: 150}});
					return (
						<div
							key={texto}
							style={{
								display: 'flex',
								flexDirection: 'column',
								padding: '34px 0',
								borderTop: '2px solid rgba(255,255,255,0.16)',
								opacity: s,
								transform: `translateY(${(1 - s) * 40}px)`,
							}}
						>
							<Nota tamano={42}>{texto}</Nota>
							<div style={{marginTop: 6}}>
								<Cifra valor={valor} desde={r + 4} hasta={r + 26} tamano={110} color={naranja} prefijo="+" sufijo=" €" />
							</div>
						</div>
					);
				})}
			</div>
			<Ejemplo />
		</AbsoluteFill>
	);
};

// 13 — Mensaje de cierre
const Saber: React.FC = () => (
	<AbsoluteFill>
		<Foto src="emplatado" duracion={95} oscurecer={0.5} posicion="center 30%" />
		<AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 70px 140px'}}>
			<Texto texto="No se trata de vender más. Se trata de saber *cuánto *necesitas *vender." tamano={112} sombra cadencia={3} />
		</AbsoluteFill>
	</AbsoluteFill>
);

// 14 — Llamada a la acción, firmada por Umami Academy
const Llamada: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: NEGRO}}>
			<Region top={0} alto={500}>
				<Clip src="parrilla" duracion={90} oscurecer={0.2} />
			</Region>
			<Bloque color={gris} desde="abajo" alto={900} radio={64} justificar="flex-start" padding="110px 70px 0">
				<div style={{opacity: avanzar(frame, 8, 20)}}>
					<Logo marca="academy" ancho={300} colorDescriptor={naranja} descriptor={avanzar(frame, 12, 26)} id="logo-cta" />
				</div>
				<div style={{marginTop: 60}}>
					<Texto texto="Calcula el tuyo con *The *Umami *Way." tamano={124} retraso={12} />
				</div>
				<Nota color={naranja} tamano={46} style={{marginTop: 50, fontWeight: 800, opacity: avanzar(frame, 40, 52)}}>
					umami-projects.com
				</Nota>
			</Bloque>
		</AbsoluteFill>
	);
};

// 15 — Cierre con los dos logos: Umami Academy se dibuja y debajo firma Umami Projects
const SOLAPE_MARCA = 15;
const Marca: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const panel = interpolate(frame, [0, 22], [0, 1], {
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.65, 0, 0.35, 1),
	});
	const trazo = avanzar(frame, 16, 50);
	const relleno = interpolate(frame, [38, 54], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const academy = avanzar(frame, 44, 62);
	const linea = spring({frame: frame - 58, fps, config: {damping: 200}});
	const projects = spring({frame: frame - 66, fps, config: {damping: 20, stiffness: 140}});
	return (
		<AbsoluteFill
			style={{
				backgroundColor: NEGRO,
				transform: `translateY(${(1 - panel) * ALTO}px)`,
				borderRadius: `${(1 - panel) * 140}px ${(1 - panel) * 140}px 0 0`,
				justifyContent: 'center',
				alignItems: 'center',
			}}
		>
			<Logo
				marca="academy"
				ancho={640}
				trazo={trazo}
				relleno={relleno}
				descriptor={academy}
				colorDescriptor={naranja}
				id="logo-academy-cierre"
			/>
			<div style={{marginTop: 90, marginBottom: 60, width: 200 * linea, height: 4, borderRadius: 2, backgroundColor: naranja}} />
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					opacity: projects,
					transform: `translateY(${(1 - projects) * 30}px)`,
				}}
			>
				<Nota tamano={26} style={{opacity: 0.6, marginBottom: 22, letterSpacing: '0.04em'}}>
					UNA MARCA DE
				</Nota>
				<Logo marca="projects" ancho={300} id="logo-projects-cierre" />
			</div>
		</AbsoluteFill>
	);
};

const ESCENAS: {c: React.FC; d: number; solape?: number}[] = [
	{c: Lleno, d: 65},
	{c: Ganando, d: 55},
	{c: Concepto, d: 75},
	{c: Definicion, d: 105},
	{c: Costes, d: 125},
	{c: CienEuros, d: 135},
	{c: Formula, d: 125},
	{c: DiaADia, d: 125},
	{c: Grafico, d: 160},
	{c: Seguridad, d: 140},
	{c: Contratar, d: 110},
	{c: Palancas, d: 140},
	{c: Saber, d: 100},
	{c: Llamada, d: 95},
	{c: Marca, d: 110, solape: SOLAPE_MARCA},
];

export const DURACION_PUNTO_MUERTO = ESCENAS.reduce((t, e) => t + e.d - (e.solape ?? 0), 0);

export const PuntoMuerto: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: gris}}>
		{/* Música: primeros 57 s de «Educational» (public/audio), con fundido de entrada y salida. */}
		<Audio
			src={staticFile('audio/musica-punto-muerto.mp3')}
			volume={(f) =>
				0.55 *
				interpolate(f, [0, 20, DURACION_PUNTO_MUERTO - 60, DURACION_PUNTO_MUERTO], [0, 1, 1, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				})
			}
		/>
		<Series>
			{ESCENAS.map(({c: Escena, d, solape}, i) => (
				<Series.Sequence key={i} durationInFrames={d} offset={solape ? -solape : 0}>
					<Escena />
				</Series.Sequence>
			))}
		</Series>
	</AbsoluteFill>
);
