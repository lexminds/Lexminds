import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BUCKETS = {
  pdf: 'lexminds-course-pdfs',
  video: 'lexminds-course-videos',
} as const;

function config() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
  if (!url || !key) throw new Error('Course storage is not configured on the website. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the deployment environment.');
  return { url, key };
}

async function db(path: string, init: RequestInit = {}) {
  const { url, key } = config();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    cache: 'no-store',
  });
  const body = await response.text();
  if (!response.ok) throw new Error(body || `Supabase request failed (${response.status})`);
  return body ? JSON.parse(body) : null;
}

function fail(error: unknown) {
  const message = error instanceof Error ? error.message : 'Unexpected server error';
  console.error('[Course Content Manager]', message);
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(req: Request) {
  if (!(await verifyAdminAuth(req))) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const chapterId = searchParams.get('chapterId');
    if (chapterId) {
      const lessons = await db(`course_lessons?select=id,chapter_id,title,description,lesson_order&chapter_id=eq.${encodeURIComponent(chapterId)}&order=lesson_order.asc`);
      const ids = lessons.map((item: { id: string }) => item.id);
      const resources = ids.length
        ? await db(`course_lesson_resources?select=id,lesson_id,title,resource_type,storage_path,video_url,resource_order&lesson_id=in.(${ids.map(encodeURIComponent).join(',')})&order=resource_order.asc`)
        : [];
      return NextResponse.json({ lessons, resources });
    }
    if (courseId) {
      const chapters = await db(`course_chapters?select=id,course_id,title,description,chapter_order&course_id=eq.${encodeURIComponent(courseId)}&order=chapter_order.asc`);
      return NextResponse.json({ chapters });
    }
    const courses = await db('courses?select=id,title,subject&order=created_at.desc');
    return NextResponse.json({ courses });
  } catch (error) { return fail(error); }
}

export async function POST(req: Request) {
  if (!(await verifyAdminAuth(req))) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    const body = await req.json();
    if (body.action === 'chapter') {
      const courseId = String(body.courseId || '');
      const title = String(body.title || '').trim();
      if (!courseId || !title) return NextResponse.json({ error: 'Course and chapter title are required.' }, { status: 400 });
      const existing = await db(`course_chapters?select=chapter_order&course_id=eq.${encodeURIComponent(courseId)}`);
      const order = existing.reduce((max: number, item: { chapter_order: number }) => Math.max(max, item.chapter_order || 0), 0) + 1;
      const result = await db('course_chapters?select=id,course_id,title,description,chapter_order', {
        method: 'POST', headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ course_id: courseId, title, description: String(body.description || '').trim() || null, chapter_order: order }),
      });
      return NextResponse.json({ chapter: result[0] });
    }
    if (body.action === 'lesson') {
      const chapterId = String(body.chapterId || '');
      const title = String(body.title || '').trim();
      if (!chapterId || !title) return NextResponse.json({ error: 'Chapter and lesson title are required.' }, { status: 400 });
      const existing = await db(`course_lessons?select=lesson_order&chapter_id=eq.${encodeURIComponent(chapterId)}`);
      const order = existing.reduce((max: number, item: { lesson_order: number }) => Math.max(max, item.lesson_order || 0), 0) + 1;
      const result = await db('course_lessons?select=id,chapter_id,title,description,lesson_order', {
        method: 'POST', headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ chapter_id: chapterId, title, description: String(body.description || '').trim() || null, lesson_order: order }),
      });
      return NextResponse.json({ lesson: result[0] });
    }
    if (body.action === 'resource') {
      const lessonId = String(body.lessonId || '');
      const kind = body.kind === 'video' ? 'video' : 'pdf';
      const title = String(body.title || '').trim();
      const storagePath = String(body.storagePath || '');
      if (!lessonId || !title || !storagePath) return NextResponse.json({ error: 'Uploaded file details are incomplete.' }, { status: 400 });
      const existing = await db(`course_lesson_resources?select=resource_order&lesson_id=eq.${encodeURIComponent(lessonId)}`);
      const order = existing.reduce((max: number, item: { resource_order: number }) => Math.max(max, item.resource_order || 0), 0) + 1;
      const record = {
        lesson_id: lessonId, title, resource_type: kind,
        storage_path: kind === 'pdf' ? storagePath : null,
        video_url: kind === 'video' ? storagePath : null,
        resource_order: order,
      };
      const result = await db('course_lesson_resources?select=id,lesson_id,title,resource_type,storage_path,video_url,resource_order', {
        method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(record),
      });
      return NextResponse.json({ resource: result[0] });
    }
    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) { return fail(error); }
}

export async function DELETE(req: Request) {
  if (!(await verifyAdminAuth(req))) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Resource ID is required.' }, { status: 400 });
    const rows = await db(`course_lesson_resources?select=id,resource_type,storage_path,video_url&id=eq.${encodeURIComponent(id)}`);
    const resource = rows[0];
    if (!resource) return NextResponse.json({ error: 'Resource not found.' }, { status: 404 });
    await db(`course_lesson_resources?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    const path = resource.resource_type === 'video' ? resource.video_url : resource.storage_path;
    if (path) {
      const { url, key } = config();
      const bucket = resource.resource_type === 'video' ? BUCKETS.video : BUCKETS.pdf;
      const response = await fetch(`${url}/storage/v1/object/${bucket}/${String(path).split('/').map(encodeURIComponent).join('/')}`, {
        method: 'DELETE', headers: { apikey: key, Authorization: `Bearer ${key}` },
      });
      if (!response.ok) console.error('[Course Content Manager] Storage cleanup failed:', await response.text());
    }
    return NextResponse.json({ success: true });
  } catch (error) { return fail(error); }
}
