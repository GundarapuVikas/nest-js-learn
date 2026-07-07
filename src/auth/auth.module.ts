import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { ConfigModule } from '@nestjs/config';
import { HashingProvider } from './provider/hashing.provider';
import { BcryptProvider } from './provider/bcrypt.provider';
import authConfig from './config/auth.config';

@Module({
  // auth config is only available in auth module - called partial env registration
  imports: [forwardRef(() => UsersModule), ConfigModule.forFeature(authConfig)],
  controllers: [AuthController],
  // We cant add HasingProvider in the providers array because it is an abstract class and we cannot instantiate it. So we will add BcryptProvider which implements HashingProvider
  // providers: [AuthService, HashingProvider, BcryptProvider],
  providers: [
    AuthService,
    {
      provide: HashingProvider,
      useClass: BcryptProvider,
    },
  ],
  exports: [AuthService, HashingProvider], // export HashingProvider so that it can be used in other modules, like UsersModule
})
export class AuthModule {}
