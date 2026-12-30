import { ref } from 'vue';

// Temporada navideña: del 1 de diciembre al 6 de enero (Reyes), con la fecha de Colombia.
// Fuera de esas fechas no se muestra nada. Para probarla en otra fecha: ?navidad=1
// La temporada 2026 se cerró antes, el 30 de diciembre: no vuelve a salir hasta REGRESA.
const REGRESA = new Date('2027-12-01T00:00:00-05:00');

function enTemporada() {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('navidad') === '1') {
    return true;
  }
  if (new Date() < REGRESA) return false;
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());
  const mes = Number(partes.find((p) => p.type === 'month')?.value);
  const dia = Number(partes.find((p) => p.type === 'day')?.value);
  return mes === 12 || (mes === 1 && dia <= 6);
}

const CLAVE_HUELLITAS = 'ps-navidad-huellitas-off';

const esNavidad = ref(enTemporada());
const huellitasApagadas = ref(
  typeof localStorage !== 'undefined' && localStorage.getItem(CLAVE_HUELLITAS) === '1'
);

export function useNavidad() {
  function apagarHuellitas() {
    huellitasApagadas.value = true;
    try { localStorage.setItem(CLAVE_HUELLITAS, '1'); } catch { /* modo privado */ }
  }
  return { esNavidad, huellitasApagadas, apagarHuellitas };
}
