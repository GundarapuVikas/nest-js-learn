import { User } from 'src/users/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Profile {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 100,
  })
  firstName!: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 100,
  })
  lastName!: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 10,
  })
  gender?: string;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  dateOfBirth!: Date;

  @Column({
    type: 'text',
    nullable: true,
  })
  bio!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  profileImage!: string;

  @OneToOne(() => User, (user) => user.profile, {
    onDelete: 'CASCADE', // This option specifies that when a User is deleted, the associated Profile will also be deleted automatically. It ensures that there are no orphaned profiles in the database when a user is removed.
  }) // 2nd parameter is optional, it is used to specify the inverse side of the relationship, in this case, it indicates that the User entity has a one-to-one relationship with the Profile entity, and the profile field in the User entity is the inverse side of the relationship, this way we can access the user from the profile and vice versa (bidirectional relationship)
  @JoinColumn() // JoinColumn decorator is used to specify that this side of the relationship will own the foreign key column in the database. It indicates that the User entity has a one-to-one relationship with the User entity, and the foreign key will be stored in the Profile table.
  user?: User;
}
