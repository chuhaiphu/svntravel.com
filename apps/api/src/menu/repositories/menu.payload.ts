export interface MenuPayload {
  id: string;
  title: string;
  description: string | null;
  customUrl: string | null;
  parentId: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}
