const DEMO_USERS = [
  { username: "admin", password: "123456", name: "Administrador", role: "admin" },
  { username: "supervisor", password: "123456", name: "Supervisor de Obra", role: "supervisor" },
  { username: "operario", password: "123456", name: "Operario", role: "operario" }
];

const DEFAULT_MACHINES = [
  { id: "RET-01", name: "Retroexcavadora 01", type: "Retroexcavadora", icon: "🚜", operator: "Juan Pérez", supplier: "Proveedor A", rate: 180, status: "Activa" },
  { id: "RET-02", name: "Retroexcavadora 02", type: "Retroexcavadora", icon: "🚜", operator: "Carlos Quispe", supplier: "Proveedor A", rate: 180, status: "Activa" },
  { id: "CAR-01", name: "Cargador frontal 01", type: "Cargador frontal", icon: "🏗️", operator: "Luis Mamani", supplier: "Proveedor B", rate: 200, status: "Activa" },
  { id: "ROD-01", name: "Rodillo compactador 01", type: "Rodillo", icon: "🛞", operator: "Miguel Soto", supplier: "Proveedor C", rate: 150, status: "Activa" },
  { id: "MOT-01", name: "Motoniveladora 01", type: "Motoniveladora", icon: "⚙️", operator: "Pedro Flores", supplier: "Proveedor D", rate: 230, status: "Activa" },
  { id: "VOL-01", name: "Volquete 01", type: "Volquete", icon: "🚚", operator: "Raúl Huamán", supplier: "Proveedor E", rate: 120, status: "Activa" },
  { id: "VOL-02", name: "Volquete 02", type: "Volquete", icon: "🚚", operator: "Edwin Rojas", supplier: "Proveedor E", rate: 120, status: "Activa" }
];

const DEFAULT_PARTIDAS = [
  { id: "P-001", name: "Limpieza de terreno", unit: "m²", total: 80000, price: 1.50 },
  { id: "P-002", name: "Movimiento de tierra", unit: "m³", total: 25000, price: 7.00 },
  { id: "P-003", name: "Nivelación de vías", unit: "m²", total: 12000, price: 2.80 },
  { id: "P-004", name: "Compactación", unit: "m²", total: 12000, price: 2.20 },
  { id: "P-005", name: "Preparación de veredas", unit: "m²", total: 8500, price: 5.50 },
  { id: "P-006", name: "Eliminación de material", unit: "m³", total: 3500, price: 9.00 }
];

const DEFAULT_RECORDS = [
  { date: "2026-06-04", machineId: "RET-01", partidaId: "P-001", frente: "Manzana A - Calle 1", start: "08:00", end: "16:30", lunch: 30, stoppage: 35, reason: "Espera de volquete", production: 1450, notes: "Limpieza y retiro de material superficial." },
  { date: "2026-06-04", machineId: "RET-02", partidaId: "P-001", frente: "Manzana B - Calle 3", start: "08:15", end: "16:30", lunch: 30, stoppage: 80, reason: "Frente no liberado", production: 950, notes: "Zona con interferencias." },
  { date: "2026-06-04", machineId: "CAR-01", partidaId: "P-002", frente: "Cantera interna", start: "08:00", end: "16:30", lunch: 30, stoppage: 25, reason: "Combustible", production: 480, notes: "Carguío a volquetes." },
  { date: "2026-06-04", machineId: "ROD-01", partidaId: "P-004", frente: "Vía principal", start: "08:00", end: "16:30", lunch: 30, stoppage: 10, reason: "", production: 2200, notes: "Compactación de base." },
  { date: "2026-06-04", machineId: "MOT-01", partidaId: "P-003", frente: "Vía principal", start: "08:00", end: "16:30", lunch: 30, stoppage: 45, reason: "Topografía", production: 1800, notes: "Nivelación inicial." },
  { date: "2026-06-04", machineId: "VOL-01", partidaId: "P-006", frente: "Salida norte", start: "08:00", end: "16:30", lunch: 30, stoppage: 20, reason: "", production: 120, notes: "8 viajes de 15 m³." },
  { date: "2026-06-04", machineId: "VOL-02", partidaId: "P-006", frente: "Salida norte", start: "08:00", end: "16:30", lunch: 30, stoppage: 60, reason: "Espera de carga", production: 90, notes: "6 viajes de 15 m³." }
];
