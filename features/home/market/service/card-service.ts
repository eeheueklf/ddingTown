import { SageBuyPosts, SageSellPost, TOOL_TYPE_MAP } from "@/types/sage"

export const CardService = {
  getSageItemName: (item: SageSellPost | SageBuyPosts): string => {
    const toolName = TOOL_TYPE_MAP[item.tool_type] || '도구';
    const enhancement = item.enhancement_level > 0 ? ` [+${item.enhancement_level}]` : '';
    return `세이지 ${toolName}${enhancement}`;
  },
  
  /** 아이콘 경로 반환 */
  getSageIcon: (item: SageSellPost | SageBuyPosts): string => {
    const { tool_type, enhancement_level } = item;
    let tier = 1;
    if (enhancement_level >= 14) tier = 4;
    else if (enhancement_level >= 9) tier = 3;
    else if (enhancement_level >= 5) tier = 2;
    else tier = 1;
    return `/sage/${tool_type}_${tier}.png`;
  },

  /** 수수료가 포함된 가격 계산 */
  calculatePrice: (price: number, showRemittance?: boolean): number => {
    return showRemittance ? Math.floor(price * 1.05) : price;
  }
  
};