export interface MenuResponse {
  id: string;
  title: string;
  description: string | null;
  customUrl: string | null;
  parentId: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuTreeResponse extends MenuResponse {
  children: MenuTreeResponse[];
}
