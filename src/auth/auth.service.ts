import {
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as config from '@nestjs/config';
import { UsersService } from 'src/users/users.service';
import authConfig from './config/auth.config';
import { CreateUserDto } from 'src/users/dtos/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { HashingProvider } from './provider/hashing.provider';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,

    @Inject(authConfig.KEY)
    private readonly authConfiguration: config.ConfigType<typeof authConfig>,

    private readonly hashingProvider: HashingProvider,
  ) {}

  isAuthenticated: boolean = false;

  public async login(loginDto: LoginDto) {
    // Find the user with username
    const user = await this.usersService.findUserByUsername(loginDto.username);

    // If user is available, compare the password with the hashed password stored in the database
    let isEqual = false;
    isEqual = await this.hashingProvider.comparePassword(
      loginDto.password,
      user.password,
    );

    if (!isEqual) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return {
      data: user,
      success: true,
      message: 'User logged in successfully',
    };
  }

  public async signup(createUserDto: CreateUserDto) {
    return await this.usersService.createUser(createUserDto);
  }
}
