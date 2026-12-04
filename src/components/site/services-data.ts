import { Cpu, Gamepad2, Laptop, Smartphone, Tv, WashingMachine, Disc3, type LucideIcon } from "lucide-react";

export type Service = { slug: string; title: string; icon: LucideIcon; short: string; jobs: string[] };

export const SERVICES: Service[] = [
  {
    slug: "celulares",
    title: "Celulares",
    icon: Smartphone,
    short: "Pantallas, baterías, pin de carga y más.",
    jobs: ["Cambio de pantalla y vidrio", "Cambio de batería", "Pin / puerto de carga", "Cámaras, parlantes y micrófonos", "Equipos mojados", "Software y desbloqueos"],
  },
  {
    slug: "computadoras",
    title: "Computadoras y notebooks",
    icon: Laptop,
    short: "Formateo, limpieza, upgrades y placa.",
    jobs: ["Formateo e instalación de sistema", "Limpieza y pasta térmica", "Upgrade a SSD y memoria RAM", "Cambio de pantalla y teclado", "Reparación de placa madre", "Eliminación de virus"],
  },
  {
    slug: "tv",
    title: "TVs y Smart TVs",
    icon: Tv,
    short: "Backlight, fuentes y placas.",
    jobs: ["Cambio de tiras LED (backlight)", "Reparación de fuente", "Placa main y T-Con", "Sin imagen / sin sonido", "Configuración Smart TV"],
  },
  {
    slug: "consolas",
    title: "Xbox y PlayStation",
    icon: Gamepad2,
    short: "Limpieza, lectoras, HDMI y joysticks.",
    jobs: ["Limpieza y cambio de pasta térmica", "Lectora y disco", "Puerto HDMI", "Sobrecalentamiento y apagados", "Reparación de joysticks (drift)", "Cambio de disco / almacenamiento"],
  },
  {
    slug: "lavarropas",
    title: "Lavarropas",
    icon: WashingMachine,
    short: "Plaquetas, bombas y motores.",
    jobs: ["Plaqueta electrónica", "Bomba de desagote", "Motor y rulemanes", "No centrifuga / no carga agua", "Diagnóstico de códigos de error"],
  },
  {
    slug: "electronica",
    title: "Electrónica en general",
    icon: Cpu,
    short: "Audio, fuentes, pequeños equipos.",
    jobs: ["Equipos de audio y parlantes", "Fuentes y cargadores", "Microondas y pequeños electrodomésticos", "Soldadura y micro-soldadura", "Diagnóstico general"],
  },
  {
    slug: "xbox-360",
    title: "Carga de juegos Xbox 360",
    icon: Disc3,
    short: "Elegí tus juegos de nuestro catálogo.",
    jobs: ["Catálogo de juegos para elegir", "Carga en disco interno o externo", "Consultá si tu consola necesita preparación"],
  },
];
