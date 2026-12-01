import { BaseEntity } from '../../../shared/domain/model/base-entity';

/**
 * A calibration record for a piece of equipment.
 */
export class EquipmentCalibration implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly date: string,
    public readonly certificate: string,
    public readonly performedBy: string,
    public readonly nextCalibrationDate: string,
  ) {}
}
