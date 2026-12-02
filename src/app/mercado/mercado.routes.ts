import { Routes } from '@angular/router';
import { MercadoListado } from './listado/listado';
import { MercadoBusqueda } from './busqueda/busqueda';
import { MercadoDetalle } from './detalle/detalle';

// T09: rutas hijas de /mercado, cargadas con loadChildren desde app.routes.ts.
// 'buscar' va antes que ':id' para que no se lea como un id.
export const MERCADO_ROUTES: Routes = [
  { path: '', component: MercadoListado, title: 'Mercado · Mesa de ayuda TI' },
  { path: 'buscar', component: MercadoBusqueda, title: 'Buscar en el mercado · Mesa de ayuda TI' },
  { path: ':id', component: MercadoDetalle, title: 'Producto · Mesa de ayuda TI' },
];
