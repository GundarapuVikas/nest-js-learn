import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Tweet } from './tweet.entity';
import { Repository } from 'typeorm';
import { UsersService } from 'src/users/users.service';
import { CreateTweetDto } from './dto/create-tweet.dto';
import { HashtagService } from 'src/hashtag/hashtag.service';
import { UpdateTweetDto } from './dto/update-tweet.dto';
// import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { GetTweetQueryDto } from './dto/get-tweet-query.dto';
import { PaginationProvider } from 'src/common/pagination/pagination.provider';
import { Paginated } from 'src/common/pagination/paginater.interface';

@Injectable()
export class TweetService {
  constructor(
    @InjectRepository(Tweet)
    private readonly tweetRepository: Repository<Tweet>,
    private readonly usersService: UsersService,
    private readonly hashtagService: HashtagService,
    private readonly paginationProvider: PaginationProvider,
  ) {}

  public async getTweets(
    userId: number,
    // paginationQueryDto: PaginationQueryDto,
    getTweetQueryDto: GetTweetQueryDto,
  ): Promise<Paginated<Tweet>> {
    const user = await this.usersService.findUserById(userId);

    if (!user) throw new NotFoundException(`User with id ${userId} not found`);

    // return await this.tweetRepository.find({
    //   where: { user: { id: userId } },
    //   relations: { user: true, hashtags: true },
    //   // take: paginationQueryDto.limit,
    //   // skip: (paginationQueryDto.page - 1) * paginationQueryDto.limit,
    //   take: getTweetQueryDto.limit,
    //   skip: (getTweetQueryDto.page - 1) * getTweetQueryDto.limit,
    // });

    return await this.paginationProvider.paginateQuery(
      getTweetQueryDto,
      this.tweetRepository,
      { user: { id: userId } },
    );
  }

  public async createTweet(createTweetDto: CreateTweetDto) {
    // Find user with the given userid from user table
    const user = await this.usersService.findUserById(createTweetDto.userId);
    const hashtags = await this.hashtagService.findHashtags(
      createTweetDto.hashtags || [],
    );

    if (!user)
      return { message: `User with id ${createTweetDto.userId} not found` };
    const tweet = this.tweetRepository.create({
      ...createTweetDto,
      user,
      hashtags,
    });

    return await this.tweetRepository.save(tweet);
  }

  public async updateTweet(updateTweetDto: UpdateTweetDto) {
    // Find tweet
    const tweet = await this.tweetRepository.findOneBy({
      id: updateTweetDto.id,
    });

    if (!tweet)
      return { message: `Tweet with id ${updateTweetDto.id} not found` };

    // Update tweet
    const hashtags = await this.hashtagService.findHashtags(
      updateTweetDto.hashtags || [],
    );
    const updatedTweet = this.tweetRepository.merge(tweet, {
      ...updateTweetDto,
      hashtags,
    });

    return await this.tweetRepository.save(updatedTweet);
  }

  public async deleteTweet(id: number) {
    const tweet = await this.tweetRepository.findOneBy({ id });

    if (!tweet) return { message: `Tweet with id ${id} not found` };
    await this.tweetRepository.delete({
      id,
    });
    return { message: `Tweet with id ${id} deleted successfully` };
  }

  /*
  constructor(private readonly usersService: UsersService) {}
  tweets = [
    { text: 'Hello World', data: new Date(), userId: 1 },
    { text: 'NestJS is awesome', data: new Date(), userId: 2 },
    { text: 'Welcome to AI', data: new Date(), userId: 1 },
  ];

  getTweets(userId?: number) {
    if (userId) {
      const user = this.usersService.getUserById(userId);
      if (user) {
        return {
          userName: user.name,
          tweets: this.tweets.filter((tweet) => tweet.userId === userId),
        };
      } else {
        return 'User not found';
      }
    }
    return this.tweets;
    return 'This is a tweet service, we can get tweets by userId, but we need to implement it in the controller and service';
  }
  */
}
