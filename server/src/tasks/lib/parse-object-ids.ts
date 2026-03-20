import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';

export function parseObjectIdsOrBadRequest(ids: string[]): Types.ObjectId[] {
  return ids.map((tid) => {
    if (!Types.ObjectId.isValid(tid)) {
      throw new BadRequestException(`Invalid task id: ${tid}`);
    }
    return new Types.ObjectId(tid);
  });
}
