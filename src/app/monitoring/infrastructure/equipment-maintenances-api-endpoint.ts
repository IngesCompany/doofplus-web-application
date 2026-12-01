import { HttpClient } from '@angular/common/http';
import { BaseApiEndpoint } from '../../shared/infrastructure/base-api-endpoint';
import { environment } from '../../../environments/environment';
import { EquipmentMaintenance } from '../domain/model/equipment-maintenance.entity';
import {
  EquipmentMaintenanceResource,
  EquipmentMaintenancesResponse,
} from './equipment-maintenances-response';
import { EquipmentMaintenancesAssembler } from './equipment-maintenances-assembler';

/**
 * Endpoint client for the maintenances of one piece of equipment.
 */
export class EquipmentMaintenancesApiEndpoint extends BaseApiEndpoint<
  EquipmentMaintenance,
  EquipmentMaintenanceResource,
  EquipmentMaintenancesResponse,
  EquipmentMaintenancesAssembler
> {
  constructor(http: HttpClient, equipmentId: number) {
    super(
      http,
      `${environment.platformProviderApiBaseUrl}/equipment/${equipmentId}/maintenances`,
      new EquipmentMaintenancesAssembler(),
    );
  }
}
