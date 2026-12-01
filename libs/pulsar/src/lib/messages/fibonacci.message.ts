import { IsNotEmpty, IsNumber } from 'class-validator';

import { JobMessage } from './job.message.js';

export class FibonacciMessage extends JobMessage {
  @IsNumber()
  @IsNotEmpty()
  iterations!: number;
}
