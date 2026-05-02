import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Account } from './account.model';

@Injectable()
export class AccountsService {
  constructor(@InjectModel(Account.name) private accountModel: Model<Account>) {}

  async create(data: Partial<Account>): Promise<Account> {
    const account = new this.accountModel(data);
    return account.save();
  }

  async findByCoach(coachId: string): Promise<Account[]> {
    return this.accountModel.find({ coachId, isActive: true }).exec();
  }

  async findOne(id: string): Promise<Account> {
    return this.accountModel.findById(id).exec();
  }

  async findAll(): Promise<Account[]> {
    return this.accountModel.find().sort({ connectedAt: -1 }).exec();
  }

  async update(id: string, data: Partial<Account>): Promise<Account> {
    return this.accountModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.accountModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  async updateToken(id: string, accessToken: string, expiresAt: Date): Promise<Account> {
    return this.accountModel.findByIdAndUpdate(id, { accessToken, expiresAt }, { new: true }).exec();
  }

  async disconnect(id: string): Promise<boolean> {
    await this.accountModel.findByIdAndUpdate(id, { isActive: false }).exec();
    return true;
  }
}
