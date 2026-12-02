import {Composition} from 'remotion';
import {UmamiEscala, DURACION_TOTAL} from './UmamiEscala';
import {ALTO, ANCHO, DURACION_PUNTO_MUERTO, PuntoMuerto} from './PuntoMuerto';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition
			id="UmamiEscala"
			component={UmamiEscala}
			durationInFrames={DURACION_TOTAL}
			fps={30}
			width={1080}
			height={1920}
		/>
		<Composition
			id="PuntoMuerto"
			component={PuntoMuerto}
			durationInFrames={DURACION_PUNTO_MUERTO}
			fps={30}
			width={ANCHO}
			height={ALTO}
		/>
	</>
);
