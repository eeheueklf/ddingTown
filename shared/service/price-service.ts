// @/shared/service/price-service.ts

/** 수수료(5%)가 포함된 가격 계산 */
export const calculatePrice = (price: number, showRemittance?: boolean): number => {
  return showRemittance ? Math.floor(price * 1.05) : price;
}