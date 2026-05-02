import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DrillsService } from './drills.service';
import { DrillsResolver } from './drills.resolver';
import { Drill, DrillSchema } from './drill.model';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Drill.name, schema: DrillSchema }]),
  ],
  providers: [DrillsService, DrillsResolver],
  exports: [DrillsService],
})
export class DrillsModule {}
