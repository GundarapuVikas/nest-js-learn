import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { TweetService } from './tweet.service';
import { CreateTweetDto } from './dto/create-tweet.dto';
import { UpdateTweetDto } from './dto/update-tweet.dto';
// import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { GetTweetQueryDto } from './dto/get-tweet-query.dto';

//http://localhost:3000/tweets

@Controller('tweet')
export class TweetController {
  // @Get()
  // getTweets(): string {
  //   return 'This action returns all tweets';
  // }

  constructor(private readonly tweetService: TweetService) {}

  @Get(':userId')
  getTweets(
    @Param('userId', ParseIntPipe) userId: number,
    // @Query() paginationQueryDto: PaginationQueryDto,
    @Query() getTweetQueryDto: GetTweetQueryDto,
  ) {
    console.log('getTweetQueryDto', getTweetQueryDto);
    return this.tweetService.getTweets(userId, getTweetQueryDto);
  }

  @Post()
  public createTweet(@Body() createTweetDto: CreateTweetDto) {
    return this.tweetService.createTweet(createTweetDto);
  }

  @Patch()
  public updateTweet(@Body() updateTweetDto: UpdateTweetDto) {
    return this.tweetService.updateTweet(updateTweetDto);
  }

  @Delete(':id')
  public deleteTweet(@Param('id', ParseIntPipe) id: number) {
    return this.tweetService.deleteTweet(id);
  }
}
