export type Lang = 'en' | 'es';

export const COPY: Record<Lang, {
  keyWords: string[];
  hookBadge: string;
  vertebralLbl: string;
  posteriorBrain: string;
  dissectionTitle: string;
  outerWall: string;
  muscleWall: string;
  innerLining: string;
  narrowedLumen: string;
  clotBadge: string;
  ischemicTitle: string;
  oxygenLost: string;
  uncertainTitle: string;
  uncertainSub: string;
  emergencyBanner: string;
  symptoms: { title: string; code: string }[];
  gentleStretch: string;
}> = {
  en: {
    keyWords: [
      'cracking', 'neck', 'artery', 'stroke', 'vertebral', 'twist', 'dissection',
      'lining', 'tears', 'blood', 'clot', 'blocks', 'oxygen', 'ischemic',
      'rare', 'risk', 'headache', 'dizziness', 'vision', 'weakness', 'speaking', 'emergency', 'gently',
    ],
    hookBadge: 'FORCEFUL NECK TWIST',
    vertebralLbl: 'VERTEBRAL ARTERIES',
    posteriorBrain: 'POSTERIOR CIRCULATION',
    dissectionTitle: 'ARTERIAL DISSECTION',
    outerWall: 'OUTER WALL',
    muscleWall: 'MIDDLE LAYER',
    innerLining: 'INNER LINING TEAR',
    narrowedLumen: 'NARROWED FLOW CHANNEL',
    clotBadge: 'BLOOD CLOT BLOCKING FLOW',
    ischemicTitle: 'ISCHEMIC STROKE',
    oxygenLost: 'OXYGEN STARVATION · CELL LOSS',
    uncertainTitle: 'RARE · EXACT RISK UNCERTAIN',
    uncertainSub: 'CASE EVIDENCE GROWING · CAUTION ADVISED',
    emergencyBanner: 'SEEK EMERGENCY CARE IMMEDIATELY IF:',
    symptoms: [
      { title: 'SEVERE HEADACHE', code: '01' },
      { title: 'DIZZINESS', code: '02' },
      { title: 'DOUBLE VISION', code: '03' },
      { title: 'WEAKNESS', code: '04' },
      { title: 'SPEECH TROUBLE', code: '05' },
      { title: 'EMERGENCY', code: '911' },
    ],
    gentleStretch: 'GENTLE STRETCH · NO FORCEFUL TWIST',
  },
  es: {
    keyWords: [
      'cuello', 'arteria', 'derrame', 'cerebral', 'vertebrales', 'giro', 'disección',
      'revestimiento', 'sangre', 'coágulo', 'bloquear', 'oxígeno', 'isquémico',
      'frecuente', 'riesgo', 'cabeza', 'mareos', 'visión', 'debilidad', 'hablar', 'inmediato', 'suavidad',
    ],
    hookBadge: 'GIRO BRUSCO DE CUELLO',
    vertebralLbl: 'ARTERIAS VERTEBRALES',
    posteriorBrain: 'CIRCULACIÓN POSTERIOR',
    dissectionTitle: 'DISECCIÓN ARTERIAL',
    outerWall: 'CAPA EXTERNA',
    muscleWall: 'CAPA MUSCULAR',
    innerLining: 'DESGARRO INTERNO',
    narrowedLumen: 'CANAL ESTRECHADO',
    clotBadge: 'COÁGULO BLOQUEANDO EL FLUJO',
    ischemicTitle: 'ACV ISQUÉMICO',
    oxygenLost: 'FALTA DE OXÍGENO · DAÑO NEURONAL',
    uncertainTitle: 'POCO FRECUENTE · RIESGO INCIERTO',
    uncertainSub: 'EVIDENCIA EN ESTUDIO · PRECAUCIÓN',
    emergencyBanner: 'ACUDE A URGENCIAS DE INMEDIATO SI NOTAS:',
    symptoms: [
      { title: 'DOLOR INTENSO', code: '01' },
      { title: 'MAREOS', code: '02' },
      { title: 'VISIÓN DOBLE', code: '03' },
      { title: 'DEBILIDAD', code: '04' },
      { title: 'AL HABLAR', code: '05' },
      { title: 'URGENCIAS', code: '911' },
    ],
    gentleStretch: 'ESTIRAMIENTO SUAVE · SIN GIROS FORZADOS',
  },
};
