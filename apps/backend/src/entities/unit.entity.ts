import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Tenant } from './tenant.entity';

@Entity('master_booking_unit')
@Index('idx_units_tenant', ['tenantId'])
@Index('idx_units_slug', ['slug'])
export class Unit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'id_tenant' })
  tenantId: string;

  @ManyToOne(() => Tenant)
  @JoinColumn({ name: 'id_tenant' })
  tenant: Tenant;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'citext', unique: true })
  slug: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ name: 'postal_code', nullable: true })
  postalCode: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'citext', nullable: true })
  email: string;

  @Column({ length: 50, nullable: true })
  timezone: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
