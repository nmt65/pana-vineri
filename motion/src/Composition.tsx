import type { CSSProperties } from "react";
import { AbsoluteFill, Composition, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const C = { paper: "#f7f5ed", ink: "#172a26", green: "#245d48", orange: "#f07847", mint: "#dce9de", muted: "#63746c" };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const mono = '"SFMono-Regular", Consolas, "Liberation Mono", monospace';
const type: CSSProperties = { position: "absolute", left: 62, width: 405, margin: 0, fontWeight: 800, fontSize: 67, lineHeight: 1.02, letterSpacing: -3.8 };

/** A single, deterministic 12-second composition, shared by Studio and the web Player. */
export const BudgetIntro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const allocated = frame >= 3 * fps;
  const final = frame >= 7 * fps;
  const day = Math.min(12, Math.max(1, Math.floor(interpolate(frame, [7 * fps, 10.5 * fps], [1, 12], clamp))));

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, color: C.ink, fontFamily: 'Arial, "Helvetica Neue", sans-serif', overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 24, border: "1px solid #172a261c", borderRadius: 18 }} />
      <div style={{ position: "absolute", top: 51, left: 62, display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 700, letterSpacing: 1.6 }}>
        <span style={{ width: 11, height: 11, borderRadius: "50%", background: C.orange }} />
        PÂNĂ VINERI <span style={{ marginLeft: 14, color: C.muted, fontWeight: 400, letterSpacing: 0 }}>un joc Banometrie</span>
      </div>

      <div style={{ ...type, top: 150, opacity: interpolate(frame, [0, 2.6 * fps, 3 * fps], [1, 1, 0], clamp), translate: `0 ${interpolate(frame, [2.6 * fps, 3 * fps], [0, -18], { ...clamp, easing: ease })}px` }}>
        Îți ajung<br />până <span style={{ color: C.green }}>vineri?</span>
        <p style={{ fontSize: 23, lineHeight: 1.5, fontWeight: 400, letterSpacing: -0.3, margin: "22px 0 0", color: C.muted }}>Un buget mic.<br />Alegeri care se simt.</p>
      </div>
      <div style={{ ...type, top: 150, opacity: interpolate(frame, [2.8 * fps, 3.3 * fps, 6.5 * fps, 7 * fps], [0, 1, 1, 0], clamp), translate: `0 ${interpolate(frame, [2.8 * fps, 3.4 * fps], [24, 0], { ...clamp, easing: ease })}px` }}>
        Întâi,<br /><span style={{ color: C.green }}>esențialul.</span>
        <p style={{ fontSize: 23, lineHeight: 1.5, fontWeight: 400, letterSpacing: -0.3, margin: "22px 0 0", color: C.muted }}>70 lei puși deoparte<br />pentru drum și mâncare.</p>
      </div>
      <div style={{ ...type, top: 147, opacity: interpolate(frame, [6.8 * fps, 7.3 * fps], [0, 1], clamp), translate: `0 ${interpolate(frame, [6.8 * fps, 7.4 * fps], [24, 0], { ...clamp, easing: ease })}px` }}>
        Trei alegeri.<br /><span style={{ color: C.green }}>Tu decizi.</span>
        <p style={{ fontSize: 23, lineHeight: 1.5, fontWeight: 400, letterSpacing: -0.3, margin: "22px 0 0", color: C.muted }}>200 lei flexibili.<br />12 zile de posibilități.</p>
      </div>

      <div style={{ position: "absolute", left: 525, top: 118, width: 349, height: 350, border: "1px solid #245d4824", borderRadius: "50%", rotate: "-18deg", scale: "1.17 0.94" }} />
      <div style={{ position: "absolute", left: 528, top: 128, width: 325, height: 337, background: C.mint, borderRadius: 13, rotate: "7deg" }} />
      <div style={{ position: "absolute", left: 531, top: 106, width: 325, height: 344, padding: "26px 27px", boxSizing: "border-box", background: "#fffef8", boxShadow: "0 18px 40px #172a2612", rotate: `${interpolate(frame, [0, 3 * fps, 7 * fps], [-3, -1, 0], { ...clamp, easing: ease })}deg` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: mono, color: C.muted, fontSize: 14, fontWeight: 600, paddingBottom: 20, borderBottom: "1px dashed #b6bdb0" }}><span>BON DE PORNIRE</span><span>№ 001</span></div>
        <p style={{ fontSize: 17, color: C.muted, margin: "22px 0 4px" }}>{allocated ? "Bugetul tău flexibil" : "Banii de la început"}</p>
        <div style={{ fontSize: 79, fontWeight: 700, fontFamily: mono, letterSpacing: -5, lineHeight: 1.2, color: C.green }}>
          {Math.round(interpolate(frame, [3.05 * fps, 3.8 * fps], [270, 200], { ...clamp, easing: ease }))}<span style={{ fontSize: 25, letterSpacing: -1, marginLeft: 11 }}>lei</span>
        </div>
        <div style={{ display: "flex", height: 11, gap: 4, margin: "14px 0 18px" }}>
          <div style={{ width: `${interpolate(frame, [3 * fps, 3.8 * fps], [100, 74.07], { ...clamp, easing: ease })}%`, background: C.green, borderRadius: 9 }} />
          <div style={{ flex: 1, background: C.orange, borderRadius: 9 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 17, borderBottom: "1px dashed #b6bdb0", fontSize: 17, opacity: interpolate(frame, [2.9 * fps, 3.5 * fps], [0, 1], clamp) }}><span style={{ color: C.muted }}>Necesități protejate</span><strong>70 lei</strong></div>
        <div style={{ marginTop: 17, fontSize: 14, fontFamily: mono, color: C.muted, display: "flex", justifyContent: "space-between" }}><span>BANI FICTIVI</span><span>FĂRĂ RISC REAL</span></div>
        <div style={{ position: "absolute", insetInline: 0, bottom: -9, height: 10, background: "linear-gradient(135deg,#fffef8 50%,transparent 51%) 0 0/16px 11px,linear-gradient(225deg,#fffef8 50%,transparent 51%) 0 0/16px 11px" }} />
      </div>
      <div style={{ position: "absolute", right: 47, top: 81, background: C.orange, color: C.ink, fontSize: 16, fontWeight: 800, borderRadius: 12, padding: "14px 17px", rotate: "9deg", scale: interpolate(frame, [0, 0.5 * fps], [0.8, 1], { ...clamp, easing: ease }), opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], clamp) }}>12 ZILE</div>

      <div style={{ position: "absolute", bottom: 54, left: 62, right: 62 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, color: C.muted, fontFamily: mono, fontSize: 14 }}><span>{final ? "CONCERT · MUZICĂ · NEPREVĂZUT" : "O SIMULARE. PROPRIILE TALE ALEGERI."}</span><span style={{ color: C.green, fontWeight: 700 }}>{final ? "LUNI → VINERI" : "12 ZILE / 3 ALEGERI"}</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: 7 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ height: 34, borderRadius: 6, display: "grid", placeItems: "center", fontFamily: mono, fontSize: 15, fontWeight: 700, background: i < day && final ? (i === 11 ? C.orange : C.green) : C.mint, color: i < day && final && i !== 11 ? C.paper : C.green, translate: `0 ${interpolate(frame, [(7 + i * 0.1) * fps, (7.4 + i * 0.1) * fps], [0, -2], { ...clamp, easing: ease })}px` }}>{i + 1}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition id="PanaVineriIntro" component={BudgetIntro} durationInFrames={360} fps={30} width={960} height={600} />
);
