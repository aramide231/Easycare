import { useEffect, useRef, useState, type FormEvent } from "react";
import { downloadFile, listFiles, uploadFile, type FilePage, type PrivateFile } from "@/api/files";
import { WriteAttempt, isUncertainWrite, writeErrorMessage } from "@/api/client/writeAttempt";
import { useAuth } from "@/context/AuthContext";
import { useAuthStore } from "@/store/useAuthStore";
import { Download, RefreshCw, Upload } from "lucide-react";
import { toast } from "react-toastify";
import { AdminModal, Badge, EmptyState, ModalBody, ModalFooter, Notice, PageFooter, PageHeader, TableSkeleton, adminCard, adminPrimary, adminRowAction, adminSecondary, adminTh, modalForm } from "@/components/admin/adminUi";
import { createSessionObjectUrl, revokeSessionObjectUrl } from "@/lib/sessionScope";

const size = (bytes: number) => bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.max(1, Math.ceil(bytes / 1024)) + " KB";
const date = (value: string) => new Date(value).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" });

export default function PrivateFiles() {
  const { user } = useAuth();
  const canRead = user?.permissions?.includes("files.view_own") ?? false;
  const canUpload = canRead && (user?.permissions?.includes("files.upload") ?? false);
  const [result, setResult] = useState<FilePage | null>(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const attempt = useRef(new WriteAttempt());
  const [uncertain, setUncertain] = useState(false);
  const alive = useRef(true);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; pending.current?.abort(); };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setError(""); setLoading(true);
    if (!canRead) { setResult(null); setLoading(false); return; }
    listFiles(page, controller.signal).then((files) => { if (active) setResult(files); })
      .catch((cause: unknown) => { if (active) { setResult(null); setError(cause instanceof Error ? cause.message : "Unable to load your files."); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [page, revision, canRead, user?.id]);
  useEffect(() => { setResult(null); setSelected(null); setUploading(false); setUncertain(false); attempt.current.reset(); }, [user?.id]);
  const refresh = () => { setPage(1); setRevision((value) => value + 1); };
  /** An unconfirmed upload keeps its file and key so it can be retried after closing. */
  const closeUpload = () => {
    setUploading(false);
    if (!uncertain) { attempt.current.reset(); setSelected(null); setUploadError(""); }
  };
  const upload = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || busy || !canUpload) return;
    setUploadError("");
    if (selected.size === 0 || selected.size > 10 * 1024 * 1024) { setUploadError("Choose a non-empty file no larger than 10 MB."); return; }
    const controller = new AbortController();
    pending.current = controller; setBusy("upload");
    try {
      await uploadFile(selected, attempt.current.key(), controller.signal);
      if (!alive.current) return;
      attempt.current.reset(); setUncertain(false);
      setSelected(null); setUploading(false);
      refresh(); toast.success("File uploaded to your private files.");
    } catch (cause) {
      if (alive.current) {
        setUncertain((old) => old || isUncertainWrite(cause));
        setUploadError(writeErrorMessage(cause));
      }
    } finally { if (alive.current) setBusy(null); pending.current = null; }
  };
  const download = async (file: PrivateFile) => {
    if (busy) return;
    setError("");
    const controller = new AbortController();
    const scope = useAuthStore.getState().revision;
    pending.current = controller; setBusy("download-" + file.id);
    try {
      const blob = await downloadFile(file.id, controller.signal);
      if (!alive.current || scope !== useAuthStore.getState().revision) return;
      if (blob.size !== file.byte_size) throw new Error("The file download was incomplete. Try again.");
      const objectUrl = createSessionObjectUrl(blob);
      const link = document.createElement("a");
      link.href = objectUrl; link.download = file.original_name;
      document.body.appendChild(link);
      link.click(); link.remove();
      window.setTimeout(() => revokeSessionObjectUrl(objectUrl), 1000);
      toast.success("Download started.");
    } catch (cause) {
      if (alive.current) toast.error(cause instanceof Error ? cause.message : "Unable to download this file.");
    } finally { if (alive.current) setBusy(null); pending.current = null; }
  };

  if (!canRead) return <p role="alert">Your account does not have permission to view private files.</p>;
  return <section aria-labelledby="files-title">
    <PageHeader id="files-title" title="My Files" description="Files are private to your staff account. Only upload documents from sources you trust.">
      <button type="button" className={adminSecondary} disabled={loading || !!busy} onClick={refresh}><RefreshCw className={"h-4 w-4" + (loading ? " animate-spin" : "")} aria-hidden />Reload</button>
      {canUpload && <button type="button" className={adminPrimary} disabled={!!busy} onClick={() => setUploading(true)}><Upload className="h-4 w-4" aria-hidden />Upload file</button>}
    </PageHeader>
    {uncertain && !uploading && <div className="mb-4"><Notice tone="warning"><p>Your last upload was not confirmed. It may already be saved.</p><button type="button" className="mt-2 font-medium underline" onClick={() => setUploading(true)}>Review upload</button></Notice></div>}
    {error && <div className="mb-4"><Notice tone="error"><p>{error}</p><button type="button" className="mt-2 font-medium underline" disabled={!!busy} onClick={refresh}>Try again</button></Notice></div>}
    {(loading || result) && <div className={adminCard}>
      {!result ? <TableSkeleton label="Loading your files..." /> : <div aria-busy={loading} className={loading ? "opacity-60" : ""}>
        {result.data.length === 0 ? <EmptyState title="No files yet">{canUpload ? "Use Upload file to add a PDF, JPEG or PNG." : "Files saved to your account appear here."}</EmptyState> :
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Files owned by your staff account, newest first</caption>
            <thead className="border-b border-gray-200 bg-gray-50"><tr>{["File", "Size", "Uploaded (UTC)", "Virus scan", "Action"].map((label) => <th key={label} scope="col" className={adminTh}>{label}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-100">{result.data.map((file) => <tr key={file.id} className="hover:bg-gray-50">
              <td className="max-w-xs break-words px-5 py-3 font-medium text-gray-900">{file.original_name}</td>
              <td className="whitespace-nowrap px-5 py-3 text-gray-700">{size(file.byte_size)}</td>
              <td className="whitespace-nowrap px-5 py-3 text-gray-700"><time dateTime={file.created_at}>{date(file.created_at)}</time></td>
              <td className="px-5 py-3">{file.scan_status === "not_scanned" ? <Badge tone="gray">Not scanned</Badge> : file.scan_status === "clean" ? <Badge tone="green">Scanned</Badge> : <Badge tone="red">Unavailable</Badge>}</td>
              <td className="px-5 py-3"><button type="button" className={adminRowAction} aria-label={"Download " + file.original_name} disabled={!!busy || !["not_scanned", "clean"].includes(file.scan_status)} onClick={() => void download(file)}><Download className="h-3.5 w-3.5" aria-hidden />{busy === "download-" + file.id ? "Preparing..." : "Download"}</button></td>
            </tr>)}</tbody>
          </table></div>}
        <PageFooter label="File pages" summary={result.meta.total + (result.meta.total === 1 ? " file" : " files")} page={result.meta.current_page} lastPage={result.meta.last_page} disabled={!!busy || loading} onPage={setPage} />
      </div>}
    </div>}
    <AdminModal open={uploading && canUpload} guard={!!selected} closeDisabled={!!busy} title="Upload a file" description="PDF, JPEG or PNG, up to 10 MB. Files are not checked for viruses."
      onClose={closeUpload}>
      <form onSubmit={(event) => void upload(event)} className={modalForm}>
        <ModalBody>
          {uploadError && <Notice tone="error">{uploadError}</Notice>}
          {uncertain ? <>
            <Notice tone="warning">The upload may already be saved. Retry this same file to confirm it safely. Reloading the page clears it, so check your file list before starting another upload.</Notice>
            <p className="break-words text-sm">File waiting: <strong>{selected?.name}</strong></p>
          </> : <div>
            <label htmlFor="private-upload" className="block text-sm font-medium text-gray-700">Choose a file</label>
            <input id="private-upload" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={!!busy}
              onChange={(event) => { attempt.current.reset(); setSelected(event.target.files?.[0] ?? null); setUploadError(""); }}
              className="mt-2 block w-full cursor-pointer rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-[#573FD1] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white" />
            {selected && <p className="mt-2 text-xs text-gray-500">{size(selected.size)}</p>}
          </div>}
        </ModalBody>
        <ModalFooter>
          <button type="button" className={adminSecondary} disabled={!!busy} onClick={closeUpload}>{uncertain ? "Close" : "Cancel"}</button>
          <button className={adminPrimary} disabled={!selected || !!busy}>{busy === "upload" ? "Uploading..." : uncertain ? "Retry upload" : "Upload"}</button>
        </ModalFooter>
      </form>
    </AdminModal>
  </section>;
}
