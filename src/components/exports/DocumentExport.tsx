import { ApiError, apiFetch, BASE_URL } from "@/api/client/apClient";
import { CommandState, secondary, useCommand } from "@/components/visits/visitWorkspace";
import { IS_DEMO } from "@/config/dataSource";
import { useAuth } from "@/context/AuthContext";
import { useAuthStore } from "@/store/useAuthStore";
import { useState } from "react";

export type ExportReport = "activity" | "trend" | "inventory" | "positions" | "movements" | "billing" | "accounts" | "hmo";
type ExportInput =
  | { kind: "report"; format: "html" | "csv"; report_key: ExportReport; filters: Record<string, string | number> }
  | { kind: "invoice" | "receipt" | "prescription" | "clinical" | "result"; format: "html"; source_id: number };
type DocumentReceipt = { id: number; kind: ExportInput["kind"]; format: ExportInput["format"]; expires_at: string };

function ExportAction({ input }: { input: ExportInput }) {
  const [record, setRecord] = useState<DocumentReceipt>();
  const [attempt, setAttempt] = useState(0);
  return <Generate key={attempt} input={input} record={record} onSaved={setRecord}
    reset={() => { setRecord(undefined); setAttempt((number) => number + 1); }} />;
}

function Generate({ input, record, onSaved, reset }: {
  input: ExportInput; record?: DocumentReceipt; onSaved: (record: DocumentReceipt) => void; reset: () => void;
}) {
  const command = useCommand(async (data: ExportInput, key) => {
    const response = await apiFetch<{ data: DocumentReceipt }>("/exports", { method: "POST", data, headers: { "Idempotency-Key": key } });
    const saved = response?.data;
    if (!Number.isSafeInteger(saved?.id) || saved.id < 1 || saved.kind !== data.kind ||
      saved.format !== data.format || !Number.isFinite(Date.parse(saved.expires_at))) {
      throw new ApiError("The server did not confirm the generated document.", 200, "invalid_response");
    }
    return saved;
  }, onSaved);
  const filePath = record ? BASE_URL + "/exports/" + record.id : "";
  return <div className="space-y-2">
    <CommandState command={command} reload={reset} />
    {record && Date.parse(record.expires_at) > Date.now() ? <div className="flex flex-wrap gap-2">
      {record.format === "html" && <a className={secondary} href={filePath + "/print"} target="_blank" rel="noopener noreferrer">Open print view</a>}
      <a className={secondary} href={filePath + "/download"} target="_blank" rel="noopener noreferrer">Download {record.format.toUpperCase()}</a>
      <button type="button" className={secondary} onClick={reset}>Generate another copy</button>
    </div> : <button type="button" className={secondary} disabled={command.busy || command.blocked}
      onClick={() => void command.submit(() => input)}>
      {command.busy ? "Generating…" : command.uncertain ? "Retry export" : input.format === "csv" ? "Prepare CSV" : "Prepare print copy"}
    </button>}
  </div>;
}

export default function DocumentExport({ input }: { input: ExportInput }) {
  const { user } = useAuth();
  const revision = useAuthStore((state) => state.revision);
  if (IS_DEMO || !["exports.generate", "exports.download"].every((permission) => user?.permissions?.includes(permission))) return null;
  return <ExportAction key={JSON.stringify([revision, input])} input={input} />;
}
