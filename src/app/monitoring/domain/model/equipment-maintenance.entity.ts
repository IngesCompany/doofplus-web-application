import { BaseEntity } from '../../../shared/domain/model/base-entity';

/**
 * A maintenance record for a piece of equipment.
 */
export class EquipmentMaintenance implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly date: string,
    public readonly task: string,
    public readonly performedBy: string,
    public readonly nextMaintenanceDate: string,
  ) {}
}
