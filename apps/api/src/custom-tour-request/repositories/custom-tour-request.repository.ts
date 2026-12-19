import type { UpdateCustomTourRequestRequest } from '@svntravel/contract';

import type {
  CustomTourRequestListParam,
  CustomTourRequestRecordInput,
} from '../custom-tour-request.interface.js';
import type { CustomTourRequestPayload } from './custom-tour-request.payload.js';

export abstract class CustomTourRequestRepository {
  abstract count(customTourRequestListParam: CustomTourRequestListParam): Promise<number>;

  abstract findAll(
    customTourRequestListParam: CustomTourRequestListParam,
    page: number,
    limit: number,
  ): Promise<CustomTourRequestPayload[]>;

  abstract findDetail(customTourRequestId: string): Promise<CustomTourRequestPayload | null>;

  abstract create(
    customTourRequestRecordInput: CustomTourRequestRecordInput,
  ): Promise<CustomTourRequestPayload>;

  abstract update(
    customTourRequestId: string,
    updateCustomTourRequestRequest: UpdateCustomTourRequestRequest,
  ): Promise<CustomTourRequestPayload>;

  abstract remove(customTourRequestId: string): Promise<void>;
}
