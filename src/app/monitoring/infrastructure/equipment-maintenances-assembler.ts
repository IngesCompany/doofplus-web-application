import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { EquipmentMaintenance } from '../domain/model/equipment-maintenance.entity';
import {
  EquipmentMaintenanceResource,
  EquipmentMaintenancesResponse,
} from './equipment-maintenances-response';

/**
 * Maps equipment maintenance entities to and from API resources.
 */
export class EquipmentMaintenancesAssembler implements BaseAssembler<
  EquipmentMaintenance,
  EquipmentMaintenanceResource,
  EquipmentMaintenancesResponse
> {
  toEntitiesFromResponse = (response: EquipmentMaintenancesResponse): EquipmentMaintenance[] =>
    response.maintenances.map((resource) => this.toEntityFromResource(resource));

  toEntityFromResource = (resource: EquipmentMaintenanceResource): EquipmentMaintenance =>
    new EquipmentMaintenance(
      resource.id,
      resource.maintenanceDate,
      resource.performedBy,
      resource.workOrder,
      resource.nextMaintenance,
    );

  toResourceFromEntity = (entity: EquipmentMaintenance): EquipmentMaintenanceResource => ({
    id: entity.id,
    maintenanceDate: entity.maintenanceDate,
    performedBy: entity.performedBy,
    workOrder: entity.workOrder,
    nextMaintenance: entity.nextMaintenance,
  });
}
