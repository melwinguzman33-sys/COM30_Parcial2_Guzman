import { Routes } from '@angular/router';
import { MercadoListado } from './listado/listado';

// T09: rutas hijas de /mercado, cargadas con loadChildren desde app.routes.ts.
export const MERCADO_ROUTES: Routes = [
  { path: '', component: MercadoListado, title: 'Mercado · Mesa de ayuda TI' },
];
