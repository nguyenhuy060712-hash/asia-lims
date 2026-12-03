import path from "node:path";
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { ReportSnapshot } from "../report-core";
import { readStored } from "../files";

/** Ảnh trong kho tệp (logo, chữ ký) → data URL cho PDF; thiếu/hỏng thì bỏ qua (phiếu vẫn in) */
async function imageData(p: string | null | undefined): Promise<string | null> {
  if (!p) return null;
  try {
    const buf = await readStored(p);
    const mime = p.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch { return null; }
}
type Assets = { logo: string | null; sig: { tester: string | null; reviewer: string | null; approver: string | null } };

/**
 * MẪU IN PHIẾU KẾT QUẢ (Tài liệu 03 mục 10): ghép từ khối – Tiêu đề · Thông tin mẫu · Bảng kết quả · Phụ lục ·
 * Sai lệch phương pháp · (Kết luận – mặc định không in) · Chữ ký 3 cấp · Điều khoản · Chân trang (Trang x/y, số phiếu, QR).
 * Thêm nhóm vật liệu mới không phải vẽ lại phiếu: chỉ khác bảng kết quả & phụ lục (lấy từ biểu mẫu tính).
 */
const fontDir = path.join(/* turbopackIgnore: true */ process.cwd(), "assets", "fonts");
let fontsReady = false;
function ensureFonts() {
  if (fontsReady) return;
  Font.register({
    family: "Tinos",
    fonts: [
      { src: path.join(/* turbopackIgnore: true */ fontDir, "Tinos_400Regular.ttf") },
      { src: path.join(/* turbopackIgnore: true */ fontDir, "Tinos_700Bold.ttf"), fontWeight: 700 },
      { src: path.join(/* turbopackIgnore: true */ fontDir, "Tinos_400Regular_Italic.ttf"), fontStyle: "italic" },
    ],
  });
  Font.registerHyphenationCallback((w) => [w]); // không ngắt chữ tiếng Việt
  fontsReady = true;
}

const S = StyleSheet.create({
  page: { fontFamily: "Tinos", fontSize: 10.5, paddingTop: 36, paddingBottom: 54, paddingHorizontal: 42, color: "#111" },
  head: { flexDirection: "row", borderBottom: "1.2pt solid #111", paddingBottom: 6, marginBottom: 10 },
  company: { flex: 1 },
  bold: { fontWeight: 700 },
  small: { fontSize: 9 },
  tiny: { fontSize: 8, color: "#444" },
  title: { fontSize: 15, fontWeight: 700, textAlign: "center", marginTop: 4 },
  sub: { textAlign: "center", marginBottom: 10 },
  kv: { flexDirection: "row", marginBottom: 2.5 },
  k: { width: 128, color: "#333" },
  v: { flex: 1 },
  table: { borderTop: "0.8pt solid #333", borderLeft: "0.8pt solid #333", marginTop: 8 },
  tr: { flexDirection: "row" },
  th: { borderRight: "0.8pt solid #333", borderBottom: "0.8pt solid #333", padding: 3, fontWeight: 700, backgroundColor: "#eee", textAlign: "center", fontSize: 9.5 },
  td: { borderRight: "0.8pt solid #333", borderBottom: "0.8pt solid #333", padding: 3, fontSize: 9.5 },
  sec: { fontWeight: 700, marginTop: 10, marginBottom: 2 },
  signs: { flexDirection: "row", marginTop: 18 },
  sign: { flex: 1, alignItems: "center" },
  footer: { position: "absolute", bottom: 22, left: 42, right: 42, flexDirection: "row", borderTop: "0.6pt solid #999", paddingTop: 4, fontSize: 8, color: "#444" },
});

type TS = { textAlign?: "center" | "left" | "right"; fontWeight?: number; textDecoration?: "line-through" | "none" };
const Cell = ({ w, children, style }: { w: number | string; children?: React.ReactNode; style?: TS }) => <View style={[S.td, { width: w }]}><Text style={style ?? {}}>{children}</Text></View>;
const H = ({ w, children }: { w: number | string; children?: React.ReactNode }) => <View style={[S.th, { width: w }]}><Text>{children}</Text></View>;

function KV({ k, v }: { k: string; v?: string | null }) {
  if (!v) return null;
  return <View style={S.kv}><Text style={S.k}>{k}</Text><Text style={S.v}>{v}</Text></View>;
}

function SignBox({ title, name, img }: { title: string; name: string; img: string | null }) {
  return (
    <View style={S.sign}>
      <Text style={S.bold}>{title}</Text>
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      {img ? <Image src={img} style={{ height: 46, maxWidth: 140, objectFit: "contain" }} /> : <View style={{ height: 46 }} />}
      <Text>{name}</Text>
    </View>
  );
}

function ReportDoc({ s, qr, a }: { s: ReportSnapshot; qr: string; a: Assets }) {
  const dates = s.testedFrom === s.testedTo ? fmt(s.testedFrom) : `${fmt(s.testedFrom)} – ${fmt(s.testedTo)}`;
  return (
    <Document title={`Phiếu kết quả ${s.no}`} author={s.company.name} subject={s.sample.nameRaw} creator="ASIA LIMS" producer="ASIA LIMS">
      <Page size="A4" style={S.page}>
        <View style={S.head} fixed>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          {a.logo && <Image src={a.logo} style={{ width: 54, height: 54, objectFit: "contain", marginRight: 8 }} />}
          <View style={S.company}>
            <Text style={S.bold}>{s.company.name}</Text>
            <Text style={S.bold}>{s.company.lab}</Text>
            {s.company.address ? <Text style={S.small}>{s.company.address}</Text> : null}
            {(s.company.phone || s.company.email) && <Text style={S.small}>{[s.company.phone && `ĐT: ${s.company.phone}`, s.company.email && `Email: ${s.company.email}`].filter(Boolean).join(" · ")}</Text>}
          </View>
          <View style={{ alignItems: "center", width: 74 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={qr} style={{ width: 58, height: 58 }} />
            <Text style={S.tiny}>Quét để xác thực</Text>
          </View>
        </View>

        <Text style={S.title}>PHIẾU KẾT QUẢ THỬ NGHIỆM</Text>
        <Text style={S.sub}>Số: {s.no}{s.replaces ? `  (thay thế phiếu ${s.replaces.no})` : ""}</Text>
        {s.replaces && <Text style={[S.small, { textAlign: "center", marginTop: -6, marginBottom: 8 }]}>Lý do phát hành bản thay thế: {s.replaces.reason}</Text>}
        {s.supplementOf && <Text style={[S.small, { textAlign: "center", marginTop: -6, marginBottom: 8 }]}>Bổ sung cho phiếu {s.supplementOf.no} ngày {fmt(s.supplementOf.issuedOn)}</Text>}

        <KV k="Số phiếu yêu cầu:" v={s.request.no} />
        <KV k="Số hợp đồng:" v={s.request.contractNo} />
        <KV k="Số tham chiếu khách hàng:" v={s.request.customerRef} />
        <KV k="Khách hàng:" v={s.request.customerName} />
        <KV k="Địa chỉ:" v={s.request.customerAddress} />
        <KV k="Biên bản giao mẫu:" v={s.request.deliveryRecord} />
        <KV k="Tem niêm phong:" v={s.sample.sealNo} />
        <KV k="Tên mẫu:" v={s.sample.nameRaw} />
        <KV k="Mã mẫu:" v={s.sample.code} />
        <KV k="Đặc điểm mẫu:" v={s.sample.attrs} />
        <KV k="Nguồn gốc mẫu:" v={s.sample.origin} />
        <KV k="Nơi lấy mẫu:" v={s.sample.samplingPlace} />
        {s.request.sampledBy !== undefined && <KV k="Người lấy mẫu:" v={s.request.sampledBy || "Khách hàng lấy và gửi mẫu"} />}
        <KV k="Mục đích thử nghiệm:" v={s.request.purpose} />
        <KV k="Số chứng nhận:" v={s.request.certNo} />
        <KV k="Tiêu chuẩn thử nghiệm:" v={s.standards.join("; ")} />
        <KV k="Thiết bị thử nghiệm:" v={s.equipment.join("; ")} />
        <KV k="Điều kiện môi trường:" v={s.environment} />
        <KV k="Ngày nhận mẫu:" v={fmt(s.sample.receivedOn)} />
        <KV k="Ngày thử nghiệm:" v={dates} />
        <KV k="Ngày báo cáo:" v={fmt(s.issuedOn)} />
        {/* Tài liệu 12 bỏ ô chọn lưu mẫu (ASIA ghi sổ ngoài) → không tự khẳng định “Có”; chỉ in khi đã ghi rõ là không lưu */}
        {s.request.retainSample === false && <KV k="Lưu mẫu:" v="Không lưu mẫu" />}

        <View style={S.table}>
          <View style={S.tr} fixed><H w="7%">STT</H><H w="38%">Chỉ tiêu thử nghiệm</H><H w="10%">Đơn vị</H><H w="17%">Kết quả</H><H w="28%">Mức yêu cầu</H></View>
          {s.rows.map((r) => (
            <View key={r.stt} style={S.tr} wrap={false}>
              <Cell w="7%" style={{ textAlign: "center" }}>{r.stt}</Cell>
              <Cell w="38%">{r.name}{r.outsourced ? " (*)" : ""}{r.notDeclared ? " (**)" : ""}{r.note ? ` – ${r.note}` : ""}</Cell>
              <Cell w="10%" style={{ textAlign: "center" }}>{r.unit}</Cell>
              <Cell w="17%" style={{ textAlign: "center", fontWeight: 700 }}>{r.result}</Cell>
              <Cell w="28%">{r.requirement}</Cell>
            </View>
          ))}
        </View>
        {s.rows.some((r) => r.outsourced) && <Text style={[S.small, { marginTop: 3 }]}>(*) Chỉ tiêu do đơn vị thầu phụ thực hiện.</Text>}
        {s.rows.some((r) => r.notDeclared) && <Text style={[S.small, { marginTop: 2 }]}>(**) Chỉ tiêu chưa có trong danh mục năng lực thử nghiệm phòng đã công bố.</Text>}
        {s.partialNote && <Text style={[S.small, { marginTop: 4, fontWeight: 700 }]}>{s.partialNote}</Text>}
        {(s.notPerformed ?? []).map((t, i) => <Text key={"np" + i} style={[S.small, { marginTop: 2 }]}>{t}</Text>)}
        {s.request.printNote && <Text style={[S.small, { marginTop: 4, fontStyle: "italic" }]}>Ghi chú: {s.request.printNote}</Text>}
        {s.deviations.length > 0 && (
          <View><Text style={S.sec}>Sai lệch so với phương pháp thử:</Text>{s.deviations.map((d, i) => <Text key={i} style={S.small}>– {d}</Text>)}</View>
        )}
        {s.conclusion && <View><Text style={S.sec}>Kết luận:</Text><Text>{s.conclusion}</Text>{s.decisionRule && <Text style={[S.small, { marginTop: 2, fontStyle: "italic" }]}>{s.decisionRule}</Text>}</View>}

        <View style={S.signs} wrap={false}>
          {s.signers.single ? (
            // O10: một người làm trọn – một ô ký đúng sự thật, không lặp tên ở ba ô
            <SignBox title={`THỬ NGHIỆM VÀ PHÊ DUYỆT
${s.signers.approverTitle}`} name={s.signers.approver} img={a.sig.approver} />
          ) : (
            <>
              <SignBox title="THỬ NGHIỆM VIÊN" name={s.signers.testers.join(", ")} img={a.sig.tester} />
              <SignBox title="TRƯỞNG PHÒNG" name={s.signers.reviewer} img={a.sig.reviewer} />
              <SignBox title={s.signers.approverTitle} name={s.signers.approver} img={a.sig.approver} />
            </>
          )}
        </View>

        <View style={{ marginTop: 14 }} wrap={false}>
          {s.clauses.map((c, i) => <Text key={i} style={S.tiny}>{i + 1}. {c}</Text>)}
        </View>

        {s.details.length > 0 && (
          <View break>
            <Text style={[S.title, { fontSize: 13 }]}>PHỤ LỤC – SỐ LIỆU CHI TIẾT</Text>
            <Text style={S.sub}>Kèm phiếu kết quả số {s.no}</Text>
            {s.details.map((d, di) => {
              const w = `${Math.floor(80 / Math.max(d.columns.length, 1))}%`;
              return (
                <View key={di} style={{ marginBottom: 10 }} wrap={false}>
                  <Text style={S.sec}>{di + 1}. {d.title}</Text>
                  <View style={S.table}>
                    <View style={S.tr}><H w="20%">{d.rowLabel}</H>{d.columns.map((c) => <H key={c} w={w}>{c}</H>)}</View>
                    {d.rows.map((r) => (
                      <View key={r.label} style={S.tr}>
                        <Cell w="20%" style={{ textAlign: "center" }}>{r.label}{r.rejected ? " (loại)" : ""}</Cell>
                        {r.values.map((v, i) => <Cell key={i} w={w} style={{ textAlign: "center", textDecoration: r.rejected ? "line-through" : "none" }}>{v}</Cell>)}
                      </View>
                    ))}
                  </View>
                  {d.notes.map((n, i) => <Text key={i} style={[S.small, { marginTop: 2 }]}>{n}</Text>)}
                </View>
              );
            })}
          </View>
        )}

        <View style={S.footer} fixed>
          <Text style={{ flex: 1 }}>Phiếu số {s.no} · Mã mẫu {s.sample.code}</Text>
          <Text render={({ pageNumber, totalPages }) => `Trang ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

function fmt(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export async function renderReportPdf(s: ReportSnapshot): Promise<Buffer> {
  ensureFonts();
  const qr = await QRCode.toDataURL(s.verifyUrl, { margin: 0, width: 240, errorCorrectionLevel: "M" });
  const sf = s.signers.signatureFiles;
  const a: Assets = { logo: await imageData(s.company.logoFile), sig: { tester: await imageData(sf?.tester), reviewer: await imageData(sf?.reviewer), approver: await imageData(sf?.approver) } };
  return renderToBuffer(<ReportDoc s={s} qr={qr} a={a} />);
}
