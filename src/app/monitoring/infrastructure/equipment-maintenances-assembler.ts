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
      resource.date,
      resource.task,
      resource.performedBy,
      resource.nextMaintenanceDate,
    );

  toResourceFromEntity = (entity: EquipmentMaintenance): EquipmentMaintenanceResource => ({
    id: entity.id,
    date: entity.date,
    task: entity.task,
    performedBy: entity.performedBy,
    nextMaintenanceDate: entity.nextMaintenanceDate,
  });
}
