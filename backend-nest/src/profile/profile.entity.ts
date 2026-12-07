import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('profile')
export class Profile {
  @PrimaryColumn({ type: 'smallint' })
  id: number = 1;

  @Column({ length: 50, default: '' })
  name: string;

  @Column({ name: 'major_class', length: 100, default: '' })
  majorClass: string;

  @Column({ length: 150, default: '' })
  direction: string;

  @Column({ type: 'text' })
  intro: string;

  @Column({ length: 200, default: '' })
  motto: string;

  @Column({ length: 100, default: '' })
  email: string;

  @Column({ length: 200, default: '' })
  github: string;

  @Column({ name: 'avatar_url', type: 'text' })
  avatarUrl: string;

  @Column({ name: 'photo_url', type: 'text' })
  photoUrl: string;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
