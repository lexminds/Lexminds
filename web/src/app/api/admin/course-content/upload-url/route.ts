import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!(await verifyAdminAuth(req))) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    const body = await req.json();
    const kind = body.kind === 'video' ? 'video' : 'pdf';
    const lessonId = String(body.lessonId || '');
    const courseId = String(body.courseId || '');
    const fileName = String(body.fileName || '').replace(/[^a-zA-Z0-9._-]/g, '_');
    const contentType = String(body.contentType || '');
    const size = Number(body.size || 0);
    const isPdf = kind === 'pdf' && contentType === 'application/pdf' && fileName.toLowerCase().endsWith('.pdf');
    const videoTypes: Record<string, string> = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/x-m4v' };
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const isVideo = kind === 'video' && videoTypes[ext] === contentType;
    if (!lessonId || !courseId || !fileName || (!isPdf && !isVideo) || !Number.isFinite(size) || size <= 0) {
      return NextResponse.json({ error: 'Invalid file, lesson or course details.' }, { status: 400 });
    }
    if (isPdf && size > 25 * 1024 * 1024) return NextResponse.json({ error: 'PDF files must be 25 MB or smaller.' }, { status: 400 });
    if (isVideo && size > 2 * 1024 * 1024 * 1024) return NextResponse.json({ error: 'Videos must be 2 GB or smaller.' }, { status: 400 });

    const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
    if (!url || !key) throw new Error('Course storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the website deployment environment.');
    const bucket = isVideo ? 'lexminds-course-videos' : 'lexminds-course-pdfs';
    const path = `${courseId}/${lessonId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${fileName}`;
    const response = await fetch(`${url}/storage/v1/object/upload/sign/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || 'Could not create a secure upload URL.');
    if (!data.token) throw new Error('Storage did not return an upload token.');
    const storageHost = new URL(url).hostname.replace('.supabase.co', '.storage.supabase.co');
    return NextResponse.json({ bucket, path, token: data.token, storageHost, contentType });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload setup failed.';
    console.error('[Course Content Upload URL]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
