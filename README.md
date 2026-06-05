# Dashboard de Control de Maquinaria Pesada

Proyecto HTML/CSS/JS listo para publicar en GitHub Pages.

## Módulos incluidos

- Login demo por roles:
  - Administrador: `admin / 123456`
  - Supervisor: `supervisor / 123456`
  - Operario: `operario / 123456`
- Dashboard gráfico:
  - Horas programadas
  - Horas efectivas
  - Costo diario
  - Margen estimado
  - Producción por máquina
  - Avance por partida
  - Alertas de parada o riesgo de pérdida
- Registro diario:
  - Máquina
  - Partida
  - Frente de trabajo
  - Hora inicio / fin
  - Almuerzo
  - Paradas
  - Motivo de parada
  - Producción ejecutada
- Maquinaria:
  - Tipo
  - Operador
  - Proveedor
  - Tarifa por hora
- Reportes:
  - Ingresos acumulados
  - Costos acumulados
  - Margen acumulado
  - Horas muertas
  - Avance físico por partida

## Roles sugeridos

### Administrador
Puede ver todo, modificar configuración, revisar costos, reportes y usuarios.

### Supervisor
Puede registrar producción diaria, paradas, evidencias y observaciones.

### Operario
Puede ver información asignada o, en una siguiente versión, registrar inicio/fin de jornada desde su celular.

## Estructura

```txt
obra-maquinaria-dashboard/
├── index.html
├── dashboard.html
├── registros.html
├── maquinaria.html
├── reportes.html
├── data/
│   └── demo-data.js
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── app.js
    └── img/
```

## Publicar en GitHub Pages

1. Crear un repositorio en GitHub.
2. Subir todos los archivos.
3. Ir a Settings > Pages.
4. En Source seleccionar Deploy from a branch.
5. Seleccionar branch `main` y carpeta `/root`.
6. Guardar.
