// Generated from packages/geometry by scripts/skills.mjs. Edit it there.
const ink = (g)=>Object.assign(g, {
        ink: true
    });
const num = (n)=>String(Math.round(n * 1000) / 1000 || 0);
const lerp = (a, b, t)=>a + (b - a) * t;
const range = (v, round)=>lerp(v[2] ?? 0, v[3] ?? v[2] ?? 0, round);
export function roundedPath(points) {
    const n = points.length;
    let d = "";
    for(let i = 0; i < n; i++){
        const prev = points[(i + n - 1) % n];
        const at = points[i];
        const next = points[(i + 1) % n];
        const la = Math.hypot(prev[0] - at[0], prev[1] - at[1]) || 1e-6;
        const lb = Math.hypot(next[0] - at[0], next[1] - at[1]) || 1e-6;
        const a = [
            (prev[0] - at[0]) / la,
            (prev[1] - at[1]) / la
        ];
        const b = [
            (next[0] - at[0]) / lb,
            (next[1] - at[1]) / lb
        ];
        const half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2;
        const tan = Math.tan(half);
        const reach = Math.min(at[2] / tan, la / 2, lb / 2);
        const r = Math.min(reach * tan, 999);
        const sweep = a[0] * b[1] - a[1] * b[0] < 0 ? 1 : 0;
        d += `${i ? "L" : "M"}${num(at[0] + a[0] * reach)} ${num(at[1] + a[1] * reach)}`;
        if (r > 0.004) {
            d += `A${num(r)} ${num(r)} 0 0 ${sweep} ${num(at[0] + b[0] * reach)} ${num(at[1] + b[1] * reach)}`;
        }
    }
    return `${d}Z`;
}
export function strokeOutline(points, width, round, closed = false) {
    const n = points.length;
    const h = width / 2;
    const dir = (a, b)=>{
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
        return [
            (b[0] - a[0]) / l,
            (b[1] - a[1]) / l
        ];
    };
    const side = (k)=>points.map((at, i)=>{
            const prev = closed ? points[(i + n - 1) % n] : points[i - 1];
            const next = closed ? points[(i + 1) % n] : points[i + 1];
            const into = prev ? dir(prev, at) : dir(at, next);
            const out = next ? dir(at, next) : into;
            const m = [
                -(into[1] + out[1]) * k,
                (into[0] + out[0]) * k
            ];
            const s = 2 / (m[0] ** 2 + m[1] ** 2) * h;
            const isEnd = !closed && (!prev || !next);
            const turn = (into[0] * out[1] - into[1] * out[0]) * k;
            const base = range(at, round);
            const r = isEnd ? round * h : turn > 0 ? Math.max(0, base - h) : base + Math.min(base, h);
            return [
                at[0] + m[0] * s,
                at[1] + m[1] * s,
                r
            ];
        });
    const left = side(1);
    const right = side(-1).reverse();
    return closed ? roundedPath(left) + roundedPath(right) : roundedPath([
        ...left,
        ...right
    ]);
}
export const poly = (...v)=>({ round })=>[
            roundedPath(v.map((p)=>[
                    p[0],
                    p[1],
                    range(p, round)
                ]))
        ];
export const box = (x, y, x2, y2, min = 0.3, max = min)=>poly([
        x,
        y,
        min,
        max
    ], [
        x2,
        y,
        min,
        max
    ], [
        x2,
        y2,
        min,
        max
    ], [
        x,
        y2,
        min,
        max
    ]);
export const stroke = (width, ...v)=>ink(({ round, line })=>[
            strokeOutline(v, line ?? width, round)
        ]);
export const loop = (width, ...v)=>ink(({ round, line })=>[
            strokeOutline(v, line ?? width, round, true)
        ]);
const circlePath = (x, y, r)=>`M${num(x - r)} ${num(y)}a${num(r)} ${num(r)} 0 1 0 ${num(2 * r)} 0a${num(r)} ${num(r)} 0 1 0 ${num(-2 * r)} 0Z`;
export const circle = (x, y, r)=>()=>[
            circlePath(x, y, r)
        ];
export const ring = (x, y, r, width)=>ink(({ line })=>[
            circlePath(x, y, r) + circlePath(x, y, r - (line ?? width))
        ]);
export const arc = (x, y, r, a, b, width)=>ink(({ round, line })=>{
        const h = (line ?? width) / 2;
        const at = (radius, deg)=>{
            const t = deg * Math.PI / 180;
            return `${num(x + radius * Math.cos(t))} ${num(y + radius * Math.sin(t))}`;
        };
        const large = b - a > 180 ? 1 : 0;
        const cap = (deg, to)=>round < 0.02 ? `L${to}` : `A${num(h * round)} ${num(h)} ${num(deg + 90)} 0 1 ${to}`;
        return [
            `M${at(r + h, a)}A${num(r + h)} ${num(r + h)} 0 ${large} 1 ${at(r + h, b)}` + `${cap(b, at(r - h, b))}A${num(r - h)} ${num(r - h)} 0 ${large} 0 ${at(r - h, a)}` + `${cap(a, at(r + h, a))}Z`
        ];
    });
export const join = (...g)=>{
    const all = (ctx)=>g.flatMap((f)=>f(ctx));
    return g.every((f)=>f.ink) ? ink(all) : all;
};
export const hole = (outer, ...inner)=>(ctx)=>{
        const [first, ...rest] = outer(ctx);
        return [
            first + inner.flatMap((f)=>f(ctx)).join(""),
            ...rest
        ];
    };
export const turn = (deg, cx, cy, v)=>{
    const t = deg * Math.PI / 180;
    const c = Math.cos(t);
    const s = Math.sin(t);
    return v.map(([x, y, ...r])=>[
            cx + (x - cx) * c - (y - cy) * s,
            cy + (x - cx) * s + (y - cy) * c,
            ...r
        ]);
};
export const oval = (x, y, rx, ry)=>()=>[
            `M${num(x - rx)} ${num(y)}a${num(rx)} ${num(ry)} 0 1 0 ${num(2 * rx)} 0a${num(rx)} ${num(ry)} 0 1 0 ${num(-2 * rx)} 0Z`
        ];
export const path = (...d)=>()=>d;
export const place = (geo, { turn: deg = 0, scale = 1, x = 0, y = 0, cx = 12, cy = 12 })=>{
    const t = deg * Math.PI / 180;
    const c = Math.cos(t) * scale;
    const s = Math.sin(t) * scale;
    const step = (px, py)=>`${num(px * c - py * s)} ${num(px * s + py * c)}`;
    const spot = (px, py)=>{
        const dx = px - cx, dy = py - cy;
        return `${num(cx + x + dx * c - dy * s)} ${num(cy + y + dx * s + dy * c)}`;
    };
    const moved = (ctx)=>geo(ctx.line ? {
            ...ctx,
            line: ctx.line / scale
        } : ctx).map((d)=>d.replace(/([MLCQAaZ])([^MLCQAaZ]*)/g, (_, op, rest)=>{
                const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
                if (op === "Z") return "Z";
                if (op === "A" || op === "a") {
                    let out = "";
                    for(let i = 0; i < n.length; i += 7)out += `${op}${num(n[i] * scale)} ${num(n[i + 1] * scale)} ${num(n[i + 2] + deg)} ${n[i + 3]} ${n[i + 4]} ${(op === "A" ? spot : step)(n[i + 5], n[i + 6])}`;
                    return out;
                }
                let out = op;
                for(let i = 0; i < n.length; i += 2)out += `${i ? " " : ""}${spot(n[i], n[i + 1])}`;
                return out;
            }));
    return geo.ink ? ink(moved) : moved;
};
export const rect = (x, y, x2, y2, min = 0.3, max = min)=>[
        [
            x,
            y,
            min,
            max
        ],
        [
            x2,
            y,
            min,
            max
        ],
        [
            x2,
            y2,
            min,
            max
        ],
        [
            x,
            y2,
            min,
            max
        ]
    ];
