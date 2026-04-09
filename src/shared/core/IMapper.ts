export interface IMapper<TEntity, TResponseDTO> {
  toDTO(entity: TEntity): TResponseDTO;
  toPersistence?(dto: Partial<TResponseDTO>): Partial<TEntity>;
}