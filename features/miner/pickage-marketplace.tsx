"use client"
import { useEffect, useState } from 'react';
import { PickaxeCard } from './pickaxe-card';
import { getPickaxeListings } from '@/hooks/pickaxeService';
import { PickaxeListing } from '@/types/pickaxe';
import PickaxeCards from './pickaxe-cards';

export default function PickaxeMarketplace() {
  const [listings, setListings] = useState<PickaxeListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 함수 호출
    const fetchMarketData = async () => {
      setIsLoading(true);
      try {
        const data = await getPickaxeListings(); // 위에서 만든 함수
        setListings(data);
      } catch (error) {
        console.error("데이터 로드 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMarketData();
  }, []);

  if (isLoading) return <div>아이템 목록을 불러오는 중...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {listings.map((item) => (
        <PickaxeCards key={item.id} item={item} />
      ))}
    </div>
  );
}