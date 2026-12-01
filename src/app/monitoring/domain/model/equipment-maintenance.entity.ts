import { BaseEntity } from '../../../shared/domain/model/base-entity';

/**
 * A maintenance record for a piece of equipment.
 */
export class EquipmentMaintenance implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly maintenanceDate: string,
    public readonly performedBy: string,
    public readonly workOrder: string,
    public readonly nextMaintenance: string,
  ) {}
}
