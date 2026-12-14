export interface RngPort {
  /** Retorna float determinístico em [0, 1) */
  nextFloat(): number;
  /** Retorna inteiro determinístico em [min, max] (inclusivo) */
  nextInt(min: number, max: number): number;
}
