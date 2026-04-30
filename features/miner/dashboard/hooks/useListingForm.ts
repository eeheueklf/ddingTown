import { useState, useEffect } from 'react';
import { ListingService } from '../service/listing-service';
import { createBrowserClient } from "@supabase/ssr";

export function useListingForm(onSuccess: () => void) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [metadata, setMetadata] = useState<{enchants: any[], lamps: any[]}>({ enchants: [], lamps: [] });
  
  // 모든 입력 상태 관리
  const [category, setCategory] = useState<'vanilla' | 'sage'>('vanilla');
  const [price, setPrice] = useState('');
  const [enhancementLevel, setEnhancementLevel] = useState('0');
  const [isNetherite, setIsNetherite] = useState(false);
  const [canHaggle, setCanHaggle] = useState(false);
  const [sellerMessage, setSellerMessage] = useState('');
  const [enchantments, setEnchantments] = useState<any[]>([]);
  const [lampments, setLampments] = useState<any[]>([]);

  useEffect(() => {
    ListingService.fetchMetadata().then(setMetadata);
  }, []);

  const handleSubmit = async () => {
    // 1. 프론트엔드 유효성 검사 (필수값 체크)
    if (!price || parseFloat(price) <= 0) {
      alert("올바른 판매 가격을 입력해주세요.");
      return;
    }

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!, 
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    
    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("로그인이 필요한 서비스입니다."); // catch 블록으로 이동
      }

      const isLimited = await ListingService.checkDailyLimit(user.id);
      if (isLimited) {
        throw new Error("하루 최대 2번만 등록 가능합니다."); // 무한 로딩 방지를 위해 throw 사용
      }

      // 서버로 보낼 데이터 구조화
      await ListingService.createListing(user.id, {
        basic: { 
          category, 
          price: parseFloat(price),
          enhancement_level: category === 'sage' ? parseInt(enhancementLevel) : 0,
          is_netherite: category === 'vanilla' ? isNetherite : false,
          can_haggle: canHaggle,
          user_message: sellerMessage
        },
        enchantments,
        lampments, 
      });
      
      onSuccess();
      
    } catch (error: any) {
      console.error(error);
      alert(error.message || "매물 등록 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { 
    category, setCategory, 
    price, setPrice, 
    enhancementLevel, setEnhancementLevel,
    isNetherite, setIsNetherite,
    canHaggle, setCanHaggle,
    sellerMessage, setSellerMessage,
    enchantments, setEnchantments,
    lampments, setLampments,
    isSubmitting, handleSubmit, metadata 
  };
}