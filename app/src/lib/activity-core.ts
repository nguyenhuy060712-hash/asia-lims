/**
 * NHẬT KÝ VÀ TRAO ĐỔI (Tài liệu 09 mục 11.3, 13) dùng chung cho phiếu yêu cầu và mẫu:
 * nhật ký do phần mềm ghi (audit_log) + ghi chú nội bộ + nhắn (nhắc tên → chuông) + tệp đính kèm, xếp theo thời gian.
 * Ghi chú chỉ thêm, không sửa/xóa.
 */
import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { Db } from "@/db/create";
import { activityNote, assignment, attachment, auditLog, noteMention, request, sample, user } from "@/db/schema";
import { LabError } from "./lab-core";

export type NoteEntity = "request" | "sample";
export const NOTE_KIND = { ghi_chu: "Ghi chú", nhan: "Nhắn" } as const;
export type NoteKind = keyof typeof NOTE_KIND;

/** Thêm ghi chú / tin nhắn. Nhắc tên người khác → họ nhận trong chuông; không tự báo cho mình (6.9.6). */
export async function addNote(db: Db, d: { entity: NoteEntity; entityId: string; kind?: NoteKind; body: string; mentions?: string[]; attachmentId?: string | null; userId: string }) {
  const body = d.body.trim();
  if (!body && !d.attachmentId) throw new LabError("Ghi nội dung (hoặc đính một tệp).");
  if (body.length > 2000) throw new LabError("Nội dung quá dài (tối đa 2.000 ký tự).");
  if (!(await entityExists(db, d.entity, d.entityId))) throw new LabError("Không tìm thấy hồ sơ.");
  const wanted = [...new Set((d.mentions ?? []).filter((x) => x && x !== d.userId))].slice(0, 20);
  const valid = wanted.length ? (await db.select({ id: user.id }).from(user).where(and(inArray(user.id, wanted), eq(user.active, true)))).map((x) => x.id) : [];
  if (valid.length !== wanted.length) throw new LabError("Người được nhắc không tồn tại hoặc đã bị khóa.");
  const kind: NoteKind = valid.length ? "nhan" : d.kind === "nhan" ? "nhan" : "ghi_chu";
  if (kind === "nhan" && !valid.length) throw new LabError("Chọn người cần nhắn.");
  const [n] = await db.insert(activityNote).values({ entity: d.entity, entityId: d.entityId, kind, body: body || "(tệp đính kèm)", mentions: valid, attachmentId: d.attachmentId ?? null, userId: d.userId }).returning();
  if (valid.length) await db.insert(noteMention).values(valid.map((userId) => ({ noteId: n.id, userId })));
  return n;
}

async function entityExists(db: Db, entity: NoteEntity, id: string) {
  if (entity === "request") return !!(await db.query.request.findFirst({ where: eq(request.id, id), columns: { id: true } }));
  return !!(await db.query.sample.findFirst({ where: eq(sample.id, id), columns: { id: true } }));
}

export type TimelineItem =
  | { kind: "log"; at: Date; who: string | null; action: string; reason: string | null; entity: string; entityId: string | null }
  | { kind: "note"; at: Date; who: string; noteKind: NoteKind; body: string; mentions: string[]; attachment: { id: string; name: string } | null }
  | { kind: "file"; at: Date; who: string | null; name: string; id: string; size: number };

/**
 * Dòng thời gian của phiếu (gồm cả mẫu và việc của phiếu) hoặc của một mẫu (gồm việc của mẫu): mới nhất trước.
 */
export async function timeline(db: Db, entity: NoteEntity, entityId: string, limit = 80): Promise<TimelineItem[]> {
  let sampleIds: string[];
  let requestId: string | null = null;
  if (entity === "request") {
    requestId = entityId;
    sampleIds = (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, entityId))).map((x) => x.id);
  } else {
    sampleIds = [entityId];
  }
  const asgIds = sampleIds.length ? (await db.select({ id: assignment.id }).from(assignment).where(inArray(assignment.sampleId, sampleIds))).map((x) => x.id) : [];
  const conds = [
    ...(requestId ? [and(eq(auditLog.entity, "phieu_yc"), eq(auditLog.entityId, requestId))] : []),
    ...(sampleIds.length ? [and(eq(auditLog.entity, "mau"), inArray(auditLog.entityId, sampleIds))] : []),
    ...(asgIds.length ? [and(eq(auditLog.entity, "chi_dinh_thu"), inArray(auditLog.entityId, asgIds))] : []),
  ];
  const logs = conds.length ? await db.select().from(auditLog).where(or(...conds)).orderBy(desc(auditLog.at)).limit(limit) : [];
  // Ghi chú: của phiếu thì gồm cả ghi chú trên từng mẫu; của mẫu thì chỉ của mẫu
  const noteConds = [
    ...(requestId ? [and(eq(activityNote.entity, "request"), eq(activityNote.entityId, requestId))] : []),
    ...(sampleIds.length ? [and(eq(activityNote.entity, "sample"), inArray(activityNote.entityId, sampleIds))] : []),
  ];
  const notes = await db.select({ n: activityNote, who: user.name }).from(activityNote).innerJoin(user, eq(user.id, activityNote.userId)).where(or(...noteConds)).orderBy(desc(activityNote.createdAt)).limit(limit);
  const fileConds = [
    ...(requestId ? [and(eq(attachment.entity, "request"), eq(attachment.entityId, requestId))] : []),
    ...(sampleIds.length ? [and(eq(attachment.entity, "sample"), inArray(attachment.entityId, sampleIds))] : []),
  ];
  const files = await db.select({ f: attachment, who: user.name }).from(attachment).leftJoin(user, eq(user.id, attachment.uploadedBy)).where(or(...fileConds)).orderBy(desc(attachment.createdAt)).limit(limit);
  const noteFileIds = new Set(notes.map((x) => x.n.attachmentId).filter(Boolean));
  const mentionIds = [...new Set(notes.flatMap((x) => x.n.mentions as string[]))];
  const names = mentionIds.length ? new Map((await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, mentionIds))).map((x) => [x.id, x.name])) : new Map<string, string>();
  const out: TimelineItem[] = [
    ...logs.map((l) => ({ kind: "log" as const, at: l.at, who: l.actorName, action: l.action, reason: l.reason, entity: l.entity, entityId: l.entityId })),
    ...notes.map((x) => {
      const f = files.find((y) => y.f.id === x.n.attachmentId);
      return { kind: "note" as const, at: x.n.createdAt, who: x.who, noteKind: x.n.kind as NoteKind, body: x.n.body, mentions: (x.n.mentions as string[]).map((id) => names.get(id) ?? "?"), attachment: f ? { id: f.f.id, name: f.f.name } : null };
    }),
    ...files.filter((x) => !noteFileIds.has(x.f.id)).map((x) => ({ kind: "file" as const, at: x.f.createdAt, who: x.who, name: x.f.name, id: x.f.id, size: x.f.size })),
  ];
  return out.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, limit);
}

/** Tệp của phiếu (gồm tệp trên từng mẫu) – thẻ Tệp */
export async function filesOf(db: Db, entity: NoteEntity, entityId: string) {
  const sampleIds = entity === "request" ? (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, entityId))).map((x) => x.id) : [entityId];
  const conds = [
    ...(entity === "request" ? [and(eq(attachment.entity, "request"), eq(attachment.entityId, entityId))] : []),
    ...(sampleIds.length ? [and(eq(attachment.entity, "sample"), inArray(attachment.entityId, sampleIds))] : []),
  ];
  return db.select({ f: attachment, who: user.name }).from(attachment).leftJoin(user, eq(user.id, attachment.uploadedBy)).where(or(...conds)).orderBy(desc(attachment.createdAt));
}

/** Tin nhắc tên chưa xem của một người (chuông) – mỗi dòng trỏ về đúng hồ sơ */
export async function unreadMentions(db: Db, userId: string) {
  const rows = await db.select({ m: noteMention, n: activityNote, who: user.name }).from(noteMention)
    .innerJoin(activityNote, eq(activityNote.id, noteMention.noteId)).innerJoin(user, eq(user.id, activityNote.userId))
    .where(and(eq(noteMention.userId, userId), isNull(noteMention.readAt))).orderBy(desc(activityNote.createdAt));
  const sids = rows.filter((r) => r.n.entity === "sample").map((r) => r.n.entityId);
  const reqOfSample = sids.length ? new Map((await db.select({ id: sample.id, r: sample.requestId }).from(sample).where(inArray(sample.id, sids))).map((x) => [x.id, x.r])) : new Map<string, string>();
  return rows.map((r) => ({ id: r.m.id, who: r.who, body: r.n.body, at: r.n.createdAt, href: r.n.entity === "request" ? `/tiep-nhan/${r.n.entityId}` : `/mau/${r.n.entityId}`, requestId: r.n.entity === "request" ? r.n.entityId : reqOfSample.get(r.n.entityId) ?? null }));
}

/** Mở hồ sơ = đã xem các tin nhắc tên mình trên hồ sơ đó (và trên các mẫu của phiếu) */
export async function markMentionsRead(db: Db, userId: string, entity: NoteEntity, entityId: string) {
  const sampleIds = entity === "request" ? (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, entityId))).map((x) => x.id) : [entityId];
  const noteIds = (await db.select({ id: activityNote.id }).from(activityNote).where(or(
    ...(entity === "request" ? [and(eq(activityNote.entity, "request"), eq(activityNote.entityId, entityId))] : []),
    ...(sampleIds.length ? [and(eq(activityNote.entity, "sample"), inArray(activityNote.entityId, sampleIds))] : []),
  ))).map((x) => x.id);
  if (!noteIds.length) return 0;
  const r = await db.update(noteMention).set({ readAt: new Date() }).where(and(eq(noteMention.userId, userId), isNull(noteMention.readAt), inArray(noteMention.noteId, noteIds))).returning({ id: noteMention.id });
  return r.length;
}
