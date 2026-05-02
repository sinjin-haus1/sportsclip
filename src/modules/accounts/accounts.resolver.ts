import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { AccountsService } from './accounts.service';
import { Account } from './account.model';
import { CreateAccountInput } from './dto/create-account.input';
import { UpdateAccountInput } from './dto/update-account.input';

@Resolver(() => Account)
export class AccountsResolver {
  constructor(private readonly accountsService: AccountsService) {}

  @Query(() => [Account])
  async accounts(): Promise<Account[]> {
    return this.accountsService.findAll();
  }

  @Query(() => [Account])
  async accountsByCoach(@Args('coachId') coachId: string): Promise<Account[]> {
    return this.accountsService.findByCoach(coachId);
  }

  @Mutation(() => Account)
  async createAccount(@Args('input') input: CreateAccountInput): Promise<Account> {
    return this.accountsService.create(input);
  }

  @Mutation(() => Account)
  async updateAccount(
    @Args('id') id: string,
    @Args('input') input: UpdateAccountInput,
  ): Promise<Account> {
    return this.accountsService.update(id, input);
  }

  @Mutation(() => Boolean)
  async deleteAccount(@Args('id') id: string): Promise<boolean> {
    return this.accountsService.remove(id);
  }
}
