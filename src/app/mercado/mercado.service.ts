import { Injectable, computed, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams, httpResource } from '@angular/common/http';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import {
  CambiosProducto,
  ListaProductos,
  NuevoProducto,
  Producto,
  ProductoEliminado,
  UMBRAL_REPONER,
} from './producto';

// T09: URL base en una constante; ningún componente la repite.
export const API = 'https://dummyjson.com';
const CATEGORIA = 'groceries';
const CAMPOS = 'title,price,stock';

/** Traduce un HttpErrorResponse a un texto legible para el usuario. */
export function mensajeDe(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) {
    return e instanceof Error ? e.message : 'Error inesperado.';
  }
  const delServidor = (e.error as { message?: string } | null)?.message;
  if (e.status === 0) {
    return 'Sin conexión: no se pudo contactar la API (status 0). Revise su red e intente de nuevo.';
  }
  if (e.status === 404) {
    return `No encontrado (404): ${delServidor ?? 'el recurso no existe.'}`;
  }
  if (e.status >= 500) {
    return `El servidor falló (${e.status}). Intente más tarde.`;
  }
  return `Error ${e.status}: ${delServidor ?? e.statusText}`;
}

/** catchError común: convierte el error HTTP en un Error con mensaje legible. */
function manejar(e: HttpErrorResponse): Observable<never> {
  return throwError(() => new Error(mensajeDe(e)));
}

/** Deja solo los campos de Producto (el PATCH y el GET por id devuelven el registro completo). */
function soloProducto(p: Producto): Producto {
  return { id: p.id, title: p.title, price: p.price, stock: p.stock };
}

// T09: MercadoService es la única puerta a la API. Los componentes inyectan este
// servicio y nunca HttpClient.
@Injectable({ providedIn: 'root' })
export class MercadoService {
  private http = inject(HttpClient);

  // ---- Lectura con httpResource: estados isLoading(), error(), hasValue() ----
  readonly listado = httpResource<ListaProductos>(() => ({
    url: `${API}/products/category/${CATEGORIA}`,
    params: { limit: 0, select: CAMPOS },
  }));

  /** Estado local: lo que muestra la aplicación (respuesta del servidor + escrituras). */
  readonly productos = computed<Producto[]>(() =>
    this.listado.hasValue() ? this.listado.value().products : [],
  );

  /** Contador «Reponer»: stock estrictamente menor que 10. */
  readonly reponer = computed(() => this.productos().filter(p => p.stock < UMBRAL_REPONER).length);

  /** Mensaje del error del listado, con el mismo texto que el resto del servicio. */
  readonly errorListado = computed(() => {
    const e = this.listado.error();
    return e ? mensajeDe(e) : '';
  });

  // ---- Lecturas con get tipado ----
  buscar(q: string): Observable<ListaProductos> {
    const params = new HttpParams().set('q', q.trim()).set('select', CAMPOS).set('limit', 0);
    return this.http
      .get<ListaProductos>(`${API}/products/search`, { params })
      .pipe(catchError(manejar));
  }

  ordenar(sortBy: keyof Producto, order: 'asc' | 'desc', limit: number): Observable<ListaProductos> {
    const params = new HttpParams()
      .set('sortBy', sortBy)
      .set('order', order)
      .set('limit', limit)
      .set('select', CAMPOS);
    return this.http
      .get<ListaProductos>(`${API}/products/category/${CATEGORIA}`, { params })
      .pipe(catchError(manejar));
  }

  porId(id: number): Observable<Producto> {
    return this.http
      .get<Producto>(`${API}/products/${id}`)
      .pipe(map(soloProducto), catchError(manejar));
  }

  // ---- Escrituras: la API las simula, así que el estado local se actualiza con la respuesta ----
  crear(p: NuevoProducto): Observable<Producto> {
    return this.http
      .post<Producto>(`${API}/products/add`, { ...p, category: CATEGORIA })
      .pipe(
        map(soloProducto),
        tap(creado => this.editarLocal(lista => [...lista, creado])),
        catchError(manejar),
      );
  }

  cambiar(id: number, cambios: CambiosProducto): Observable<Producto> {
    return this.http
      .patch<Producto>(`${API}/products/${id}`, cambios)
      .pipe(
        map(soloProducto),
        tap(nuevo => this.editarLocal(lista => lista.map(p => (p.id === nuevo.id ? nuevo : p)))),
        catchError(manejar),
      );
  }

  eliminar(id: number): Observable<ProductoEliminado> {
    return this.http
      .delete<ProductoEliminado>(`${API}/products/${id}`)
      .pipe(
        tap(r => {
          if (r.isDeleted) this.editarLocal(lista => lista.filter(p => p.id !== r.id));
        }),
        catchError(manejar),
      );
  }

  /** Escribe sobre el valor del httpResource (queda en estado 'local' hasta un reload). */
  private editarLocal(f: (lista: Producto[]) => Producto[]): void {
    this.listado.value.update(v => {
      if (!v) return v;
      const products = f(v.products);
      return { ...v, products, total: products.length };
    });
  }
}
