import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { Product } from '../../products/product-models/product.model.js';
import { Order } from './order.model.js';

@Table({ tableName: 'order_items', schema: 'public', underscored: true, timestamps: false })
export class OrderItem extends Model<InferAttributes<OrderItem>, InferCreationAttributes<OrderItem>> {
  @Column({ type: DataType.UUID, primaryKey: true, defaultValue: DataType.UUIDV4 })
  declare id: CreationOptional<string>;

  @ForeignKey(() => Order)
  @Column({ type: DataType.UUID, allowNull: false })
  declare orderId: string;

  @ForeignKey(() => Product)
  @Column({ type: DataType.UUID, allowNull: true })
  declare productId: string | null;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(2048), allowNull: true })
  declare imageUrl: string | null;

  @Column({ type: DataType.INTEGER, allowNull: false, validate: { min: 1 } })
  declare quantity: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare unitPrice: string;

  @BelongsTo(() => Order, { onDelete: 'CASCADE' })
  declare order?: NonAttribute<Order>;

  @BelongsTo(() => Product, { onDelete: 'SET NULL' })
  declare product?: NonAttribute<Product>;
}
