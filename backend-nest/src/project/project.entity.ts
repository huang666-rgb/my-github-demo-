import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('project')
export class Project {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'description', length: 500, default: '' })
  desc: string;

  @Column({ length: 500, default: '' })
  link: string;

  @Column({ type: 'text' })
  image: string;

  @Column({ type: 'json' })
  tech: string[];

  @Column({ type: 'json' })
  highlights: string[];

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;
}
