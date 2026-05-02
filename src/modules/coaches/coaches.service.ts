import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coach } from './coach.model';
import { CreateCoachInput } from './dto/create-coach.input';
import { UpdateCoachInput } from './dto/update-coach.input';

@Injectable()
export class CoachesService {
  constructor(@InjectModel(Coach.name) private coachModel: Model<Coach>) {}

  async create(input: CreateCoachInput): Promise<Coach> {
    const coach = new this.coachModel(input);
    return coach.save();
  }

  async findAll(): Promise<Coach[]> {
    return this.coachModel.find().exec();
  }

  async findOne(id: string): Promise<Coach> {
    return this.coachModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<Coach> {
    return this.coachModel.findOne({ email }).exec();
  }

  async update(id: string, input: UpdateCoachInput): Promise<Coach> {
    return this.coachModel.findByIdAndUpdate(id, input, { new: true }).exec();
  }

  async remove(id: string): Promise<boolean> {
    await this.coachModel.findByIdAndDelete(id).exec();
    return true;
  }
}
