import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TweetModule } from './tweet/tweet.module';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { User } from './users/user.entity';
import { ProfileModule } from './profile/profile.module';
import { HashtagModule } from './hashtag/hashtag.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PaginationModule } from './common/pagination/pagination.module';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';

@Module({
  imports: [
    UsersModule,
    TweetModule,
    AuthModule,
    // ConfigModule.forRoot() loads environment variables from a .env file into process.env, making them accessible throughout the application, and isGlobal: true makes the configuration available globally across all modules without needing to import ConfigModule in each module.
    ConfigModule.forRoot({
      isGlobal: true, // makes the configuration available globally across all modules without needing to import ConfigModule in each module
      // If env file is created in root folder, no need to specify envFilePath, ConfigModule will automatically look for a .env file in the root directory of the project, and load the environment variables from it into process.env, making them accessible throughout the application. However, if you want to specify a different path for the .env file, you can use the envFilePath option to provide the path to the .env file, allowing you to define environment variables in a separate file for better organization and security.
      envFilePath: '.env', // specifies the path to the .env file, allowing you to define environment variables in a separate file for better organization and security
      load: [appConfig, databaseConfig], //  loads the configuration from the appConfig function, allowing you to define custom configuration settings for your application
    }),
    // Synchronous way of connection
    /**
     * Syncrhonous connection establishes a direct immediate link between application and db,
     * when your code requests data, the execution halts until the db responds, this can lead to performance issues if db is slow or under heavy load, as it can block the main thread and make the application unresponsive, especially in high traffic scenarios
     */
    /*
    TypeOrmModule.forRoot({
      // Common TypeORM configuration options - see documentation
      type: 'postgres',
      entities: [],
      synchronize: true,

      // Database specific option
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'Abcd@123',
      database: 'nestjs',
    }),
    */
    /** Asynchronous way of connection
     * this connections utilize promises or async awaut
     * you code can continue executing other tasks while db query is running in the background. improves application responsiveness and prevent blocking.
     * ideal for large applications.
     */
    // TypeOrmModule.forRootAsync({
    //   // Imports: allows you to import other modules that might be needed for the configuration, such as a ConfigModule for environment variables or a custom DatabaseConfigModule that provides database settings.
    //   imports: [ConfigModule],
    //   // Inject: allows you to inject dependencies into the factory function, such as a ConfigService to access environment variables or a custom DatabaseConfigService that provides database settings.
    //   inject: [ConfigService],
    //   useFactory: (configService: ConfigService) => ({
    //     type: 'postgres',
    //     // TypeORM and NestJS know if we add entities here, it will automatically load them and create tables for them in the database, if synchronize is true, it will also automatically sync the database schema with the entities, so if you add a new entity or change an existing one, it will automatically update the database schema accordingly, this is very useful during development, but should be used with caution in production as it can lead to data loss if not used properly
    //     // entities: [User],
    //     // autoLoadEntities: true, this option tells TypeORM to automatically load all entities that are registered in the application, so you don't have to manually specify them in the configuration, this is especially useful when you have a large number of entities or when you want to keep your configuration clean and maintainable, it will automatically discover and load all entities from the specified paths or directories, making it easier to manage your entities without having to update the configuration every time you add or remove an entity
    //     // here, you can remove entities: [User], and just use autoLoadEntities: true, and it will automatically load all entities in the application, including the User entity, this way you don't have to manually specify each entity in the configuration, it will automatically discover and load all entities from the specified paths or directories, making it easier to manage your entities without having to update the configuration every time you add or remove an entity
    //     autoLoadEntities: true,
    //     synchronize: true,
    //     host: configService.get('DB_HOST'), //'localhost',
    //     port: +configService.get('DB_PORT'), //5432,
    //     username: configService.get('DB_USERNAME'), //'postgres',
    //     password: configService.get('DB_PASSWORD'), //'Abcd@123',
    //     database: configService.get('DB_NAME'), //'nestjs',
    //   }),
    // }),

    // Used appConfig and databaseConfig to load the configuration from the appConfig and databaseConfig functions, allowing you to define custom configuration settings for your application, and access them using the ConfigService in your services or controllers, making it easier to manage your application's configuration in a centralized manner.
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        autoLoadEntities: configService.get('database.autoLoadEntities'), // automatically load all entities that are registered in the application, so you don't have to manually specify them in the configuration, this is especially useful when you have a large number of entities or when you want to keep your configuration clean and maintainable, it will automatically discover and load all entities from the specified paths or directories, making it easier to manage your entities without having to update the configuration every time you add or remove an entity
        synchronize: configService.get('database.synchronize'),
        host: configService.get('database.host'), //'localhost',
        port: +configService.get('database.port'), //5432,
        username: configService.get('database.username'), //'postgres',
        password: configService.get('database.password'), //'Abcd@123',
        database: configService.get('database.database'), //'nestjs',
      }),
    }),
    ProfileModule,
    HashtagModule,
    PaginationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
