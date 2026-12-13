import { Column, DataType, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';

@Table({ tableName: 'product_images', schema: 'public', timestamps: true, updatedAt: false })
export class ProductImage extends Model<InferAttributes<ProductImage>, InferCreationAttributes<ProductImage>> {
  @Column({ type: DataType.STRING(41), primaryKey: true })
  declare filename: string;

  @Column({ type: DataType.BLOB, allowNull: false })
  declare data: Buffer;

  declare createdAt: CreationOptional<Date>;
}
