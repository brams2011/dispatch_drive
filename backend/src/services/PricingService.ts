import { VehicleType } from '../entities/Vehicle';

export interface PriceCalculation {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgePricing: number;
  totalPrice: number;
}

export class PricingService {
  private baseFare = parseFloat(process.env.BASE_FARE || '2.50');
  private pricePerKm = parseFloat(process.env.PRICE_PER_KM || '1.50');
  private pricePerMinute = parseFloat(process.env.PRICE_PER_MINUTE || '0.30');
  private minFare = parseFloat(process.env.MIN_FARE || '5.00');

  // Vehicle type multipliers
  private vehicleMultipliers: Record<VehicleType, number> = {
    economy: 1.0,
    comfort: 1.3,
    premium: 1.8,
    van: 1.5,
    suv: 1.6
  };

  calculatePrice(
    distance: number,
    duration: number,
    vehicleType: VehicleType = 'economy',
    surgeMultiplier: number = 1.0
  ): PriceCalculation {
    const multiplier = this.vehicleMultipliers[vehicleType] || 1.0;

    const baseFare = this.baseFare * multiplier;
    const distanceFare = distance * this.pricePerKm * multiplier;
    const timeFare = duration * this.pricePerMinute * multiplier;

    let subtotal = baseFare + distanceFare + timeFare;

    // Apply minimum fare
    if (subtotal < this.minFare) {
      subtotal = this.minFare;
    }

    // Apply surge pricing
    const surgePricing = surgeMultiplier > 1.0 ? subtotal * (surgeMultiplier - 1.0) : 0;
    const totalPrice = subtotal + surgePricing;

    return {
      baseFare: parseFloat(baseFare.toFixed(2)),
      distanceFare: parseFloat(distanceFare.toFixed(2)),
      timeFare: parseFloat(timeFare.toFixed(2)),
      surgePricing: parseFloat(surgePricing.toFixed(2)),
      totalPrice: parseFloat(totalPrice.toFixed(2))
    };
  }

  /**
   * Calculate surge pricing based on demand
   * This is a simple implementation - can be enhanced with real-time demand data
   */
  calculateSurgeMultiplier(activeRidesCount: number, availableDriversCount: number): number {
    if (availableDriversCount === 0) {
      return 2.0; // Maximum surge
    }

    const ratio = activeRidesCount / availableDriversCount;

    if (ratio < 0.5) return 1.0; // No surge
    if (ratio < 1.0) return 1.2;
    if (ratio < 1.5) return 1.5;
    if (ratio < 2.0) return 1.8;
    return 2.0; // Maximum surge
  }

  /**
   * Estimate driver earnings (after platform commission)
   */
  calculateDriverEarnings(totalPrice: number, commissionRate: number = 0.20): number {
    const earnings = totalPrice * (1 - commissionRate);
    return parseFloat(earnings.toFixed(2));
  }
}
