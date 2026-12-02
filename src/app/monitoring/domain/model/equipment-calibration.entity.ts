import { BaseEntity } from '../../../shared/domain/model/base-entity';

/**
 * A calibration record for a piece of equipment.
 */
export class EquipmentCalibration implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly calibrationDate: string,
    public readonly certificate: string,
    public readonly performedBy: string,
    public readonly calibrationDue: string,
  ) {}
}
