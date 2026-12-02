// T09: tipos de la API https://dummyjson.com (categoría groceries).
// Ninguna petición usa any: cada get/post/patch/delete declara su respuesta.

export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
}

/** Cuerpo del POST /products/add. */
export interface NuevoProducto {
  title: string;
  price: number;
  stock: number;
}

/** Cambios admitidos por el PATCH /products/:id. */
export type CambiosProducto = Partial<Pick<Producto, 'title' | 'price' | 'stock'>>;

/** Respuesta de los listados, la búsqueda y el orden. */
export interface ListaProductos {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}

/** Respuesta del DELETE /products/:id. */
export interface ProductoEliminado extends Producto {
  isDeleted: boolean;
  deletedOn: string;
}

/** Umbral de «Reponer»: la condición es estricta (stock < 10). */
export const UMBRAL_REPONER = 10;
