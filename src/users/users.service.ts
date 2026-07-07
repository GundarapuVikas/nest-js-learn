/* eslint-disable prettier/prettier */
import { BadRequestException, forwardRef, HttpException, HttpStatus, Inject, Injectable, RequestTimeoutException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto';
// import { UpdateUserDto } from './dtos/update-user.dto';
import { AuthService } from 'src/auth/auth.service';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Profile } from 'src/profile/profile.entity';
import { ConfigService } from '@nestjs/config';
import { HashingProvider } from '../auth/provider/hashing.provider';

@Injectable()
export class UsersService {
  constructor(
    // @InjectRepository(User) injects the TypeORM repository for the User entity, allowing database operations via userRepository
    // To inject User Repository, we need to include it in imports of userModule
    @InjectRepository(User) private readonly userRepository: Repository<User>,

    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,

    private readonly configService: ConfigService,

    @Inject(forwardRef(() => HashingProvider))
    private readonly hashingProvider: HashingProvider
  ) {}

  async getAllUsers() {
    const environment = this.configService.get<string>('ENV_MODE');
    console.log(`Current environment: ${environment}`);
    // This only fetches the user data, but not the profile data, because we have not specified any relations to be loaded, so we need to specify the relations to be loaded, so that we can fetch the profile data along with the user data
    // return this.userRepository.find();

    //Eager loading : means that when we fetch the user data, it will automatically fetch the related profile data as well, without us having to specify any relations to be loaded, this is done by setting the eager option to true in the OneToOne relationship in the User entity, so when we fetch the user data, it will automatically fetch the related profile data as well
    // 2 ways of implementing eager loading
    // 1. use relations option in the find method, this is called lazy loading, because we are specifying the relations to be loaded at the time of fetching the data, so it will only fetch the related data when we specify it, this is useful when we want to fetch only the user data without the related profile data, and we can fetch the related profile data only when we need it

    try {
      return await this.userRepository.find({
        relations: {
          profile: true,
        },
      });
    } catch (error) {
      // Here we try to generate db connection error, stopping postgres service and checking how we handle it.
      console.log('Error while fetching users:', error);
      if(error.code === 'ECONNREFUSED') {
        throw new RequestTimeoutException('Database connection refused. Please check your database server.',{
          description: "Couldn't connect to the database."
        });
      }
      // return error;
    }

    // Another way is to set the eager option to true in the OneToOne relationship in the User entity, this is called eager loading, because it will automatically fetch the related profile data when we fetch the user data, without us having to specify any relations to be loaded, this is useful when we always want to fetch the related profile data along with the user data, and we don't want to specify the relations to be loaded every time we fetch the user data
    // return this.userRepository.find();
  }

  public async createUser(userDto: CreateUserDto) {
    /*
    // Create a profile & Save
    const { profile: profileDto, ...userData } = userDto;

    userDto.profile = userDto.profile ?? {};
    const profileEntity = this.profileRepository.create(profileDto ?? {});
    const profile = await this.profileRepository.save(profileEntity);

    // Create user object
    const user = this.userRepository.create({ ...userData, profile });

    // Save the user object
    return await this.userRepository.save(user);
    */

    // We can simplify the above code by using cascade option in the User entity, this way we don't have to create and save the profile separately, when we save the user, it will automatically save the profile as well, we just need to make sure that the profile object is included in the user object when we create it, and we need to set cascade: true in the OneToOne relationship in the User entity, this way when we save the user, it will automatically save the profile as well
    // If there is no profile data in the userDto, we can just create a user without profile, and it will work fine, because the profile field in the User entity is optional, and the cascade option will only save the profile if there is profile data in the userDto, if there is no profile data, it will just save the user without profile, this way we can handle both cases with the same code
    try{
      const existingUser = await this.userRepository.findOne({
        where: [
          { username: userDto.username },
          { email: userDto.email },
        ],
      });
      if(existingUser) {
        throw new BadRequestException('Username or email already exists', {
          description: 'Please choose a different username or email.',
        });
      }
      userDto.profile = userDto.profile ?? {};
      const user = this.userRepository.create({ ...userDto, password: await this.hashingProvider.hashPassword(userDto.password) } as any);
      return await this.userRepository.save(user);
    }catch(error){
      if(error.code === "ECONNREFUSED"){
        throw new RequestTimeoutException('Database connection refused. Please check your database server.',{
          description: "Couldn't connect to the database."
        });
      }

      throw error; // rethrow the error if it's not a connection refused error or duplicate value error
    }
  }

  public async deleteUser(id: number) {
    await this.userRepository.delete(id);
    return { message: `User with id ${id} deleted successfully` };
  }

  public async findUserById(id: number) {
    // return await this.userRepository.findOneBy({ id });
    const user = await this.userRepository.findOneBy({ id });

    if(!user) throw new HttpException({
      status: HttpStatus.NOT_FOUND,
      error: `The user with ID ${id} was not found.`,
      table: 'users', // table name means the entity name in the database, which is used to identify the table where the user data is stored, this is useful for debugging purposes, so that we can easily identify which table the user data is stored in, and we can check if the table exists in the database or not
    }, HttpStatus.NOT_FOUND, {
      description: `The user with ID ${id} was not found in the database. Please check the ID and try again.`,
    });

    return user;
  }

  public async findUserByUsername(username: string) {
    let user: User | null = null;
    try {
      user = await this.userRepository.findOneBy({ username });
    } catch (error) {
      throw new RequestTimeoutException(error, {
        description: "User with given username could not be found!"
      });
    }

    if (!user) {
      throw new UnauthorizedException(`User with username ${username} does not exist.`);
    }
    return user;
  }

  /* Server memory example
  // @Inject and forwardRef is a way to resolve circular dependency, when two or more modules depend on each other, we can use forwardRef to tell NestJS to resolve the dependency lazily, only when it's needed, instead of at the time of application startup
  constructor(
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
  ) {}

  users = [
    {
      id: 1,
      name: 'Alice',
      email: 'alice@example.com',
      gender: 'female',
      isMarried: false,
      password: 'test1234',
    },
    {
      id: 2,
      name: 'Bob',
      email: 'bob@example.com',
      gender: 'male',
      isMarried: true,
      password: 'test1234',
    },
    {
      id: 3,
      name: 'Charlie',
      email: 'charlie@example.com',
      gender: 'male',
      isMarried: false,
      password: 'test1234',
    },
    {
      id: 4,
      name: 'Diana',
      email: 'diana@example.com',
      gender: 'female',
      isMarried: true,
      password: 'test1234',
    },
    {
      id: 5,
      name: 'Eve',
      email: 'eve@example.com',
      gender: 'female',
      isMarried: false,
      password: 'test1234',
    },
  ];

  getAllUsers() {
    return this.users;
  }

  getUserById(id: number) {
    return this.users.find((user) => user.id === id);
  }

  createUser(user: CreateUserDto) {
    const newUser = {
      id: this.users.length + 1,
      ...user,
      gender: user.gender || 'not specified',
    };
    // this.users.push(newUser);
    return newUser;
  }

  updateUser(id: number, user: UpdateUserDto) {
    const existingUser = this.getUserById(id);
    if (existingUser) {
      Object.assign(
        existingUser,
        Object.fromEntries(
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          Object.entries(user).filter(([__, value]) => value !== undefined),
        ),
      );
    }
    return existingUser;
  }

  deleteUser(id: number) {
    const index = this.users.findIndex((user) => user.id === id);
    if (index !== -1) {
      this.users.splice(index, 1);
      return true;
    }
    return false;
  }
  */
}
