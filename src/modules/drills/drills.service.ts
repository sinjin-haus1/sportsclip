import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Drill } from './drill.model';

@Injectable()
export class DrillsService {
  constructor(@InjectModel(Drill.name) private drillModel: Model<Drill>) {}

  async create(data: Partial<Drill>): Promise<Drill> {
    const drill = new this.drillModel(data);
    return drill.save();
  }

  async findByCoach(coachId: string): Promise<Drill[]> {
    return this.drillModel.find({ coachId }).sort({ createdAt: -1 }).exec();
  }

  async findBySport(sport: string): Promise<Drill[]> {
    return this.drillModel.find({ sport }).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Drill> {
    return this.drillModel.findById(id).exec();
  }
}
