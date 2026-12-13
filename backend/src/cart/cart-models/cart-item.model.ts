import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { Cart } from './cart.model.js';
import { Product } from '../../products/product-models/product.model.js';

@Table({ tableName: 'cart_items', schema: 'public', underscored: true, timestamps: false,
  indexes: [{ unique: true, fields: ['cart_id', 'product_id'] }] })
export class CartItem extends Model<InferAttributes<CartItem>, InferCreationAttributes<CartItem>> {
  @Column({ type: DataType.UUID, primaryKey: true, defaultValue: DataType.UUIDV4 })
  declare id: CreationOptional<string>;

  @ForeignKey(() => Cart)
  @Column({ type: DataType.UUID, allowNull: false })
  declare cartId: string;

  @ForeignKey(() => Product)
  @Column({ type: DataType.UUID, allowNull: false })
  declare productId: string;

  @Column({ type: DataType.INTEGER, allowNull: false, validate: { min: 1 } })
  declare quantity: number;

  @BelongsTo(() => Cart, { onDelete: 'CASCADE' })
  declare cart?: NonAttribute<Cart>;

  @BelongsTo(() => Product, { onDelete: 'CASCADE' })
  declare product?: NonAttribute<Product>;
}
