type R = { id: string; name: string; description: string; requires2fa: boolean };

export function RoleCheckboxes({ roles, selected = [] }: { roles: R[]; selected?: string[] }) {
  return (
    <div className="field">
      <span className="label">Vai trò</span>
      <div className="grid g-2" style={{ gap: 8 }}>
        {roles.map((r) => (
          <label key={r.id} className="check">
            <input type="checkbox" name="roles" value={r.id} defaultChecked={selected.includes(r.id)} />
            <span>
              <b style={{ fontWeight: 500 }}>{r.name}</b>
              {r.requires2fa && <span className="badge warn" style={{ marginLeft: 6 }}>Bắt buộc 2 lớp</span>}
              <span className="sm muted" style={{ display: "block" }}>{r.description}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
