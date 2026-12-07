import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

// DATE 列读出后转成 'YYYY-MM-DD' 字符串，与 Spring 的 LocalDate 输出一致
const dateTransformer = {
  to: (v: string | Date | null | undefined) => v,
  from: (v: Date | string | null | undefined) => {
    if (v === null || v === undefined) return v;
    if (typeof v === 'string') return v.slice(0, 10);
    const y = v.getFullYear();
    const m = String(v.getMonth() + 1).padStart(2, '0');
    const d = String(v.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },
};

@Entity('article')
export class Article {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 500, default: '' })
  summary: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ length: 50, default: '随笔' })
  tag: string;

  @Column({ name: 'publish_date', type: 'date', transformer: dateTransformer })
  date: string;

  @Column({ name: 'read_time', type: 'int', default: 1 })
  readTime: number;

  @Column({ length: 16, default: 'published' })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
