import { Hashtag } from 'src/hashtag/hashtag.entity';
import { User } from 'src/users/user.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  //   JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Tweet {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'text',
    nullable: false,
  })
  text!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  image?: string;

  @ManyToOne(() => User, (user) => user.tweets, { eager: true })
  // @JoinColumn() No Need to use @JoinColumn here because the foreign key column will be automatically created in the Tweet table, referencing the User table when we use manytoone relationship.
  user!: User;

  @ManyToMany(() => Hashtag, { eager: true })
  @JoinTable() // This decorator is used to create a join table for the many-to-many relationship between Tweet and Hashtag. It will automatically create a join table with the default name "tweet_hashtags" and foreign key columns referencing both the Tweet and Hashtag tables.
  hashtags!: Hashtag[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt!: Date;
}
