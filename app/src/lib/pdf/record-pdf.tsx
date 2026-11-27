import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, configVersion, dataRevision, request, sample, testParameter, testSession, user } from "@/db/schema";
import type { FormSpec } from "@/engine/types";
import { companyInfo } from "../report-core";
import { ASG_STATUS, groupSetup, type StoredResult } from "../lab-core";

/**
 * BIÊN BẢN THỬ NGHIỆM (A7) – bản in nội bộ số liệu gốc của một mẫu: số đo từng viên, giá trị tính, kết quả,
 * thiết bị, môi trường, người thử, phiên bản biểu mẫu, số lần sửa. Dùng lưu hồ sơ / đánh giá nội bộ (ISO/IEC 17025 mục 7.5).
 */
const fontDir = path.join(/* turbopackIgnore: true */ process.cwd(), "assets", "fonts");
let ready = false;
function fonts() {
  if (ready) return;
  Font.register({ family: "Tinos", fonts: [
    { src: path.join(/* turbopackIgnore: true */ fontDir, "Tinos_400Regular.ttf") },
    { src: path.join(/* turbopackIgnore: true */ fontDir, "Tinos_700Bold.ttf"), fontWeight: 700 },
    { src: path.join(/* turbopackIgnore: true */ fontDir, "Tinos_400Regular_Italic.ttf"), fontStyle: "italic" },
  ] });
  Font.registerHyphenationCallback((w) => [w]);
  ready = true;
}

type Block = {
  title: string; standard: string; formVersion: string; attempt: number; status: string;
  session: string; mode: string; equipment: string; environment: string; tester: string; enteredAt: string; reviewer: string;
  rowLabel: string; columns: string[]; rows: { label: string; values: string[]; rejected: boolean }[];
  singles: { label: string; value: string }[]; results: string[]; deviations: string[]; revisions: number; lastReason: string | null;
};
export type RecordData = { company: string; lab: string; sampleCode: string; sampleName: string; requestNo: string; receivedOn: string; attrs: string; printedAt: string; blocks: Block[] };

const num = (v: unknown) => (v == null || v === "" ? "–" : typeof v === "number" ? v.toLocaleString("vi-VN", { maximumFractionDigits: 6 }) : String(v));
const dt = (d: Date | null | undefined) => (d ? d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" }) : "–");

export async function buildRecord(db: Db, sampleId: string): Promise<RecordData | null> {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) return null;
  const r = await db.query.request.findFirst({ where: eq(request.id, s.requestId) });
  const list = (await db.select().from(assignment).where(eq(assignment.sampleId, sampleId)).orderBy(asc(assignment.createdAt))).filter((a) => a.status !== "huy" && (a.inputs || a.result));
  const params = await db.select().from(testParameter).where(inArray(testParameter.id, list.map((a) => a.parameterId).concat("_")));
  const cfgIds = list.map((a) => a.formConfigId).filter((x): x is string => !!x);
  const cfgs = cfgIds.length ? await db.select().from(configVersion).where(inArray(configVersion.id, cfgIds)) : [];
  const sessIds = list.map((a) => a.sessionId).filter((x): x is string => !!x);
  const sessions = sessIds.length ? await db.select().from(testSession).where(inArray(testSession.id, sessIds)) : [];
  const uids = [...new Set(list.flatMap((a) => [a.enteredBy, a.reviewedBy]).filter((x): x is string => !!x))];
  const users = uids.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, uids)) : [];
  const revs = list.length ? await db.select().from(dataRevision).where(inArray(dataRevision.assignmentId, list.map((a) => a.id))).orderBy(asc(dataRevision.at)) : [];
  const company = await companyInfo(db);
  const setup = r ? await groupSetup(db, r.groupNo, r.receivedOn) : null;
  const name = (id: string | null) => users.find((u) => u.id === id)?.name ?? "–";

  const blocks: Block[] = list.map((a) => {
    const p = params.find((x) => x.id === a.parameterId)!;
    const cfg = cfgs.find((x) => x.id === a.formConfigId);
    const spec = cfg?.content as FormSpec | undefined;
    const res = a.result as StoredResult | null;
    const inp = (a.inputs ?? {}) as Record<string, unknown>;
    const ss = sessions.find((x) => x.id === a.sessionId);
    const rowIn = spec?.inputs.filter((f) => f.perRow) ?? [];
    const rowCalc = spec?.formulas.filter((f) => (f.perRow || f.series) && f.label) ?? [];
    const labels = res?.rowLabels ?? [];
    const myRevs = revs.filter((x) => x.assignmentId === a.id);
    const edits = myRevs.filter((x) => x.kind === "sua");
    return {
      title: p.name, standard: spec?.standard ?? p.standards ?? "", formVersion: cfg ? `${cfg.code} phiên bản ${cfg.version}` : "Không có biểu mẫu tính (nhập trực tiếp)",
      attempt: a.attempt, status: ASG_STATUS[a.status] ?? a.status,
      session: ss?.code ?? "–", mode: ss ? (ss.mode === "giay" ? "Ghi giấy rồi nhập lại" : "Nhập trực tiếp") : "–",
      equipment: ss ? (ss.equipment as { code: string; name: string }[]).map((e) => `${e.name} (${e.code})`).join("; ") : "–",
      environment: ss?.temperature != null ? `${num(ss.temperature)} °C${ss.humidity != null ? `; ${num(ss.humidity)} %` : ""}` : "–",
      tester: name(a.enteredBy), enteredAt: dt(a.enteredAt), reviewer: a.reviewedBy ? `${name(a.reviewedBy)} · ${dt(a.reviewedAt)}` : "Chưa soát xét",
      rowLabel: spec?.rows.label ?? "", columns: [...rowIn.map((f) => `${f.label}${f.unit ? ` (${f.unit})` : ""}`), ...rowCalc.map((f) => `${f.label}${f.unit ? ` (${f.unit})` : ""} *`)],
      rows: labels.map((l, i) => ({ label: l, rejected: res?.rejected.includes(i) ?? false, values: [...rowIn.map((f) => num((inp[f.key] as unknown[] | undefined)?.[i])), ...rowCalc.map((f) => { const v = res?.rows[f.key]?.[i]; return v == null ? "–" : Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 4 }); })] })),
      singles: (spec?.inputs.filter((f) => !f.perRow) ?? []).map((f) => ({ label: `${f.label}${f.unit ? ` (${f.unit})` : ""}`, value: num(inp[f.key]) })),
      results: res?.results.map((x) => `${x.label}: ${x.values ? x.values.join(" · ") : x.published}${x.unit ? ` ${x.unit}` : ""}${(() => { const ch = res.checks.filter((c) => c.result === x.key); return ch.length ? ` (YC ${ch.map((c) => c.print).join("; ")}${ch.some((c) => c.pass === false) ? " – không đạt" : ch.every((c) => c.pass) ? " – đạt" : ""})` : ""; })()}`) ?? [],
      deviations: (a.deviations as { text: string }[]).map((d) => d.text),
      revisions: edits.length, lastReason: edits.at(-1)?.reason ?? null,
    };
  });
  return {
    company: company.name, lab: company.lab, sampleCode: s.code ?? "", sampleName: s.nameRaw, requestNo: r?.no ?? "", receivedOn: r?.receivedOn ?? "",
    attrs: Object.entries(s.attrs as Record<string, unknown>).map(([k, v]) => { const d = setup?.attrs.find((x) => x.key === k); return `${d?.label ?? k}: ${d?.options?.find((o) => o.value === v)?.label ?? num(v)}${d?.unit ? ` ${d.unit}` : ""}`; }).join("; "), printedAt: dt(new Date()), blocks,
  };
}

const S = StyleSheet.create({
  page: { fontFamily: "Tinos", fontSize: 9.5, paddingTop: 30, paddingBottom: 46, paddingHorizontal: 34, color: "#111" },
  b: { fontWeight: 700 }, small: { fontSize: 8.5 }, tiny: { fontSize: 7.5, color: "#555" },
  title: { fontSize: 14, fontWeight: 700, textAlign: "center", marginVertical: 6 },
  sec: { fontWeight: 700, fontSize: 10.5, marginTop: 10, marginBottom: 3, paddingBottom: 2, borderBottom: "0.6pt solid #888" },
  kv: { flexDirection: "row", marginBottom: 1.5 }, k: { width: 110, color: "#333" }, v: { flex: 1 },
  table: { borderTop: "0.7pt solid #333", borderLeft: "0.7pt solid #333", marginTop: 4 },
  tr: { flexDirection: "row" },
  th: { borderRight: "0.7pt solid #333", borderBottom: "0.7pt solid #333", padding: 2, fontWeight: 700, backgroundColor: "#eee", textAlign: "center", fontSize: 8 },
  td: { borderRight: "0.7pt solid #333", borderBottom: "0.7pt solid #333", padding: 2, fontSize: 8.5, textAlign: "center" },
  footer: { position: "absolute", bottom: 18, left: 34, right: 34, flexDirection: "row", borderTop: "0.5pt solid #999", paddingTop: 3, fontSize: 7.5, color: "#555" },
});
const KV = ({ k, v }: { k: string; v: string }) => <View style={S.kv}><Text style={S.k}>{k}</Text><Text style={S.v}>{v}</Text></View>;

function RecordDoc({ d }: { d: RecordData }) {
  return (
    <Document title={`Biên bản thử nghiệm ${d.sampleCode}`} author={d.company} creator="ASIA LIMS" producer="ASIA LIMS">
      <Page size="A4" style={S.page}>
        <Text style={S.b}>{d.company}</Text>
        <Text style={S.b}>{d.lab}</Text>
        <Text style={S.title}>BIÊN BẢN THỬ NGHIỆM (SỐ LIỆU GỐC)</Text>
        <Text style={[S.small, { textAlign: "center", marginBottom: 6, fontStyle: "italic" }]}>Tài liệu nội bộ – không gửi khách hàng</Text>
        <KV k="Mã mẫu:" v={d.sampleCode} />
        <KV k="Tên mẫu:" v={d.sampleName} />
        <KV k="Phiếu yêu cầu:" v={`${d.requestNo} · nhận ngày ${d.receivedOn.split("-").reverse().join("/")}`} />
        {d.attrs && <KV k="Thuộc tính khai:" v={d.attrs} />}
        {d.blocks.length === 0 && <Text style={{ marginTop: 12 }}>Mẫu chưa có số liệu.</Text>}
        {d.blocks.map((b, i) => {
          const w = `${Math.floor(88 / Math.max(b.columns.length, 1))}%`;
          return (
            <View key={i} wrap={b.rows.length > 12}>
              <Text style={S.sec}>{i + 1}. {b.title}{b.attempt > 1 ? ` – thử lại lần ${b.attempt}` : ""} · {b.status}</Text>
              <KV k="Phương pháp:" v={b.standard} />
              <KV k="Biểu mẫu tính:" v={b.formVersion} />
              <KV k="Phiên thử:" v={`${b.session} · ${b.mode}`} />
              <KV k="Thiết bị:" v={b.equipment} />
              <KV k="Môi trường:" v={b.environment} />
              <KV k="Người thử / lúc:" v={`${b.tester} · ${b.enteredAt}`} />
              <KV k="Soát xét:" v={b.reviewer} />
              {b.singles.map((x) => <KV key={x.label} k={`${x.label}:`} v={x.value} />)}
              {b.rows.length > 0 && (
                <View style={S.table}>
                  <View style={S.tr}><View style={[S.th, { width: "12%" }]}><Text>{b.rowLabel}</Text></View>{b.columns.map((c) => <View key={c} style={[S.th, { width: w }]}><Text>{c}</Text></View>)}</View>
                  {b.rows.map((r) => (
                    <View key={r.label} style={S.tr} wrap={false}>
                      <View style={[S.td, { width: "12%" }]}><Text>{r.label}{r.rejected ? " (loại)" : ""}</Text></View>
                      {r.values.map((v, j) => <View key={j} style={[S.td, { width: w }]}><Text>{v}</Text></View>)}
                    </View>
                  ))}
                </View>
              )}
              {b.rows.length > 0 && <Text style={S.tiny}>* Cột do phần mềm tính từ số đo.</Text>}
              {b.results.map((x, j) => <Text key={j} style={{ marginTop: 2 }}><Text style={S.b}>Kết quả: </Text>{x}</Text>)}
              {b.deviations.map((x, j) => <Text key={j} style={[S.small, { marginTop: 2 }]}>Sai lệch phương pháp: {x}</Text>)}
              {b.revisions > 0 && <Text style={[S.small, { marginTop: 2 }]}>Số liệu đã sửa {b.revisions} lần sau khi chốt{b.lastReason ? ` – lần cuối: ${b.lastReason}` : ""} (xem lịch sử trên phần mềm).</Text>}
            </View>
          );
        })}
        <View style={{ flexDirection: "row", marginTop: 22 }} wrap={false}>
          <View style={{ flex: 1, alignItems: "center" }}><Text style={S.b}>NGƯỜI THỬ NGHIỆM</Text><Text style={S.tiny}>(ký, ghi rõ họ tên)</Text></View>
          <View style={{ flex: 1, alignItems: "center" }}><Text style={S.b}>NGƯỜI KIỂM TRA</Text><Text style={S.tiny}>(ký, ghi rõ họ tên)</Text></View>
        </View>
        <View style={S.footer} fixed>
          <Text style={{ flex: 1 }}>Biên bản thử nghiệm · {d.sampleCode} · in lúc {d.printedAt}</Text>
          <Text render={({ pageNumber, totalPages }) => `Trang ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function renderRecordPdf(d: RecordData): Promise<Buffer> {
  fonts();
  return renderToBuffer(<RecordDoc d={d} />);
}
