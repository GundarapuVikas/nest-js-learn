import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true, // with this no need to explicity use type transformations in dto Type(()=>Number) , implicitly is done.
      },
    }),
  ); // No need to specific validationPipe again for each request
  /**
   * All configs are optional
   * Configuration options for validationPipe
   * whitelist: true => it will remove any properties that are not defined in the DTO, so only the properties that are defined in the DTO will be allowed in the request body, any extra properties will be removed automatically.
   * forbidNonWhitelisted: true => it will throw an error if there are any properties that are not defined in the DTO, so if there are any extra properties in the request body that are not defined in the DTO, it will throw an error and the request will be rejected.
   * transform: true => it will automatically transform the incoming data to the type defined in the DTO, so if we have a property defined as number in the DTO and we send it as string in the request body, it will automatically transform it to number before passing it to the route handler, this is very useful when we want to use pipes like ParseIntPipe, because we can send the data as string and it will be transformed to number automatically before passing it to the route handler.
   */
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
