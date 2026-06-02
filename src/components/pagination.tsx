interface Props {
    total: number
    page: number
    pageSize: number
    onPageChange: (page: number) => void
    onPageSizeChange: (size: number) => void
}

const PAGE_SIZES = [10, 20, 50, 100]

export default function Pagination({ total, page, pageSize, onPageChange, onPageSizeChange }: Props) {
    const totalPages = Math.ceil(total / pageSize)
    const start = (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, total)

    if (total === 0) return null

    const btnStyle = (active?: boolean, disabled?: boolean): React.CSSProperties => ({
        padding: "6px 12px",
        fontSize: "13px",
        border: "1px solid var(--ibm-gray-20)",
        background: active ? "var(--ibm-blue)" : "#fff",
        color: active ? "#fff" : disabled ? "var(--ibm-gray-30)" : "var(--ibm-gray-70)",
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "IBM Plex Sans",
        borderRadius: 0,
        minWidth: "36px",
    })

    const pages = () => {
        const arr: (number | string)[] = []
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) arr.push(i)
        } else {
            arr.push(1)
            if (page > 3) arr.push("...")
            for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) arr.push(i)
            if (page < totalPages - 2) arr.push("...")
            arr.push(totalPages)
        }
        return arr
    }

    return (
        <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 16px", borderTop: "1px solid var(--ibm-gray-20)",
            background: "#fff", fontSize: "13px", color: "var(--ibm-gray-70)"
        }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span>{start}–{end} de {total} itens</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span>Itens por página:</span>
                    <select
                        value={pageSize}
                        onChange={e => { onPageSizeChange(Number(e.target.value)); onPageChange(1) }}
                        style={{
                            padding: "4px 8px", fontSize: "13px",
                            border: "1px solid var(--ibm-gray-20)",
                            background: "var(--ibm-gray-10)", borderRadius: 0,
                            fontFamily: "IBM Plex Sans", cursor: "pointer",
                            color: "var(--ibm-gray-100)"
                        }}
                    >
                        {PAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            <div style={{ display: "flex", gap: "0" }}>
                <button style={btnStyle(false, page === 1)} disabled={page === 1} onClick={() => onPageChange(1)}>«</button>
                <button style={btnStyle(false, page === 1)} disabled={page === 1} onClick={() => onPageChange(page - 1)}>‹</button>
                {pages().map((p, i) => (
                    typeof p === "string"
                        ? <button key={`ellipsis-${i}`} style={btnStyle(false, true)} disabled>...</button>
                        : <button key={p} style={btnStyle(p === page)} onClick={() => onPageChange(p as number)}>{p}</button>
                ))}
                <button style={btnStyle(false, page === totalPages)} disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>›</button>
                <button style={btnStyle(false, page === totalPages)} disabled={page === totalPages} onClick={() => onPageChange(totalPages)}>»</button>
            </div>
        </div>
    )
}