import { forwardRef, Inject, Injectable } from '@nestjs/common';
import * as config from '@nestjs/config';
import { UsersService } from 'src/users/users.service';
import authConfig from './config/auth.config';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,

    @Inject(authConfig.KEY)
    private readonly authConfiguration: config.ConfigType<typeof authConfig>,
  ) {}

  isAuthenticated: boolean = false;

  login(email: string, password: string) {
    // const user = this.usersService
    //   .getAllUsers()
    //   .find((user) => user.email === email && user.password === password);
    // if (!user) {
    //   return { message: 'Invalid email or password' };
    // }
    // this.isAuthenticated = true;
    // return { message: 'Login successful', user };

    return 'This is a login service, we can login by email and password, but we need to implement it in the controller and service';
  }
}
