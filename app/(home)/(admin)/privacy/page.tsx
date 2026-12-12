import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <main className="container mx-auto py-16 px-4 max-w-4xl">
      <div className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">개인정보처리방침</h1>
        <p className="mt-2 text-muted-foreground">띵타운 서비스 이용을 위해 수집되는 정보와 보호 정책에 대해 안내드립니다.</p>
      </div>
      
      <div className="space-y-10">
        <section>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            1. 수집하는 개인정보 항목
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>서비스는 이용자의 식별과 명예의 전당 운영을 위해 아래와 같은 정보를 수집합니다.</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>계정 정보: 소셜 로그인(Discord)을 통해 제공되는 고유 식별값(UID) 및 이메일</li>
              <li>프로필 정보: 마인크래프트 ID, 사용자 이름(닉네임)</li>
              <li>서비스 이용 정보: 아이템 종류, 강화 레벨, 공유 스크린샷 이미지 URL, 유저 코멘트</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            2. 개인정보의 수집 및 이용목적
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>수집된 개인정보는 다음의 목적을 위해서만 활용됩니다.</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>서비스 제공: 명예의 전당 랭킹 등록 및 아이템 공유 요청 검토</li>
              <li>회원 관리: 서비스 이용에 따른 본인 확인 및 부정 이용 방지</li>
              <li>이벤트 운영: 최강 세이지 당첨자 식별 및 경품(기프티콘 등) 발송</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            3. 개인정보의 보유 및 파기
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>이용자의 개인정보는 원칙적으로 서비스 탈퇴 시 지체 없이 파기합니다.</p>
            <p>탈퇴는 프로필 설정 화면에서 직접 할 수 있습니다.</p>
          </div>
        </section>

        {/* 섹션 4: 기술 위탁 */}
        <section>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            4. 개인정보의 위탁 및 보안
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            띵타운은 안정적인 서비스 제공을 위해 아래와 같은 외부 클라우드 인프라를 이용하고 있습니다.
          </p>
          <div className="mt-4 overflow-hidden border border-slate-100 rounded-lg text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-3 font-semibold border-b border-slate-100">위탁 대상자</th>
                  <th className="p-3 font-semibold border-b border-slate-100">위탁 업무 내용</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-medium">Supabase (Auth, DB, Storage)</td>
                  <td className="p-3">회원 로그인 관리, 유저 데이터 및 이미지 저장</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 하단 고지 */}
        <div className="pt-8 border-t text-xs text-muted-foreground flex flex-col gap-2">
          <p>개인정보 보호 책임자: 띵타운 (hiri0.dev@gmail.com) </p>
          <p>문의는 개인정보 보호 책임자에게 문의하실 수 있습니다</p>
          <p>공고 및 시행일자: 2026년 5월 4일</p>
        </div>
      </div>
    </main>
  );
}