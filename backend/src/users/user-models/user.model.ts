import { Column, DataType, DefaultScope, Model, Table } from 'sequelize-typescript';
import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';

import { UserRole } from '../enums/user-role.enum.js';

@DefaultScope(() => ({ attributes: { exclude: ['passwordHash'] } }))
@Table({ tableName: 'users', updatedAt: false, underscored: true })
export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  @Column({ type: DataType.UUID, primaryKey: true, defaultValue: DataType.UUIDV4 })
  declare id: CreationOptional<string>;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(254), allowNull: false, unique: true })
  declare email: string;

  @Column({ type: DataType.STRING(10), allowNull: false, defaultValue: UserRole.USER, validate: { isIn: [Object.values(UserRole)] } })
  declare role: CreationOptional<UserRole>;

  @Column({ type: DataType.STRING(60), allowNull: false, field: 'password_hash' })
  declare passwordHash: string;

  @Column({ type: DataType.DATE, field: 'created_at' })
  declare createdAt: CreationOptional<Date>;
}
