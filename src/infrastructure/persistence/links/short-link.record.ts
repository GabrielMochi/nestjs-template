import { Column, Entity, PrimaryColumn } from 'typeorm';

/** The `short_links` table. Only the repository uses it; everything else uses `ShortLink`. */
@Entity('short_links')
export class ShortLinkRecord {
  @PrimaryColumn({ type: 'varchar', length: 32 })
  alias!: string;

  @Column({ name: 'target_url', type: 'text' })
  targetUrl!: string;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;
}
