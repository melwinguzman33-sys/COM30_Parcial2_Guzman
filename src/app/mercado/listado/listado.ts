import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { UMBRAL_REPONER } from '../producto';

type Aviso = { tipo: 'ok' | 'error'; texto: string } | null;

// T09: listado de groceries leído con httpResource (en el servicio) y escrituras
// POST / PATCH / DELETE. El componente solo inyecta MercadoService.
@Component({
  selector: 'app-mercado-listado',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './listado.html',
  styleUrl: '../mercado.css',
})
export class MercadoListado {
  protected servicio = inject(MercadoService);
  protected readonly umbral = UMBRAL_REPONER;

  /** Mensaje de la última escritura (status y respuesta resumida). */
  protected readonly aviso = signal<Aviso>(null);
  /** Id de la fila con una petición en curso (deshabilita sus botones). */
  protected readonly ocupado = signal<number | 'alta' | null>(null);

  protected readonly alta = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    stock: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
  });

  crear(): void {
    if (this.alta.invalid) return;
    const { title, price, stock } = this.alta.getRawValue();
    this.ocupado.set('alta');
    this.servicio.crear({ title: title.trim(), price: price!, stock: stock! }).subscribe({
      next: p => {
        this.ocupado.set(null);
        this.aviso.set({ tipo: 'ok', texto: `POST 201: «${p.title}» creado con id ${p.id}.` });
        this.alta.reset();
      },
      error: (e: Error) => this.fallo(e),
    });
  }

  cambiarStock(id: number, valor: string): void {
    const stock = Number(valor);
    if (!Number.isInteger(stock) || stock < 0) {
      this.aviso.set({ tipo: 'error', texto: 'El stock debe ser un entero mayor o igual a 0.' });
      return;
    }
    this.ocupado.set(id);
    this.servicio.cambiar(id, { stock }).subscribe({
      next: p => {
        this.ocupado.set(null);
        this.aviso.set({ tipo: 'ok', texto: `PATCH 200: «${p.title}» (id ${p.id}) ahora tiene stock ${p.stock}.` });
      },
      error: (e: Error) => this.fallo(e),
    });
  }

  eliminar(id: number): void {
    this.ocupado.set(id);
    this.servicio.eliminar(id).subscribe({
      next: r => {
        this.ocupado.set(null);
        this.aviso.set({ tipo: 'ok', texto: `DELETE 200: «${r.title}» (id ${r.id}) isDeleted: ${r.isDeleted}.` });
      },
      error: (e: Error) => this.fallo(e),
    });
  }

  private fallo(e: Error): void {
    this.ocupado.set(null);
    this.aviso.set({ tipo: 'error', texto: e.message });
  }
}
