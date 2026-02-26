import { NextRequest, NextResponse } from 'next/server';

const KG_URL = process.env.KG_URL || 'http://localhost:8100';

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path.join('/');
  const search = request.nextUrl.search;
  try {
    const res = await fetch(`${KG_URL}/${path}${search}`, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    return NextResponse.json({ error: 'KG API unreachable', details: String(e) }, { status: 502 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path.join('/');
  const body = await request.json();
  try {
    const res = await fetch(`${KG_URL}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    return NextResponse.json({ error: 'KG API unreachable', details: String(e) }, { status: 502 });
  }
}
