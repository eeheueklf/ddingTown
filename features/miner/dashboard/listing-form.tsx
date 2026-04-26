"use client"

import { useState, useEffect } from "react"
import { Plus, X, Upload, Pickaxe, Sparkles } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { Badge } from "@/features/not/ui/badge"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/features/not/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/features/not/ui/select"
import type { PickaxeCategory, Enchantment, PickaxeListing, LampMetadata, EnchantMetadata } from "@/types/pickaxe"
import { ENCHANTMENT_OPTIONS } from "@/types/pickaxe"

import { createBrowserClient } from "@supabase/ssr"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface ListingFormProps {
  onSubmit: () => Promise<void> | void // 등록 성공 후 리스트 갱신을 위한 콜백
}

export function ListingForm({ onSubmit }: ListingFormProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 기본 정보 상태
  const [category, setCategory] = useState<PickaxeCategory>('vanilla')
  const [price, setPrice] = useState('')
  const [canHaggle, setCanHaggle] = useState(false)
  const [sellerMessage, setSellerMessage] = useState('')

  // 조건부 상태 (Sage vs Vanilla)
  const [enhancementLevel, setEnhancementLevel] = useState('0')
  const [isNetherite, setIsNetherite] = useState(false)

  // 인챈트 & 램프 상태
  const [enchantments, setEnchantments] = useState<Enchantment[]>([])
  const [selectedEnchant, setSelectedEnchant] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('')
  
  const [lamps, setLamps] = useState<{metadataId: number, probability: string}[]>([])
  const [selectedLamp, setSelectedLamp] = useState<string>('')
  const [lampProb, setLampProb] = useState('')

  const [enchantMetadata, setEnchantMetadata] = useState<EnchantMetadata[]>([])
  const [lampMetadata, setLampMetadata] = useState<LampMetadata[]>([])

  useEffect(() => {
    const fetchMetadata = async () => {
      const { data: enchants } = await supabase.from('enchant_metadata').select('*')
      const { data: lamps } = await supabase.from('lamp_metadata').select('*')
      
      if (enchants) setEnchantMetadata(enchants)
      if (lamps) setLampMetadata(lamps)
    }
    fetchMetadata()
  }, [])

  const handleAddEnchantment = () => {
    if (!selectedEnchant || !selectedLevel) return
    
    // 선택된 이름으로 메타데이터 객체 찾기
    const meta = enchantMetadata.find(m => m.name === selectedEnchant)
    if (!meta) return

    const newEnch: Enchantment = {
      metadataId: meta.id, // DB ID 저장
      name: meta.name,
      level: parseInt(selectedLevel),
      maxLevel: meta.maxLevel
    }

    setEnchantments(prev => {
      const exists = prev.find(e => e.metadataId === newEnch.metadataId)
      if (exists) return prev.map(e => e.metadataId === newEnch.metadataId ? newEnch : e)
      return [...prev, newEnch]
    })
    setSelectedEnchant(''); setSelectedLevel('')
  }

  const handleAddLamp = () => {
    if (!selectedLamp || !lampProb) return
    const metadataId = parseInt(selectedLamp)
    setLamps(prev => {
      const exists = prev.find(l => l.metadataId === metadataId)
      if (exists) return prev.map(l => l.metadataId === metadataId ? { metadataId, probability: lampProb } : l)
      return [...prev, { metadataId, probability: lampProb }]
    })
    setSelectedLamp(''); setLampProb('')
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("로그인이 필요합니다.")
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // 2. 현재 로그인한 유저가 오늘 등록한 매물 개수 조회
      const { count, error: countError } = await supabase
        .from('pickaxe_listings')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', user.id) // 유경님이 수정하신 seller_id 컬럼 사용
        .gte('created_at', today.toISOString());

      if (countError) {
        console.error("개수 확인 실패:", countError);
        return;
      }

      // 3. 제한 조건 확인 (2회 초과 시 차단)
      if (count !== null && count >= 2) {
        alert("곡괭이는 하루에 최대 2번까지만 등록할 수 있습니다. 내일 다시 시도해주세요!");
        return;
      }

      // [Step 1] 매물 등록
      const { data: listing, error: listingError } = await supabase
        .from('pickaxe_listings')
        .insert({
          category,
          is_netherite: category === 'vanilla' ? isNetherite : false,
          enhancement_level: category === 'sage' ? parseInt(enhancementLevel) : 0,
          price: parseFloat(price),
          seller_id: user.id,
          can_haggle: canHaggle,
          seller_message: sellerMessage
        })
        .select().single()

      if (listingError) throw listingError

      // [Step 2] 인챈트 등록 (이 부분이 핵심!)
      if (enchantments.length > 0) {
        const enchData = enchantments.map(e => ({
          listing_id: listing.id,
          enchant_metadata_id: e.metadataId, // 이제 undefined가 아님
          level: e.level
        }))
        const { error: eError } = await supabase.from('pickaxe_enchantments').insert(enchData)
        if (eError) console.error("인챈트 등록 에러:", eError)
      }

      // [Step 3] 램프 등록
      if (lamps.length > 0) {
        const lampData = lamps.map(l => ({
          listing_id: listing.id,
          lamp_metadata_id: l.metadataId,
          probability: parseFloat(l.probability)
        }))
        await supabase.from('pickaxe_lamps').insert(lampData)
      }

      if (!listingError) {
        setOpen(false)
        onSubmit()
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedEnchantOption = ENCHANTMENT_OPTIONS.find(e => e.name === selectedEnchant)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          매물 등록
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pickaxe className="h-5 w-5 text-primary" />
            새 매물 등록
          </DialogTitle>
          <DialogDescription>마켓에 곡괭이를 등록합니다.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* 카테고리 선택 */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant={category === 'vanilla' ? 'default' : 'outline'}
              onClick={() => setCategory('vanilla')}
            >일반 곡괭이</Button>
            <Button
              variant={category === 'sage' ? 'default' : 'outline'}
              onClick={() => setCategory('sage')}
            >세이지 곡괭이</Button>
          </div>

          {/* 조건부 필드: Sage 강화 vs Vanilla 재질 */}
          {category === 'sage' ? (
            <div className="space-y-2">
              <Label>강화 레벨 (+{enhancementLevel})</Label>
              <Select value={enhancementLevel} onValueChange={setEnhancementLevel}>
                <SelectTrigger className="bg-secondary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 16 }, (_, i) => (
                    <SelectItem key={i} value={i.toString()}>+{i}강</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-secondary/30 p-3 rounded-lg">
              <Checkbox 
                id="netherite" 
                checked={isNetherite} 
                onCheckedChange={(checked) => setIsNetherite(!!checked)} 
              />
              <Label htmlFor="netherite" className="cursor-pointer">네더라이트 곡괭이인가요?</Label>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="price">판매 가격 (골드)</Label>
            <Input
              id="price"
              type="number"
              placeholder="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="bg-secondary/50"
            />
            {price && (
              <span className="text-[10px] text-muted-foreground/80 px-1 font-medium">
                {formatKoreanUnit(Number(price))}
              </span>
            )}
          </div>

          {/* 인챈트 & 램프 (일반 곡괭이 선택 시 활성화 유도) */}
          <div className={`space-y-4 p-3 border rounded-lg ${category === 'sage' ? 'opacity-80' : ''}`}>
            <Label className="text-xs font-bold text-primary flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> 옵션 설정 (인챈트/램프)
            </Label>
            
            {/* 인챈트 추가 UI */}
            <div className="flex gap-2">
              <Select value={selectedEnchant} onValueChange={setSelectedEnchant}>
                <SelectTrigger className="flex-1 bg-secondary/50 h-8 text-xs">
                  <SelectValue placeholder="인챈트" />
                </SelectTrigger>
                <SelectContent>
                  {ENCHANTMENT_OPTIONS.map(opt => <SelectItem key={opt.name} value={opt.name}>{opt.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={selectedLevel} onValueChange={setSelectedLevel} disabled={!selectedEnchant}>
                <SelectTrigger className="w-20 bg-secondary/50 h-8 text-xs">
                  <SelectValue placeholder="Lv" />
                </SelectTrigger>
                <SelectContent>
                  {selectedEnchantOption && Array.from({ length: selectedEnchantOption.maxLevel }, (_, i) => i + 1).map(lv => (
                    <SelectItem key={lv} value={lv.toString()}>{lv}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button size="sm" variant="secondary" onClick={handleAddEnchantment} className="h-8"><Plus className="w-4 h-4"/></Button>
            </div>

            <div className="flex flex-wrap gap-1">
              {enchantments.map(e => (
                <Badge key={e.name} variant="outline" className="text-[10px] gap-1">
                  {e.name} {e.level} <X className="w-3 h-3 cursor-pointer" onClick={() => setEnchantments(prev => prev.filter(i => i.name !== e.name))}/>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>상세 설명</Label>
            <Textarea 
              placeholder="구매자에게 전달할 메시지 (예: DM 주세요)"
              value={sellerMessage}
              onChange={(e) => setSellerMessage(e.target.value)}
              className="bg-secondary/50 resize-none h-20"
            />
            <div className="flex items-center space-x-2 mt-2">
              <Checkbox id="haggle" checked={canHaggle} onCheckedChange={(v) => setCanHaggle(!!v)} />
              <Label htmlFor="haggle" className="text-xs">흥정 가능</Label>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
          <Button onClick={handleSubmit} disabled={!price || isSubmitting}>
            {isSubmitting ? "등록 중..." : "매물 등록 완료"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}