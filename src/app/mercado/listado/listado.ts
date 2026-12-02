import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { UMBRAL_REPONER } from '../producto';

// T09: listado de groceries leído con httpResource (en el servicio).
// El componente solo inyecta MercadoService.
@Component({
  selector: 'app-mercado-listado',
  imports: [RouterLink],
  templateUrl: './listado.html',
  styleUrl: '../mercado.css',
})
export class MercadoListado {
  protected servicio = inject(MercadoService);
  protected readonly umbral = UMBRAL_REPONER;
}
