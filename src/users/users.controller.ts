import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dtos/create-user.dto';
// import { GetUserParamDto } from './dtos/get-user-param.dto';
// import { UpdateUserDto } from './dtos/update-user.dto';

//http://localhost:3000/users

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getUsers() {
    return this.usersService.getAllUsers();
  }

  // User will be created with auth/signup endpoint now.
  // @Post()
  // createUser(@Body() user: CreateUserDto) {
  //   return this.usersService.createUser(user);
  // }

  @Delete(':id')
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.deleteUser(id);
  }

  /*

  // @Get()
  // getUsers(@Query() query): string {
  //   console.log(query); // we can access query parameters using @Query() decorator, it will return an object with all query parameters
  //   return 'This action returns all users';
  // }

  // Here using ParseIntPipe makes query params are mandatory, so to have d
  //  Default values, we can use DefaultValuePipe
  // Order of pipes matter
  // only new keyword required for DefaultValuePipe and ValidationPipe, for other pipes we can use them directly without new keyword
  @Get()
  getUsers(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ): any {
    console.log({ limit, page }); // we can access query parameters using @Query() decorator, it will return an object with all query parameters
    return this.usersService.getAllUsers();
  }

  @Get(':id')
  getUserById(@Param('id', ParseIntPipe) id: number) {
    // GetUserId expected Id as number, so we can use PIPE to convert it to number automatically, but we need to enable it in main.ts by app.enableGlobalPipes(new ValidationPipe({ transform: true }));
    // Param accepts two arguments, first is the name of the parameter we want to access, and second is the pipe we want to use to transform the parameter value
    return this.usersService.getUserById(id);
  }

  // @Get(':id/:name/:gender') => can pass multiple parameters in the url, all are mandatory
  // @Get(':id?') => id is optional`

  // Accessing params example
  // We get param values as string always, so we need to convert it to number if we want to use it as number
  // @Get(':id/:name/:gender?')
  // getUserByIdNameGender(@Param() params) {
  //   // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  //   const { id, name, gender } = params;
  //   return `This action returns a user with id: ${id}, name: ${name}, gender: ${gender}`;
  // }

  /**
   We can also access params individually using @Param('id') id: number, but we need to convert it to number manually as we get it as string always
   @Get(':id')
   getUserById(@Param('id') id: number, @Param('name') name: string, @Param('gender') gender: string) {
     return `This action returns a user with id: ${id}, name: ${name}, gender: ${gender}`;
   }
   

  // @Get(':isMarried?') // newwer versions wont support ?
  @Get('marital-status/:isMarried')
  // This was gives isMarried as required even though made options in route params because of the ParseBoolPipe
  // @Param('isMarried', ParseBoolPipe)
  // isMarried: boolean,
  getUsersByMaritalStatus(@Param() param: GetUserParamDto) {
    const { isMarried } = param;
    if (isMarried)
      return this.usersService
        .getAllUsers()
        .filter((user) => user.isMarried === isMarried);
    else return this.usersService.getAllUsers();
  }

  // We need to add ValidationPipe to validate the incoming data wrt dto
  @Post()
  // createUser(@Body(new ValidationPipe()) user: CreateUserDto) {
  // Removed Validation here, set globally, see main.ts file
  createUser(@Body() user: CreateUserDto) {
    return this.usersService.createUser(user);
  }

  /**If we want to validate incoming bod globally for all the requests,
   * instead of adding ValidationPipe to each route handler, we can add it globally in main.ts file using app.enableGlobalPipes(new ValidationPipe()) method, then we don't need to add it to each route handler, it will be applied to all the route handlers automatically.
   */

  /** Mapped type in dto, here for patch req, we dont need all the details of user, and
   * we cant use createUserDTO as it have all required fields, , we can create a new DTO but we need to repeat all violating DRY
   *  check mapped types in documentation, install mapped-types package
   * see update-user.dto.ts file, we can use PartialType to make all fields optional, and we can also add new fields in update user dto if we want to update some new fields which are not present in create user dto
   
  @Patch(':id')
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() user: UpdateUserDto,
  ) {
    return this.usersService.updateUser(id, user);
  }

  */
}
