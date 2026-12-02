import { Component, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { MercadoService } from '../mercado.service';
import { Producto, UMBRAL_REPONER } from '../producto';

// T09: detalle /mercado/:id con get tipado (porId) + subscribe.
// Se eligió get + subscribe y no httpResource para que el error pase por el catchError
// del servicio (mensajeDe) y el 404 llegue como texto legible dentro de la tarjeta.
@Component({
  selector: 'app-mercado-detalle',
  imports: [RouterLink],
  templateUrl: './detalle.html',
  styleUrl: '../mercado.css',
})
export class MercadoDetalle {
  private servicio = inject(MercadoService);
  protected readonly umbral = UMBRAL_REPONER;

  /** Parámetro :id entregado por withComponentInputBinding. */
  readonly id = input.required<string>();

  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly producto = signal<Producto | null>(null);

  constructor() {
    // switchMap: si el :id cambia sin salir del componente, se cancela la petición anterior.
    toObservable(this.id)
      .pipe(
        tap(() => {
          this.cargando.set(true);
          this.error.set('');
          this.producto.set(null);
        }),
        switchMap(id =>
          this.servicio.porId(Number(id)).pipe(
            catchError((e: Error) => {
              this.error.set(e.message);
              this.cargando.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(p => {
        this.producto.set(p);
        this.cargando.set(false);
      });
  }
}
