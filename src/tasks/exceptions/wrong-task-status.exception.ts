export class wrongTaskStatusException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'wrongTaskStatusException';
  }
}
