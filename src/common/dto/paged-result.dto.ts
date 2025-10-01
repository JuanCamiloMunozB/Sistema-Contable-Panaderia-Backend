export class PagedResultDto<T> {
  data: T[];
  total: number;
  page: number;
  size: number;
}
