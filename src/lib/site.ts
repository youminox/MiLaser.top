export const SITE_DOMAIN = "MiLaser.top";
export const SITE_NAME = "MiLaser.top";
export const SITE_URL = "https://milaser.top";
export const SITE_TAGLINE =
  "Guía de Medición Láser, Niveles Autonivelantes y Comparador Interactivo en Español";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
} as const;

export interface ClusterDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    id: "medidores-laser-distancia",
    name: "Medidores Láser de Distancia y Bluetooth",
    shortName: "Medidores Distancia",
    description:
      "Análisis y rankings de distanciómetros láser compactos, profesionales IP65, bilaterales y con Bluetooth para interiores (15 m a 80 m): Bosch GLM, Leica DISTO, DeWalt, Makita, Huepar y Mileseey.",
    accent: "#c8101a",
    icon: "📏",
  },
  {
    id: "distanciometros-exteriores-largo-alcance",
    name: "Distanciómetros Exteriores con Cámara y P2P",
    shortName: "Exteriores y P2P",
    description:
      "Medidores láser de largo alcance (100 m a 300 m) con visor digital Pointfinder para fachadas a pleno sol y tecnología 3D Punto a Punto: Leica DISTO X4, D5, S910 y Bosch GLM 150-27 C.",
    accent: "#0a2a9c",
    icon: "🎯",
  },
  {
    id: "niveles-laser-lineas-cruzadas",
    name: "Niveles Láser de Líneas Cruzadas y Plomada",
    shortName: "Líneas Cruzadas",
    description:
      "Niveles autonivelantes en cruz (verde y rojo), láseres con puntos de plomada vertical y modelos compactos de bricolaje: Bosch GLL/GCL, DeWalt DW088, Huepar BOX-1G, Makita y Leica Lino.",
    accent: "#7a4a00",
    icon: "✚",
  },
  {
    id: "niveles-laser-360-3d-4d",
    name: "Niveles Láser 360° (3D y 4D Multi-Línea)",
    shortName: "Niveles 360° 3D/4D",
    description:
      "Niveles láser de 12 líneas (3×360°) y 16 líneas (4×360°) con línea inferior a ras de suelo para pladur, falsos techos, alicatado y reformas integrales: Bosch GLL 3-80 CG, Huepar B03CG/S04CG, DeWalt y Cigman.",
    accent: "#c8101a",
    icon: "◎",
  },
  {
    id: "niveles-laser-rotativos-obra",
    name: "Niveles Láser Rotativos de Obra y Pendientes",
    shortName: "Láseres Rotativos",
    description:
      "Niveles rotativos motorizados de hasta 600 m para cimentación, soleras de hormigón, explanaciones y pendientes simples o dobles: Bosch GRL 400 H, Topcon RL-H5A, DeWalt DCE079, Leica Rugby y Huepar.",
    accent: "#0a2a9c",
    icon: "⟳",
  },
  {
    id: "telemetros-laser-opticos-exteriores",
    name: "Telémetros Láser Ópticos de Largo Alcance",
    shortName: "Telémetros Ópticos",
    description:
      "Telémetros láser monoculares de 600 m a 1.600 m con óptica 6x/7x, medición de alturas de 3 puntos y compensación de pendiente Slope: Nikon Forestry Pro II, Mileseey PF260, Bushnell y Aofar.",
    accent: "#7a4a00",
    icon: "🔭",
  },
  {
    id: "tripodes-puntales-soportes-laser",
    name: "Trípodes, Puntales Telescópicos y Soportes",
    shortName: "Trípodes y Soportes",
    description:
      "Trípodes de aluminio 1/4\" y construcción pesada 5/8\", puntales telescópicos piso-techo de 3,2 m a 3,7 m y soportes magnéticos micrométricos: Bosch BT 150/TP 320, Huepar LP36/PV10+ y Leica TRI 100.",
    accent: "#100d0c",
    icon: "📐",
  },
  {
    id: "receptores-accesorios-medicion-laser",
    name: "Receptores Láser, Miras, Gafas y Accesorios",
    shortName: "Receptores y Acc.",
    description:
      "Detectores láser exteriores de modo pulso, escuadras láser de suelo 90°, miras telescópicas graduadas, placas reflectantes magnéticas, gafas de contraste y baterías Li-Ion para equipos láser.",
    accent: "#c8101a",
    icon: "📡",
  },
];

export function getClusterById(id: string): ClusterDefinition | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
