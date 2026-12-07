import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('skill')
export class Skill {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 16, default: 'tech' })
  type: string;

  @Column({ length: 100 })
  text: string;

  @Column({ length: 1000, default: '' })
  detail: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;
}
