'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithGoogle, signOutGoogle, auth, User } from '@/lib/firebase';
import { BookOpen, ChevronDown, FileText, Film, FolderPlus, GraduationCap, Loader2, LogOut, Plus, ShieldCheck, Trash2, UploadCloud, Video } from 'lucide-react';

type Course = { id: string; title: string; subject: string | null };
type Chapter = { id: string; course_id: string; title: string; description: string | null; chapter_order: number };
type Lesson = { id: string; chapter_id: string; title: string; description: string | null; lesson_order: number };
type Resource = { id: string; lesson_id: string; title: string; resource_type: string; storage_path: string | null; video_url: string | null; resource_order: number };

export default function CourseContentManager() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState('');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterId, setChapterId] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterDescription, setChapterDescription] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploadingLesson, setUploadingLesson] = useState('');

  useEffect(() => onAuthStateChanged(auth, async (nextUser) => {
    setUser(nextUser);
    setToken(nextUser ? await nextUser.getIdToken() : '');
    setAuthLoading(false);
  }), []);

  const request = useCallback(async (url: string, init: RequestInit = {}) => {
    if (!token) throw new Error('Please sign in with your administrator Google account.');
    const response = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }, [token]);

  const loadCourses = useCallback(async () => {
    setBusy(true); setError('');
    try { const data = await request('/api/admin/course-content'); setCourses(data.courses || []); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load courses.'); }
    finally { setBusy(false); }
  }, [request]);

  const loadChapters = useCallback(async (id: string) => {
    if (!id) { setChapters([]); setChapterId(''); setLessons([]); setResources([]); return; }
    setBusy(true); setError('');
    try { const data = await request(`/api/admin/course-content?courseId=${encodeURIComponent(id)}`); setChapters(data.chapters || []); setChapterId(''); setLessons([]); setResources([]); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load chapters.'); }
    finally { setBusy(false); }
  }, [request]);

  const loadLessons = useCallback(async (id: string) => {
    if (!id) { setLessons([]); setResources([]); return; }
    setBusy(true); setError('');
    try { const data = await request(`/api/admin/course-content?chapterId=${encodeURIComponent(id)}`); setLessons(data.lessons || []); setResources(data.resources || []); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load lessons.'); }
    finally { setBusy(false); }
  }, [request]);

  useEffect(() => { if (token) void loadCourses(); }, [token, loadCourses]);
  const selectedCourse = useMemo(() => courses.find(c => c.id === courseId), [courses, courseId]);

  async function createItem(action: 'chapter' | 'lesson') {
    const title = action === 'chapter' ? chapterTitle.trim() : lessonTitle.trim();
    if (!title) { setError('Please enter a title.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/admin/course-content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(action === 'chapter' ? { action, courseId, title, description: chapterDescription } : { action, chapterId, title, description: lessonDescription }) });
      if (action === 'chapter') { setChapterTitle(''); setChapterDescription(''); await loadChapters(courseId); setNotice('Chapter created.'); }
      else { setLessonTitle(''); setLessonDescription(''); await loadLessons(chapterId); setNotice('Lesson created.'); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save.'); }
    finally { setBusy(false); }
  }

  async function uploadFile(lesson: Lesson, kind: 'pdf' | 'video', file?: File) {
    if (!file) return;
    setError(''); setNotice(''); setUploadingLesson(lesson.id); setProgress(0);
    try {
      const setup = await request('/api/admin/course-content/upload-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, lessonId: lesson.id, courseId, fileName: file.name, contentType: file.type || (kind === 'pdf' ? 'application/pdf' : ''), size: file.size }) });
      const endpoint = `https://${setup.storageHost}/storage/v1/upload/resumable/sign`;
      const metadata = { bucketName: setup.bucket, objectName: setup.path, contentType: setup.contentType, cacheControl: '3600' };
      const encoded = Object.entries(metadata).map(([k, v]) => `${k} ${btoa(String(v))}`).join(',');
      const create = await fetch(endpoint, { method: 'POST', headers: { 'Tus-Resumable': '1.0.0', 'Upload-Length': String(file.size), 'Upload-Metadata': encoded, 'x-signature': setup.token } });
      if (!create.ok) throw new Error((await create.text()) || 'Could not start the file upload.');
      const location = create.headers.get('Location');
      if (!location) throw new Error('Storage did not return an upload session.');
      let offset = 0;
      const chunkSize = 6 * 1024 * 1024;
      while (offset < file.size) {
        const chunk = file.slice(offset, Math.min(offset + chunkSize, file.size));
        const patch = await fetch(new URL(location, endpoint).toString(), { method: 'PATCH', headers: { 'Tus-Resumable': '1.0.0', 'Upload-Offset': String(offset), 'Content-Type': 'application/offset+octet-stream', 'x-signature': setup.token }, body: chunk });
        if (!patch.ok) throw new Error((await patch.text()) || 'Upload interrupted. Please retry.');
        const nextOffset = Number(patch.headers.get('Upload-Offset'));
        offset = Number.isFinite(nextOffset) && nextOffset > offset ? nextOffset : offset + chunk.size;
        setProgress(Math.min(100, Math.round(offset / file.size * 100)));
      }
      await request('/api/admin/course-content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'resource', lessonId: lesson.id, kind, title: file.name.replace(/\.[^.]+$/, '') || (kind === 'pdf' ? 'Course notes' : 'Recorded lecture'), storagePath: setup.path }) });
      await loadLessons(chapterId);
      setNotice(`${kind === 'pdf' ? 'PDF notes' : 'Recorded lecture'} uploaded and attached to ${lesson.title}.`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Upload failed.'); }
    finally { setUploadingLesson(''); setProgress(0); }
  }

  async function deleteResource(resource: Resource) {
    if (!window.confirm(`Delete “${resource.title}”? This cannot be undone.`)) return;
    setBusy(true); setError(''); setNotice('');
    try { await request(`/api/admin/course-content?id=${encodeURIComponent(resource.id)}`, { method: 'DELETE' }); await loadLessons(chapterId); setNotice('Resource deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete resource.'); }
    finally { setBusy(false); }
  }

  if (authLoading) return <main className="min-h-[70vh] grid place-items-center bg-[#100b12] text-[#eadfc9]"><Loader2 className="animate-spin" /></main>;
  if (!user) return <main className="min-h-[75vh] bg-[#100b12] text-[#f4ead9] px-5 py-20"><section className="max-w-xl mx-auto border border-[#614c37] bg-[#1b1420] p-8 sm:p-12 text-center rounded-xl"><ShieldCheck className="w-12 h-12 mx-auto text-[#c6a15b] mb-5" /><p className="text-xs tracking-[.28em] text-[#c6a15b] mb-3">LEXMINDS INDIA · ADMINISTRATION</p><h1 className="font-serif text-3xl mb-3">Course Content Manager</h1><p className="text-sm text-[#c4b6c1] mb-7">Sign in with your administrator Google account to manage course chapters, lessons, notes and recorded lectures.</p><button onClick={async()=>{const result=await signInWithGoogle();if(result.error)setError(result.error);}} className="px-6 py-3 bg-[#c6a15b] text-[#211526] font-semibold rounded-md">Sign in with Google</button>{error&&<p className="mt-5 text-sm text-red-300">{error}</p>}</section></main>;

  return <main className="min-h-screen bg-[#100b12] text-[#f4ead9] px-4 sm:px-7 py-8">
    <div className="max-w-7xl mx-auto">
      <header className="flex flex-wrap justify-between items-center gap-4 border-b border-[#443344] pb-6 mb-8">
        <div><p className="text-[10px] tracking-[.3em] text-[#c6a15b] mb-2">LEXMINDS INDIA · ACADEMIC OPERATIONS</p><h1 className="font-serif text-3xl sm:text-4xl">Course Content Manager</h1><p className="text-sm text-[#b9a9b8] mt-2">Create curriculum and upload private study material for enrolled students.</p></div>
        <div className="flex items-center gap-3"><span className="text-xs text-[#c6a15b]">{user.email}</span><button onClick={()=>void signOutGoogle()} className="border border-[#59465a] p-2 rounded-md" aria-label="Sign out"><LogOut size={17}/></button></div>
      </header>
      {error&&<div className="mb-5 rounded-md border border-red-800 bg-red-950/40 p-4 text-sm text-red-200">{error}</div>}
      {notice&&<div className="mb-5 rounded-md border border-emerald-800 bg-emerald-950/30 p-4 text-sm text-emerald-200">{notice}</div>}
      <div className="grid lg:grid-cols-[300px_1fr] gap-6">
        <aside className="space-y-5">
          <section className="rounded-xl border border-[#473647] bg-[#1b1420] p-5"><div className="flex items-center gap-2 text-[#c6a15b] mb-4"><GraduationCap size={18}/><h2 className="font-semibold">Select course</h2></div><select value={courseId} onChange={e=>{setCourseId(e.target.value);void loadChapters(e.target.value);}} className="w-full bg-[#100b12] border border-[#59465a] rounded-md p-3 text-sm"><option value="">Choose a course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select>{selectedCourse&&<p className="text-xs text-[#b9a9b8] mt-3">{selectedCourse.subject||'Course'} · {chapters.length} chapters</p>}</section>
          <section className="rounded-xl border border-[#473647] bg-[#1b1420] p-5"><div className="flex items-center gap-2 text-[#c6a15b] mb-4"><FolderPlus size={18}/><h2 className="font-semibold">Add chapter</h2></div><input value={chapterTitle} onChange={e=>setChapterTitle(e.target.value)} placeholder="Chapter title" className="w-full bg-[#100b12] border border-[#59465a] rounded-md p-3 text-sm mb-3"/><textarea value={chapterDescription} onChange={e=>setChapterDescription(e.target.value)} placeholder="Short description (optional)" rows={2} className="w-full bg-[#100b12] border border-[#59465a] rounded-md p-3 text-sm mb-3"/><button disabled={!courseId||busy} onClick={()=>void createItem('chapter')} className="w-full bg-[#c6a15b] text-[#211526] rounded-md py-2.5 text-sm font-semibold disabled:opacity-40"><Plus size={15} className="inline mr-1"/>Create chapter</button></section>
          <section className="rounded-xl border border-[#473647] bg-[#1b1420] p-5"><div className="flex items-center gap-2 text-[#c6a15b] mb-4"><BookOpen size={18}/><h2 className="font-semibold">Add lesson</h2></div><select value={chapterId} onChange={e=>{setChapterId(e.target.value);void loadLessons(e.target.value);}} className="w-full bg-[#100b12] border border-[#59465a] rounded-md p-3 text-sm mb-3"><option value="">Choose chapter</option>{chapters.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select><input value={lessonTitle} onChange={e=>setLessonTitle(e.target.value)} placeholder="Lesson title" className="w-full bg-[#100b12] border border-[#59465a] rounded-md p-3 text-sm mb-3"/><textarea value={lessonDescription} onChange={e=>setLessonDescription(e.target.value)} placeholder="Short description (optional)" rows={2} className="w-full bg-[#100b12] border border-[#59465a] rounded-md p-3 text-sm mb-3"/><button disabled={!chapterId||busy} onClick={()=>void createItem('lesson')} className="w-full bg-[#c6a15b] text-[#211526] rounded-md py-2.5 text-sm font-semibold disabled:opacity-40"><Plus size={15} className="inline mr-1"/>Create lesson</button></section>
        </aside>
        <section className="rounded-xl border border-[#473647] bg-[#1b1420] p-5 sm:p-7 min-h-[400px]"><div className="flex flex-wrap justify-between items-center gap-3 mb-6"><div><p className="text-[10px] tracking-[.25em] text-[#c6a15b]">CURRICULUM BUILDER</p><h2 className="font-serif text-2xl mt-1">Lessons & learning materials</h2></div><button onClick={()=>void loadLessons(chapterId)} disabled={!chapterId||busy} className="text-xs border border-[#59465a] rounded-md px-3 py-2 disabled:opacity-40">Refresh</button></div>
          {!courseId?<p className="text-sm text-[#b9a9b8] py-14 text-center">Select a course to begin adding its chapters and lessons.</p>:!chapterId?<p className="text-sm text-[#b9a9b8] py-14 text-center">Select a chapter to view lessons and attach files.</p>:lessons.length===0?<p className="text-sm text-[#b9a9b8] py-14 text-center">No lessons in this chapter yet. Create the first lesson from the left panel.</p>:<div className="space-y-4">{lessons.map(lesson=><article key={lesson.id} className="border border-[#49394b] rounded-lg p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] tracking-widest text-[#c6a15b]">LESSON {String(lesson.lesson_order).padStart(2,'0')}</p><h3 className="font-serif text-xl mt-1">{lesson.title}</h3>{lesson.description&&<p className="text-sm text-[#b9a9b8] mt-1">{lesson.description}</p>}</div><div className="flex flex-wrap gap-2"><label className="cursor-pointer inline-flex items-center gap-2 border border-[#8b744c] text-[#e4c88e] px-3 py-2 rounded-md text-xs"><FileText size={15}/>Upload PDF<input type="file" accept="application/pdf,.pdf" className="hidden" disabled={!!uploadingLesson} onChange={e=>{void uploadFile(lesson,'pdf',e.target.files?.[0]);e.currentTarget.value='';}}/></label><label className="cursor-pointer inline-flex items-center gap-2 border border-[#8b744c] text-[#e4c88e] px-3 py-2 rounded-md text-xs"><Video size={15}/>Upload lecture<input type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.webm,.mov,.m4v" className="hidden" disabled={!!uploadingLesson} onChange={e=>{void uploadFile(lesson,'video',e.target.files?.[0]);e.currentTarget.value='';}}/></label></div></div>
            {uploadingLesson===lesson.id&&<div className="mt-4"><div className="flex justify-between text-xs text-[#d6c6d2] mb-2"><span>Uploading securely…</span><span>{progress}%</span></div><div className="h-2 rounded-full bg-[#342638] overflow-hidden"><div className="h-full bg-[#c6a15b] transition-all" style={{width:`${progress}%`}}/></div></div>}
            <div className="mt-4 space-y-2">{resources.filter(r=>r.lesson_id===lesson.id).map(resource=><div key={resource.id} className="flex items-center justify-between gap-3 bg-[#120d15] border border-[#3d2f40] rounded-md px-3 py-3"><div className="flex items-center gap-3 min-w-0">{resource.resource_type==='video'?<Film size={17} className="text-[#c6a15b] shrink-0"/>:<FileText size={17} className="text-[#c6a15b] shrink-0"/>}<div className="min-w-0"><p className="text-sm truncate">{resource.title}</p><p className="text-[10px] uppercase tracking-wider text-[#9d899d]">{resource.resource_type==='video'?'Recorded lecture':'PDF notes'}</p></div></div><button onClick={()=>void deleteResource(resource)} disabled={busy||!!uploadingLesson} className="text-[#c18b8b] hover:text-red-300 p-2" aria-label="Delete resource"><Trash2 size={16}/></button></div>)}</div>
          </article>)}</div>}
        </section>
      </div>
      {busy&&<p className="mt-5 text-xs text-[#b9a9b8] flex items-center gap-2"><Loader2 size={14} className="animate-spin"/>Working…</p>}
      <p className="text-[11px] text-[#8e7e8d] mt-8">Uploads are stored in private Supabase buckets. Students access the materials through the existing enrolled-course experience in the LexMinds app.</p>
    </div>
  </main>;
}
