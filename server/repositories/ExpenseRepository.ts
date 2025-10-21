/**
 * Expense Repository
 * Concrete implementation of BaseRepository for Expense entities
 */

import { BaseRepository } from './base/BaseRepository';
import { expenses } from '../db/schema';
import { db } from '../db';
import { eq, and, sql } from 'drizzle-orm';
import type { ExpenseDto, CreateExpenseDto, UpdateExpenseDto } from '../dto/expense.dto';

/**
 * Expense repository implementation
 */
export class ExpenseRepository extends BaseRepository<ExpenseDto, CreateExpenseDto, UpdateExpenseDto> {
  protected table = expenses;

  /**
   * Get table instance
   */
  protected override getTable() {
    return this.table;
  }

  /**
   * Get resource name for error messages
   */
  protected override getResourceName(): string {
    return 'Expense';
  }

  /**
   * Get total monthly expenses for user (queries database)
   */
  async getMonthlyTotal(userId: string): Promise<number> {
    return this.executeQuery(async () => {
      const result = await db.select({
        total: sql<number>`SUM(
          CASE
            WHEN ${this.table.frequency} = 'Monthly' THEN ${this.table.amount}
            WHEN ${this.table.frequency} = 'Weekly' THEN ${this.table.amount} * 4.33
            WHEN ${this.table.frequency} = 'Quarterly' THEN ${this.table.amount} / 3
            WHEN ${this.table.frequency} = 'Yearly' THEN ${this.table.amount} / 12
            ELSE ${this.table.amount}
          END
        )`
      })
      .from(this.table)
      .where(eq(this.table.userId, userId));

      return result[0]?.total || 0;
    }, 'calculateMonthlyTotal');
  }

  /**
   * Get expense statistics by category
   */
  async getCategoryStats(userId: string): Promise<Record<string, number>> {
    return this.executeQuery(async () => {
      const result = await db.select({
        category: this.table.category,
        total: sql<number>`SUM(
          CASE
            WHEN ${this.table.frequency} = 'Monthly' THEN ${this.table.amount}
            WHEN ${this.table.frequency} = 'Weekly' THEN ${this.table.amount} * 4.33
            WHEN ${this.table.frequency} = 'Quarterly' THEN ${this.table.amount} / 3
            WHEN ${this.table.frequency} = 'Yearly' THEN ${this.table.amount} / 12
            ELSE ${this.table.amount}
          END
        )`
      })
      .from(this.table)
      .where(eq(this.table.userId, userId))
      .groupBy(this.table.category);

      return result.reduce((acc, row) => {
        acc[row.category] = row.total;
        return acc;
      }, {} as Record<string, number>);
    }, 'getCategoryStats');
  }
}
