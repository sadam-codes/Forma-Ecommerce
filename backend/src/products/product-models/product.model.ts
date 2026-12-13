import { Column, DataType, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';

@Table({ tableName: 'products', schema: 'public', underscored: true })
export class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
  @Column({ type: DataType.UUID, primaryKey: true, defaultValue: DataType.UUIDV4 })
  declare id: CreationOptional<string>;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare name: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare description: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false, validate: { min: 0 }, get() { return Number(this.getDataValue('price')); } })
  declare price: number;

  @Column({ type: DataType.STRING(2048), allowNull: true })
  declare imageUrl: CreationOptional<string | null>;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare category: string;

  @Column({ type: DataType.INTEGER, allowNull: false, validate: { min: 0 } })
  declare stock: number;

  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}
