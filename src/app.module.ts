import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bull';
import { ConfigModule } from '@nestjs/config';
import { CoachesModule } from './modules/coaches/coaches.module';
import { VideosModule } from './modules/videos/videos.module';
import { AccountsModule } from './modules/accounts/accounts.module';
import { SocialModule } from './modules/social/social.module';
import { DrillsModule } from './modules/drills/drills.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/sportsclip'),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: 'src/schema.gql',
      sortSchema: true,
      playground: true,
      uploads: false,
    }),
    BullModule.forRoot({ redis: { host: 'localhost', port: 6379 } }),
    CoachesModule,
    VideosModule,
    AccountsModule,
    SocialModule,
    DrillsModule,
  ],
})
export class AppModule {}
