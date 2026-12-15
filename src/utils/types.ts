// src/types.ts
export type ItemVenta = {
  id: number;
  nombre: string;
  codigo: string;
  precioVenta: number;
  cantidad: number;
  stock: number;
  [clave: string]: any;
};
export type Producto = {
  id: number;
  nombre: string;
  codigo: string;
  precioVenta: number;
  stock: number;
};