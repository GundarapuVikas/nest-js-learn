import { Injectable, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import express from 'express';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import {
  FindManyOptions,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import { Paginated } from './paginater.interface';

/**A provider is similar to service, but it can be used to provide values or functions that can be injected into other classes.
 * Basically it can be injected to other service.
 *
 * 1. The Core ConceptProvider: Any class or value that can be injected into another class using NestJS's Dependency Injection (DI) system.Service: A specific kind of provider used to hold business logic, database queries, or data transformations.2. Why Both ExistNestJS uses the word "Provider" because the framework can inject many things that are not services. If NestJS only had services, you would not be able to inject configuration files, database connections, or external SDKs cleanly.
 */

@Injectable()
export class PaginationProvider {
  constructor(@Inject(REQUEST) private readonly request: express.Request) {}

  public async paginateQuery<T extends ObjectLiteral>(
    paginationQueryDto: PaginationQueryDto,
    repository: Repository<T>,
    where?: FindOptionsWhere<T> | FindOptionsWhere<T>[],
  ): Promise<Paginated<T>> {
    const findOptions: FindManyOptions = {
      take: paginationQueryDto.limit,
      skip: (paginationQueryDto.page - 1) * paginationQueryDto.limit,
    };

    if (where) {
      findOptions.where = where;
    }

    const result = await repository.find(findOptions);

    const totalItems = await repository.count(where ? { where } : {});
    const totalPages = Math.ceil(totalItems / paginationQueryDto.limit);
    const currentPage = paginationQueryDto.page;
    const nextPage = currentPage === totalPages ? currentPage : currentPage + 1;
    const previousPage = currentPage === 1 ? currentPage : currentPage - 1;
    const baseUrl = `${this.request.protocol}://${this.request.headers.host}/`;
    // rquest.url gives the rest of the url after the host, so we need to combine it with the base url to get the full url
    const newUrl = new URL(this.request.url, baseUrl);

    const response: Paginated<T> = {
      data: result,
      meta: {
        itemsPerPage: paginationQueryDto.limit,
        totalItems: totalItems,
        currentPage: currentPage,
        totalPages: totalPages,
      },
      links: {
        firstPage: `${newUrl.origin}${newUrl.pathname}?page=1&limit=${paginationQueryDto.limit}`,
        lastPage: `${newUrl.origin}${newUrl.pathname}?page=${totalPages}&limit=${paginationQueryDto.limit}`,
        currentPage: `${newUrl.origin}${newUrl.pathname}?page=${currentPage}&limit=${paginationQueryDto.limit}`,
        nextPage: `${newUrl.origin}${newUrl.pathname}?page=${nextPage}&limit=${paginationQueryDto.limit}`,
        previousPage: `${newUrl.origin}${newUrl.pathname}?page=${previousPage}&limit=${paginationQueryDto.limit}`,
      },
    };

    return response;
  }
}
