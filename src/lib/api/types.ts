/**
 * Contrato de la API. La API simulada (src/mocks) y la real deben respetarlo;
 * los componentes solo dependen de estos tipos.
 */

export type MetricFormat = "number" | "percent";

export type DashboardStat = {
  id: string;
  label: string;
  /** Los porcentajes vienen como fracción: 0.032 = 3,2 %. */
  value: number;
  format: MetricFormat;
  delta?: {
    value: number;
    /** percent: fracción · points: puntos porcentuales · number: absoluto. */
    unit: "percent" | "points" | "number";
    period: string;
    /** Si el cambio es bueno para el negocio (define el color). */
    positive: boolean;
  };
  hint?: string;
};

export type ActivityPoint = {
  /** Fecha ISO (YYYY-MM-DD). */
  date: string;
  value: number;
};

export type ChannelShare = {
  id: string;
  label: string;
  value: number;
};

export type RecordStatus = "active" | "review" | "paused" | "done";

export type RecordItem = {
  id: string;
  name: string;
  category: string;
  status: RecordStatus;
  owner: string;
  /** Fecha y hora ISO. */
  updatedAt: string;
};

export type RecordsQuery = {
  q?: string;
  status?: RecordStatus;
  page?: number;
  pageSize?: number;
};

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

export * from "./turnero-types";
