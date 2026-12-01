import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';

/**
 * Resource representation of an equipment maintenance.
 */
export interface EquipmentMaintenanceResource extends BaseResource {
  date: string;
  task: string;
  performedBy: string;
  nextMaintenanceDate: string;
}

/**
 * Response envelope for equipment maintenance collection queries.
 */
export interface EquipmentMaintenancesResponse extends BaseResponse {
  maintenances: EquipmentMaintenanceResource[];
}
