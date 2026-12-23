/* eslint-disable @next/next/no-img-element */
import { DeletePhoto } from "@/components/admin/DeletePhoto";
import { Uploader } from "@/components/admin/PhotoPicker";
import { requireAdminSession } from "@/lib/auth/session";
import { builtIn, getUploads } from "@/lib/cms/photos";

export default async function Photos() {
  await requireAdminSession();
  const uploads = await getUploads();
  return (
    <>
      <header className="page-head"><h1>Photos</h1></header>
      <p className="lead">Photos are shrunk before they upload. A photo in use can&apos;t be deleted.</p>
      <Uploader />
      <h2>Uploaded</h2>
      {uploads.length === 0 ? <p>Nothing uploaded yet.</p> : (
        <ul className="photo-grid">{uploads.map((u) => <li key={u.id}><img src={`/media/${u.id}`} alt="" loading="lazy" /><span>{u.filename}, {Math.round(u.size / 1024)} KB</span><DeletePhoto id={u.id} name={u.filename} /></li>)}</ul>
      )}
      <h2>Supplied with the site</h2>
      <ul className="photo-grid">{builtIn.map((p) => <li key={p.src}><img src={p.src} alt="" loading="lazy" /><span>{p.name}</span></li>)}</ul>
    </>
  );
}
