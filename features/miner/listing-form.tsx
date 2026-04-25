// "use client"

// import { useState } from "react"
// import { Plus, X, Upload, Pickaxe } from "lucide-react"
// import { Button } from "@/features/ui/button"
// import { Input } from "@/features/ui/input"
// import { Label } from "@/features/ui/label"
// import { Badge } from "@/features/ui/badge"
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/features/ui/dialog"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/features/ui/select"
// import type { PickaxeCategory, Enchantment, PickaxeListing } from "@/types/pickaxe"
// import { ENCHANTMENT_OPTIONS } from "@/types/pickaxe"

// interface ListingFormProps {
//   onSubmit: (listing: Omit<PickaxeListing, 'id' | 'createdAt' | 'isSold'>) => void
// }

// export function ListingForm({ onSubmit }: ListingFormProps) {
//   const [open, setOpen] = useState(false)
//   const [category, setCategory] = useState<PickaxeCategory>('vanilla')
//   const [name, setName] = useState('')
//   const [price, setPrice] = useState('')
//   const [enchantments, setEnchantments] = useState<Enchantment[]>([])
//   const [selectedEnchant, setSelectedEnchant] = useState('')
//   const [selectedLevel, setSelectedLevel] = useState('')
//   const [username, setUsername] = useState('')
//   const [discord, setDiscord] = useState('')
//   const [ign, setIgn] = useState('')

//   const handleAddEnchantment = () => {
//     if (!selectedEnchant || !selectedLevel) return
    
//     const enchOpt = ENCHANTMENT_OPTIONS.find(e => e.name === selectedEnchant)
//     if (!enchOpt) return

//     const newEnch: Enchantment = {
//       name: selectedEnchant,
//       level: parseInt(selectedLevel),
//       maxLevel: Math.max(...enchOpt.levels)
//     }

//     // Don't add duplicates
//     if (enchantments.some(e => e.name === newEnch.name)) {
//       setEnchantments(prev => prev.map(e => e.name === newEnch.name ? newEnch : e))
//     } else {
//       setEnchantments(prev => [...prev, newEnch])
//     }
    
//     setSelectedEnchant('')
//     setSelectedLevel('')
//   }

//   const handleRemoveEnchantment = (name: string) => {
//     setEnchantments(prev => prev.filter(e => e.name !== name))
//   }

//   const handleSubmit = () => {
//     if (!name || !price || !username || (!discord && !ign)) return

//     onSubmit({
//       category,
//       name,
//       price: parseFloat(price),
//       enchantments,
//       lamps: [],
//       seller: { username, discord, ign },
//     })

//     // Reset form
//     setName('')
//     setPrice('')
//     setEnchantments([])
//     setUsername('')
//     setDiscord('')
//     setIgn('')
//     setOpen(false)
//   }

//   const selectedEnchantOption = ENCHANTMENT_OPTIONS.find(e => e.name === selectedEnchant)

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogTrigger asChild>
//         <Button className="gap-2">
//           <Plus className="h-4 w-4" />
//           매물 등록
//         </Button>
//       </DialogTrigger>
//       <DialogContent className="sm:max-w-[500px] bg-card border-border">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2">
//             <Pickaxe className="h-5 w-5 text-primary" />
//             새 매물 등록
//           </DialogTitle>
//           <DialogDescription>
//             곡괭이를 마켓에 등록해요. 아래 내용을 채워주세요.
//           </DialogDescription>
//         </DialogHeader>

//         <div className="space-y-4 py-4">
//           {/* Category */}
//           <div className="grid grid-cols-2 gap-3">
//             <Button
//               type="button"
//               variant={category === 'vanilla' ? 'default' : 'outline'}
//               className="h-12"
//               onClick={() => setCategory('vanilla')}
//             >
//               일반 곡괭이
//             </Button>
//             <Button
//               type="button"
//               variant={category === 'sage' ? 'default' : 'outline'}
//               className="h-12"
//               onClick={() => setCategory('sage')}
//             >
//               세이지 곡괭이
//             </Button>
//           </div>

//           {/* Name & Price */}
//           <div className="grid grid-cols-2 gap-3">
//             <div className="space-y-2">
//               <Label htmlFor="name">곡괭이 이름</Label>
//               <Input
//                 id="name"
//                 placeholder="예: 다이아 곡괭이"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 className="bg-secondary/50"
//               />
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="price">가격(골드)</Label>
//               <Input
//                 id="price"
//                 type="number"
//                 placeholder="예: 5000000"
//                 value={price}
//                 onChange={(e) => setPrice(e.target.value)}
//                 className="bg-secondary/50"
//               />
//             </div>
//           </div>

//           {/* Enchantments */}
//           <div className="space-y-2">
//             <Label>인챈트</Label>
//             <div className="flex gap-2">
//               <Select value={selectedEnchant} onValueChange={setSelectedEnchant}>
//                 <SelectTrigger className="flex-1 bg-secondary/50">
//                   <SelectValue placeholder="인챈트 선택" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {ENCHANTMENT_OPTIONS.map(ench => (
//                     <SelectItem key={ench.name} value={ench.name}>
//                       {ench.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <Select 
//                 value={selectedLevel} 
//                 onValueChange={setSelectedLevel}
//                 disabled={!selectedEnchant}
//               >
//                 <SelectTrigger className="w-24 bg-secondary/50">
//                   <SelectValue placeholder="레벨" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {selectedEnchantOption?.levels.map(level => (
//                     <SelectItem key={level} value={level.toString()}>
//                       {['I', 'II', 'III', 'IV', 'V'][level - 1]}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <Button 
//                 type="button" 
//                 size="icon" 
//                 onClick={handleAddEnchantment}
//                 disabled={!selectedEnchant || !selectedLevel}
//               >
//                 <Plus className="h-4 w-4" />
//               </Button>
//             </div>
            
//             {enchantments.length > 0 && (
//               <div className="flex flex-wrap gap-1.5 mt-2">
//                 {enchantments.map((ench) => (
//                   <Badge 
//                     key={ench.name} 
//                     variant="secondary"
//                     className="flex items-center gap-1"
//                   >
//                     {ench.name} {['I', 'II', 'III', 'IV', 'V'][ench.level - 1]}
//                     <button 
//                       onClick={() => handleRemoveEnchantment(ench.name)}
//                       className="ml-1 hover:text-destructive"
//                     >
//                       <X className="h-3 w-3" />
//                     </button>
//                   </Badge>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Image Upload Placeholder */}
//           <div className="space-y-2">
//             <Label>스크린샷 (선택)</Label>
//             <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer">
//               <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
//               <p className="text-sm text-muted-foreground">클릭해서 곡괭이 스크린샷 업로드</p>
//               <p className="text-xs text-muted-foreground/70 mt-1">PNG/JPG, 최대 5MB</p>
//             </div>
//           </div>

//           {/* Seller Info */}
//           <div className="space-y-2">
//             <Label>연락처 정보</Label>
//             <div className="grid grid-cols-3 gap-2">
//               <Input
//                 placeholder="닉네임"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//                 className="bg-secondary/50"
//               />
//               <Input
//                 placeholder="디스코드"
//                 value={discord}
//                 onChange={(e) => setDiscord(e.target.value)}
//                 className="bg-secondary/50"
//               />
//               <Input
//                 placeholder="인게임 닉"
//                 value={ign}
//                 onChange={(e) => setIgn(e.target.value)}
//                 className="bg-secondary/50"
//               />
//             </div>
//           </div>
//         </div>

//         <div className="flex justify-end gap-2">
//           <Button variant="outline" onClick={() => setOpen(false)}>
//             취소
//           </Button>
//           <Button 
//             onClick={handleSubmit}
//             disabled={!name || !price || !username || (!discord && !ign)}
//           >
//             등록하기
//           </Button>
//         </div>
//       </DialogContent>
//     </Dialog>
//   )
// }
