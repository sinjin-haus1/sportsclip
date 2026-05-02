import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { AccountsService } from './accounts.service';
import { Account } from './account.model';
import { CreateAccountInput } from './dto/create-account.input';

@Resolver(() => Account)
export class AccountsResolver {
  constructor(private readonly accountsService: AccountsService) {}

  @Query(() => [Account])
  async accounts(@Args('coachId') coachId: string): Promise<Account[]> {
    return this.accountsService.findByCoach(coachId);
  }

  @Mutation(() => Account)
  async connectAccount(@Args('input') input: CreateAccountInput): Promise<Account> {
    return this.accountsService.create(input);
  }

  @Mutation(() => Boolean)
  async disconnectAccount(@Args('id') id: string): Promise<boolean> {
    return this.accountsService.disconnect(id);
  }
}
