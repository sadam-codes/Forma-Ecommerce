import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { User } from '../../users/user-models/user.model.js';

@Table({ tableName: 'carts', schema: 'public', underscored: true, updatedAt: false })
export class Cart extends Model<InferAttributes<Cart>, InferCreationAttributes<Cart>> {
  @Column({ type: DataType.UUID, primaryKey: true, defaultValue: DataType.UUIDV4 })
  declare id: CreationOptional<string>;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false, unique: true })
  declare userId: string;

  @BelongsTo(() => User, { onDelete: 'CASCADE' })
  declare user?: NonAttribute<User>;

  declare createdAt: CreationOptional<Date>;
}
