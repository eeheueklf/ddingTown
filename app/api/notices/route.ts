import { NextResponse } from 'next/server';
import { NOTICES } from '@/lib/config/notice';

export async function GET() {
  return NextResponse.json(NOTICES, {
    headers: {
      'Access-Control-Allow-Origin': 'https://eeheueklf.github.io',
    },
  });
}
