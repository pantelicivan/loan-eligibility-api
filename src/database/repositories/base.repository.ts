import { FindOptionsWhere, Repository, SelectQueryBuilder } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

// Contracts
import { DeepPartial, ObjectLiteral } from '../../common/contracts';

// Utils
import { filterUndefinedKeys, isEmpty } from '../../common/utils';

export abstract class BaseRepository<T extends ObjectLiteral> {
  /**
   * Set the table alias for the query builder.
   */
  protected abstract alias: string;

  constructor(protected readonly repo: Repository<T>) {}

  /**
   * Finds an entity by the given ID.
   * @param id - Entity's id.
   * @returns Entity or undefined.
   */
  findById(id: number | string): Promise<T | null> {
    return this.repo.findOneBy({ id } as any);
  }

  /**
   * Finds an entity by the given conditions.
   * @param criteria - Entity's find criteria.
   * @returns Entity or undefined.
   */
  findOne(criteria: FindOptionsWhere<T> = {}): Promise<T | null> {
    return this.repo.findOneBy(criteria);
  }

  /**
   * Finds entities by the given conditions.
   * @param criteria - Entity's find criteria.
   * @returns Entities.
   */
  find(criteria: FindOptionsWhere<T> = {}): Promise<T[]> {
    return this.repo.findBy(criteria);
  }

  /**
   * Creates a new entity.
   * @param data - Creation data.
   * @returns Created entity.
   */
  create<D extends DeepPartial<T>>(data: D): Promise<T> {
    return this.repo.save(this.repo.create(data));
  }

  /**
   * Updates entities by the given criteria.
   * @param criteria - Entity's find criteria.
   * @param data - Update data.
   * @returns A boolean indicating if any record has been affected.
   */
  async update(
    criteria: FindOptionsWhere<T>,
    data: QueryDeepPartialEntity<T>,
  ): Promise<boolean> {
    const result = await this.repo.update(criteria, data);
    return !!result.affected && result.affected > 0;
  }

  /**
   * Updates the given entity.
   * @param entity - Entity to update.
   * @param data - Update data.
   */
  async updateEntity<D extends Record<string, any>>(
    entity: T,
    data: D,
  ): Promise<void> {
    const filtered = filterUndefinedKeys(data);
    if (isEmpty(filtered)) return;
    Object.assign(entity, filtered);
    await this.repo.save(entity);
  }

  /**
   * Deletes entities by the given criteria.
   * @param criteria - Entity's find criteria.
   * @returns A boolean indicating if any record has been affected.
   */
  async delete(criteria: FindOptionsWhere<T>): Promise<boolean> {
    const result = await this.repo.delete(criteria);
    return !!result.affected && result.affected > 0;
  }

  /**
   * A query builder to be used in the child repositories.
   * @returns Select query builder instance.
   */
  protected qb(): SelectQueryBuilder<T> {
    return this.repo.createQueryBuilder(this.alias);
  }
}
