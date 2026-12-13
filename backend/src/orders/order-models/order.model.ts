import { BelongsTo, Column, DataType, ForeignKey, HasMany, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { User } from '../../users/user-models/user.model.js';
import { OrderItem } from './order-item.model.js';
import { OrderStatus } from '../enums/order-status.enum.js';

@Table({ tableName: 'orders', schema: 'public', underscored: true, updatedAt: false })
export class Order extends Model<InferAttributes<Order>, InferCreationAttributes<Order>> {
  @Column({ type: DataType.UUID, primaryKey: true, defaultValue: DataType.UUIDV4 })
  declare id: CreationOptional<string>;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  declare userId: string;

  @Column({ type: DataType.DECIMAL(30, 2), allowNull: false })
  declare totalAmount: string;

  @Column({ type: DataType.STRING(20), allowNull: false, defaultValue: OrderStatus.PLACED })
  declare status: CreationOptional<OrderStatus>;

  @Column({ type: DataType.STRING(1000), allowNull: false })
  declare shippingAddress: string;

  @BelongsTo(() => User, { onDelete: 'CASCADE' })
  declare user?: NonAttribute<User>;

  @HasMany(() => OrderItem)
  declare items?: NonAttribute<OrderItem[]>;

  declare createdAt: CreationOptional<Date>;
}
