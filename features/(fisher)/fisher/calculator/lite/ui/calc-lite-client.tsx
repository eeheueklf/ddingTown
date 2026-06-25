import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Header } from "./header"

export function CalcLiteClient() {
  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-3xl mx-auto space-y-6">
        <Header />

        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="flex flex-col items-center gap-3 px-6 py-8 text-center border-b border-border">
            <p className="text-base font-bold text-foreground">기본 연금 계산기로 통합되었습니다</p>
            <p className="text-sm text-muted-foreground">T1 계산기 기능은 기본 계산기에 통합되었습니다.</p>
            <Link
              href="/fisher/calculator"
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-colors"
            >
              기본 계산기로 이동
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-sm text-center text-muted-foreground">
              아래와 같이 설정하면 기존 T1 계산기와 동일한 화면을 사용할 수 있습니다.
            </p>
            <div className="space-y-3">
              <Image
                src="/img/guide/guide.png"
                alt="연금 계산기 설정 가이드 1"
                width={800}
                height={600}
                unoptimized
                className="w-full h-auto rounded-xl border border-border"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}