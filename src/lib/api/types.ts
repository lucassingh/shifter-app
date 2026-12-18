/**
 * Contrato de la API. La API simulada (src/mocks) y la real deben respetarlo;
 * los componentes solo dependen de estos tipos.
 */

export type Paginated<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type Notification = {
  id: string;
  title: string;
  description: string;
  /** Fecha y hora ISO. */
  createdAt: string;
  read: boolean;
};

export type ApiErrorBody = {
  error: { status: number; message: string };
};

export * from "./plataforma-types";
export * from "./turnero-types";
