import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { ListaProductos, Producto, UMBRAL_REPONER } from '../producto';

/** Estado de una lectura hecha con get + subscribe: lo escribe el componente a mano. */
interface Consulta {
  cargando: boolean;
  error: string;
  resultado: ListaProductos | null;
}

const INICIAL: Consulta = { cargando: false, error: '', resultado: null };

// T09: búsqueda (q) y orden (sortBy, order, limit). Los parámetros viajan con HttpParams
// desde MercadoService; aquí solo se manejan los estados.
@Component({
  selector: 'app-mercado-busqueda',
  imports: [RouterLink],
  templateUrl: './busqueda.html',
  styleUrl: '../mercado.css',
})
export class MercadoBusqueda {
  private servicio = inject(MercadoService);
  protected readonly umbral = UMBRAL_REPONER;

  protected readonly busqueda = signal<Consulta>(INICIAL);
  protected readonly orden = signal<Consulta>(INICIAL);
  protected readonly ultimaBusqueda = signal('');

  buscar(q: string): void {
    if (!q.trim()) return;
    this.ultimaBusqueda.set(q.trim());
    this.busqueda.set({ cargando: true, error: '', resultado: null });
    this.servicio.buscar(q).subscribe({
      next: r => this.busqueda.set({ cargando: false, error: '', resultado: r }),
      error: (e: Error) => this.busqueda.set({ cargando: false, error: e.message, resultado: null }),
    });
  }

  ordenar(sortBy: string, order: string, limit: string): void {
    this.orden.set({ cargando: true, error: '', resultado: null });
    this.servicio
      .ordenar(sortBy as keyof Producto, order as 'asc' | 'desc', Math.max(1, Number(limit) || 1))
      .subscribe({
        next: r => this.orden.set({ cargando: false, error: '', resultado: r }),
        error: (e: Error) => this.orden.set({ cargando: false, error: e.message, resultado: null }),
      });
  }
}
