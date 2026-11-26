import { permissionGroups, PERMISSIONS, type Permission } from "@/lib/permissions";
import { ActionForm } from "@/components/action-form";
import { saveRoleAction } from "../actions";

type R = { id: string; code: string; name: string; description: string; requires2fa: boolean; system: boolean; perms: string[] } | null;

export function RoleForm({ r }: { r: R }) {
  const groups = permissionGroups();
  return (
    <ActionForm action={saveRoleAction}>
      <input type="hidden" name="id" value={r?.id ?? ""} />
      <div className="grid g-3">
        <div className="field"><label htmlFor="name">Tên vai trò</label><input id="name" name="name" className="inp" defaultValue={r?.name} required /></div>
        <div className="field">
          <label htmlFor="code">Mã vai trò</label>
          <input id="code" name="code" className="inp mono" defaultValue={r?.code} required={!r} readOnly={!!r} placeholder="vi_du_ma" />
          <span className="hint">{r ? "Mã không đổi được sau khi tạo." : "Chữ thường không dấu, dùng dấu gạch dưới."}</span>
        </div>
        <div className="field"><label htmlFor="description">Mô tả</label><input id="description" name="description" className="inp" defaultValue={r?.description} /></div>
      </div>
      <label className="check"><input type="checkbox" name="requires2fa" defaultChecked={r?.requires2fa} /> <span><b style={{ fontWeight: 500 }}>Bắt buộc xác thực 2 lớp</b><span className="sm muted" style={{ display: "block" }}>Khuyến nghị cho vai trò duyệt phiếu, soát xét, quản trị.</span></span></label>
      <div className="perm-grid">
        {groups.map((g) => (
          <fieldset key={g.group} className="perm-grp">
            <legend className="eyebrow" style={{ padding: "0 4px" }}>{g.group}</legend>
            {g.items.map((it) => (
              <label key={it.code} className="check">
                <input type="checkbox" name="perms" value={it.code} defaultChecked={r?.perms.includes(it.code)} />
                <span>{it.label}<span className="mono sm muted" style={{ display: "block" }}>{it.code}</span></span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className="acts"><button type="submit" className="btn pri">{r ? "Lưu vai trò" : "Tạo vai trò"}</button></div>
    </ActionForm>
  );
}

export const permLabel = (p: string) => PERMISSIONS[p as Permission]?.label ?? p;
