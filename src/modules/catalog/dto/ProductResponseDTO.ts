export interface ProductResponseDTO {
  id: number;
  name: string;
  shortDescription?: string;
  fullDescription?: string;
  price: number;
  categoryId: number;
  categoryName?: string;
  imageUrl?: string;
  isActive: boolean;
  minimumQuantity: number;
  readyStock: number;
}