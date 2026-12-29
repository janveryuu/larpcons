"use client"

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"
// Light climbs from the button. A bright line runs round the edge, and closes when the money leaves.
const FRAG = `precision highp float;
uniform vec2 size;uniform float t,fill,burst,sent,corner,dots;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
vec3 hot(float x){
  vec3 a=vec3(.42,.03,.02),b=vec3(.95,.17,.04),c=vec3(1.,.42,.07),d=vec3(1.,.72,.22),e=vec3(1.,.95,.78);
  x=clamp(x,0.,1.)*4.;
  return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):mix(d,e,x-3.);
}
vec3 cool(float x){
  vec3 a=vec3(.01,.1,.36),b=vec3(.02,.33,.92),c=vec3(.1,.66,1.),d=vec3(.62,.94,1.);
  x=clamp(x,0.,1.)*3.;
  return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):mix(c,d,x-2.);
}
void main(){
  vec2 px=gl_FragCoord.xy/dots,uv=px/size,c=px-size*.5;
  vec2 q=vec2(uv.x*2.,uv.y*2.3-t*.34);
  float w=fbm(q+fbm(q*1.3+t*.16)*1.9);
  float d=box(c,size*.5-1.,corner);
  // Darker behind the words, so they stay easy to read.
  float inside=smoothstep(-8.,-92.,d);
  float front=fill*1.36-.18+(w-.5)*.42;
  float under=smoothstep(front+.02,front-.34,uv.y);
  float line=exp(-abs(uv.y-front)*17.)*step(.001,fill);
  float heat=smoothstep(.22,.82,w)*.86+(1.-uv.y)*.12+fill*.08;
  vec3 col=hot(heat)*under*(.42+fill*.62)*mix(1.,.6,inside)+hot(.62+w*.4)*line*(.35+fill*.45)*mix(1.,.6,inside);
  float turn=abs(atan(c.x,-c.y))/3.14159265;
  float lit=smoothstep(fill*1.08,fill*1.08-.05,turn)*step(.001,fill);
  float head=exp(-abs(turn-fill*1.05)*24.)*step(.001,fill)*(1.-burst);
  float rim=exp(d*.3)*.95+exp(d*.06)*.3;
  col+=hot(.5+w*.3+head*.5)*rim*(lit*.85+head*1.6);
  // Once it is sent, a ring leaves the button and everything behind it is cool.
  float r=length((px-vec2(size.x*.5,size.y*.1))/size.x),ring=(1.-burst)*2.2;
  float wave=exp(-abs(r-ring)*10.)*smoothstep(0.,.25,burst);
  col=mix(col,cool(.35+w*.6)*.62*mix(1.,.7,inside),smoothstep(ring+.05,ring-.3,r)*burst);
  col+=mix(cool(.95),vec3(1.),.4)*wave*mix(.95,.5,inside);
  float calm=smoothstep(.4,1.1,uv.y+(w-.5)*.62);
  float still=cos(uv.x*5.+w*5.+t*.05)*.5+.5;
  col+=cool(.12+still*.42+w*.3)*calm*sent*.82*(1.-burst*.6);
  col+=exp(d*.34)*cool(.7)*calm*sent*.5;
  col+=(hash(px+fract(t)*61.)-.5)*.07*clamp(dot(col,vec3(.4)),0.,1.);
  float alpha=clamp(max(col.r,max(col.g,col.b)),0.,1.);
  gl_FragColor=vec4(min(col,vec3(1.)),alpha);
}`

type Light = { set: (fill: number) => void; go: () => void; reset: () => void; stop: () => void }

/** While a page loads, the graphics card is busy and opening it here would hold everything up. So it waits a moment, or for the first press. */
function later(canvas: HTMLCanvasElement, corner: () => number, still: boolean): Light {
  let light: Light | null | undefined
  const open = (): Light | null => { clearTimeout(timer); return (light === undefined ? (light = lamp(canvas, corner, still)) : light) }
  const timer = setTimeout(open, 1600)
  // A sleeping laptop or a driver update can take the graphics card away. The glow comes back when it does.
  const lost = (e: Event): void => { e.preventDefault(); light?.stop(); light = null }
  const back = (): void => { light = undefined; open() }
  canvas.addEventListener("webglcontextlost", lost)
  canvas.addEventListener("webglcontextrestored", back)
  return { set: (v) => { if (v || light) open()?.set(v) }, go: () => open()?.go(), reset: () => light?.reset(), stop: () => { clearTimeout(timer); light?.stop(); canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back) } }
}

function lamp(canvas: HTMLCanvasElement, corner: () => number, still: boolean): Light | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(kind)!
    gl.shaderSource(s, text)
    gl.compileShader(s)
    gl.attachShader(program, s)
  }
  gl.bindAttribLocation(program, 0, "p")
  gl.linkProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  let at: Record<string, WebGLUniformLocation | null> = {}
  let goal = 0, fill = 0, burst = 0, sent = 0, done = false, frame = 0, last = 0, time = 3

  const draw = (now: number): void => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    // Follows the finger closely going up, and falls back like water.
    fill += (goal - fill) * (1 - Math.exp(-dt * (goal > fill ? 26 : 6)))
    burst *= Math.exp(-dt * 2.7)
    sent += ((done ? 1 : 0) - sent) * (1 - Math.exp(-dt * 2.2))
    time += dt * (0.7 + fill * 1.5 + burst * 2)
    const scale = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
    gl.uniform2f(at.size!, w / scale, h / scale)
    gl.uniform1f(at.dots!, scale)
    gl.uniform1f(at.t!, time)
    gl.uniform1f(at.fill!, fill < 0.002 ? 0 : fill)
    gl.uniform1f(at.burst!, burst < 0.004 ? 0 : burst)
    gl.uniform1f(at.sent!, sent)
    gl.uniform1f(at.corner!, corner())
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // Rests once nothing changes, so an idle card costs nothing.
    const busy = goal > 0 || fill > 0.002 || burst > 0.004 || Math.abs((done ? 1 : 0) - sent) > 0.004
    frame = busy ? requestAnimationFrame(draw) : 0
  }
  // Compiling takes a moment, and asking for the result too early would freeze the page until it is done.
  // So it is only asked whether it has finished, and nothing is drawn before that.
  const quiet = gl.getExtension("KHR_parallel_shader_compile")
  let ready = false, timer: ReturnType<typeof setTimeout> | undefined
  const wake = (): void => { if (ready && !frame) { last = 0; frame = requestAnimationFrame(draw) } }
  const check = (): void => {
    if (quiet && !gl.isContextLost() && !gl.getProgramParameter(program, quiet.COMPLETION_STATUS_KHR)) { timer = setTimeout(check, 40); return }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    at = Object.fromEntries(["size", "t", "fill", "burst", "sent", "corner", "dots"].map((n) => [n, gl.getUniformLocation(program, n)]))
    ready = true
    wake()
  }
  timer = setTimeout(check, 40)
  return {
    set: (v) => { goal = still ? 0 : v; wake() },
    go: () => { goal = 0; done = true; if (!still) burst = 1; else sent = 1; wake() },
    reset: () => { goal = 0; done = false; if (still) sent = 0; wake() },
    stop: () => { clearTimeout(timer); cancelAnimationFrame(frame); frame = 1 },
  }
}

/** Swaps one line for another without moving anything around it. */
function Swap({ children, id, delay = 0 }: { children: string; id: string; delay?: number }) {
  return (
    <span className="grid [&>*]:[grid-area:1/1]">
      <AnimatePresence initial={false}>
        <motion.span key={id} initial={{ opacity: 0, y: 9, filter: "blur(5px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { delay, duration: 0.42, ease: [0.2, 0.8, 0.2, 1] } }} exit={{ opacity: 0, y: -9, filter: "blur(5px)", transition: { duration: 0.18 } }}>{children}</motion.span>
      </AnimatePresence>
    </span>
  )
}

export type SendState = "ready" | "sending" | "sent"

type SendMoneyProps = {
  to: string
  amount: number
  currency?: string
  /** Lines shown before sending */
  details: [label: string, value: string][]
  /** Lines on the receipt. Give as many as in details */
  receipt: [label: string, value: string][]
  /** Runs once the hold is complete */
  onSend?: () => void
  /** Set it yourself, or leave it out and the card keeps it */
  state?: SendState
  onStateChange?: (state: SendState) => void
  /** Milliseconds to hold */
  hold?: number
  className?: string
}

/** Hold to send. Light fills the card while you do, and what it leaves behind is the receipt. */
export function SendMoney({ to, amount, currency = "USD", details, receipt, onSend, state, onStateChange, hold = 1300, className = "" }: SendMoneyProps) {
  const still = useReducedMotion()
  const card = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const light = useRef<Light | null>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [own, setOwn] = useState<SendState>("ready")
  const [byHand, setByHand] = useState(false)
  const now = state ?? own
  const sent = now === "sent"
  const change = useCallback((next: SendState): void => { setOwn(next); onStateChange?.(next) }, [onStateChange])
  const finish = useRef(() => {})
  useEffect(() => { finish.current = () => { change("sent"); onSend?.() } })

  useEffect(() => {
    light.current = later(canvas.current!, () => parseFloat(getComputedStyle(card.current!).borderTopLeftRadius) || 0, Boolean(still))
    return () => { light.current?.stop(); light.current = null }
  }, [still])

  useEffect(() => {
    const paint = (v: number): void => { light.current?.set(v); if (bar.current) bar.current.style.clipPath = `inset(0 ${100 - v * 100}% 0 0)` }
    if (now === "sent") { light.current?.go(); return }
    if (now === "ready") { light.current?.reset(); paint(0); return }
    let frame = 0
    const start = performance.now()
    const tick = (at: number): void => {
      const v = Math.min(1, (at - start) / hold)
      paint(v)
      if (v < 1) frame = requestAnimationFrame(tick)
      else finish.current()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [now, hold])

  const press = (): void => { setByHand(true); change(sent ? "ready" : "sending") }
  const letGo = (): void => { if (now === "sending") change("ready") }
  const pointer = (e: PointerEvent<HTMLButtonElement>): void => {
    if (e.button || sent) return
    e.currentTarget.setPointerCapture(e.pointerId)
    press()
  }
  const key = (e: KeyboardEvent): void => {
    if (e.key !== "Enter" && e.key !== " ") return
    if (sent) return
    e.preventDefault()
    if (!e.repeat && now === "ready") press()
  }
  // A press from a screen reader or voice control cannot be held, so it runs the whole hold by itself.
  const click = (e: MouseEvent): void => { if (sent || (e.detail === 0 && now === "ready")) press() }

  const money = new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)
  const first = to.split(" ")[0]
  const lines = sent ? receipt : details
  return (
    <section ref={card} aria-label={`Send ${money} to ${to}`} className={`relative isolate w-[300px] overflow-hidden rounded-[calc(var(--radius)*2.400)] bg-[linear-gradient(180deg,#1f2024,#121316)] text-white shadow-[inset_0_1px_0_#ffffff24,inset_0_0_0_1px_#ffffff14,0_30px_50px_-28px_#000d] select-none ${className}`}>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <div className="flex flex-col items-center px-6 pt-7 text-center">
        <span aria-hidden className="relative grid size-14 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_24%,#ffe1b0,#ff8a4a_46%,#d63a17)] text-[19px] font-semibold text-[#3a0d00] shadow-[inset_0_1px_1px_#fff9,0_6px_14px_-6px_#000]">
          {to.split(" ").map((w) => w[0]).join("").slice(0, 2)}
          <AnimatePresence>
            {sent ? (
              <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0, transition: { type: "spring", stiffness: 480, damping: 20, delay: 0.16 } }} exit={{ scale: 0, transition: { duration: 0.14 } }} className="absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full bg-white text-[#111]">
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round"><motion.path d="m3.500 8.500 3 3 6-6.500" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.26 }} /></svg>
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>
        <p className="mt-3 text-[15px] text-white/85"><Swap id={String(sent)}>{sent ? `Sent to ${to}` : `Send to ${to}`}</Swap></p>
        <motion.p animate={{ scale: now === "sending" ? 0.965 : 1 }} transition={now === "sending" ? { duration: hold / 1000, ease: "easeIn" } : { type: "spring", stiffness: 420, damping: 14 }} className="mt-1 text-[38px] leading-[1.15] font-semibold tracking-[-0.03em] tabular-nums">{money}</motion.p>
      </div>
      <dl className="mx-3 mt-5 rounded-[calc(var(--radius)*1.500)] bg-black/42 px-4 text-[14px] shadow-[inset_0_0_0_1px_#ffffff12]">
        {lines.map(([label, value], i) => (
          <div key={i} className="flex h-11 items-center justify-between gap-4 border-b border-white/10 last:border-0">
            <dt className="text-white/75"><Swap id={label} delay={sent ? 0.12 + i * 0.07 : 0}>{label}</Swap></dt>
            <dd className="text-right font-medium"><Swap id={value} delay={sent ? 0.16 + i * 0.07 : 0}>{value}</Swap></dd>
          </div>
        ))}
      </dl>
      <div className="p-3">
        <button type="button" onPointerDown={pointer} onPointerUp={letGo} onPointerCancel={letGo} onKeyDown={key} onKeyUp={(e) => { if (e.key === "Enter" || e.key === " ") letGo() }} onBlur={letGo} onClick={click} onContextMenu={(e) => e.preventDefault()}
          className="relative h-[52px] w-full touch-none overflow-hidden rounded-[calc(var(--radius)*1.500)] bg-white text-[16px] font-semibold text-[#111] outline-offset-2 outline-white transition-[scale] duration-200 ease-out focus-visible:outline-2 active:scale-[0.975]">
          <Swap id={now}>{sent ? "Send again" : now === "sending" ? "Keep holding" : "Hold to send"}</Swap>
          <span ref={bar} aria-hidden style={{ clipPath: "inset(0 100% 0 0)" }} className={`absolute inset-0 grid place-items-center bg-[#ff5a2b] text-[#1c0700] transition-opacity duration-300 ${sent ? "opacity-0" : ""}`}>Keep holding</span>
        </button>
      </div>
      <p role="status" className="sr-only">{sent && byHand ? `${money} sent to ${first}` : ""}</p>
    </section>
  )
}
