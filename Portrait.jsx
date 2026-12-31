// SOT Pathfinders - illustrated senior portraits. One shared bust, lit from the left, with
// per-senior hair and clothes. With `photo`, the real
// picture photos/<id>.jpg replaces the illustration once it is added (see photos/README.md).
import { useId } from "react";

const PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob("./photos/*.{jpg,jpeg,png,webp}", { eager: true, query: "?url", import: "default" }))
    .map(([path, url]) => [path.split("/").pop().replace(/\.\w+$/, ""), url]),
);

// One quiet backdrop for every illustration, so the people carry the colour.
const FIELD = { bg: "#f5f3f2", disc: "#ebe6e4" };

const LOOKS = {
  aarav: { skin: ["#b9774a", "#9c5f38"], hair: "#1d1315", hairLight: "#38262a", style: "quiff", top: "hoodie", cloth: ["#e31e24", "#b5141a"], trim: "#ffffff" },
  sneha: { skin: ["#a8683f", "#8b5230"], hair: "#24120f", hairLight: "#43251e", style: "long", top: "kurta", cloth: ["#e31e24", "#b5141a"], trim: "#ffcf6b" },
  rohan: { skin: ["#c98a5c", "#ab6f45"], hair: "#20161a", hairLight: "#3d2c31", style: "curls", top: "shirt", cloth: ["#ffffff", "#dbe4ee"], trim: "#5a101f" },
  ananya: { skin: ["#c08052", "#a2663c"], hair: "#180d0f", hairLight: "#35211f", style: "bun", top: "kurta", cloth: ["#ffb92e", "#e09a10"], trim: "#ffffff" },
  karthik: { skin: ["#8f5733", "#754424"], hair: "#150d0e", hairLight: "#30211f", style: "crop", top: "shirt", cloth: ["#5a101f", "#420a15"], trim: "#ffdcde", glasses: true },
  priya: { skin: ["#c48655", "#a66b3f"], hair: "#2b1512", hairLight: "#4d2a22", style: "bob", top: "tee", cloth: ["#a9cff2", "#84b3de"], trim: "#ffffff" },
  meera: { skin: ["#a3653c", "#864e2c"], hair: "#1b0f10", hairLight: "#3a2422", style: "braid", top: "kurta", cloth: ["#5a101f", "#420a15"], trim: "#ffb92e" },
  arjun: { skin: ["#cb9064", "#ae744b"], hair: "#23161a", hairLight: "#42302f", style: "waves", top: "hoodie", cloth: ["#ffc4c8", "#eba3a9"], trim: "#ffffff", beard: true },
};

const FACE = "M107 142C107 102 193 102 193 142C193 178 179 212 150 212C121 212 107 178 107 142Z";
// Runs on below y=372, where most crops end, so the back row of the group photo has no cut edge.
const TORSO = "M30 470V372C32 296 72 270 128 252C136 270 164 270 172 252C228 270 268 296 270 372V470Z";

function BackHair({ look }) {
  const fill = look.hair;
  if (look.style === "long")
    return <path fill={fill} d="M92 150C80 70 220 70 208 150C208 190 232 214 222 262C216 292 84 292 78 262C68 214 92 190 92 150Z" />;
  if (look.style === "bob")
    return <path fill={fill} d="M92 150C82 68 218 68 208 150C210 180 216 200 206 220C188 230 112 230 94 220C84 200 90 180 92 150Z" />;
  if (look.style === "bun")
    return <><circle cx="150" cy="66" r="29" fill={fill} /><path d="M132 52C140 42 154 41 163 47" stroke={look.hairLight} strokeWidth="4" strokeLinecap="round" fill="none" /></>;
  if (look.style === "braid")
    return <path fill={fill} d="M96 150C88 78 212 78 204 150C206 186 204 206 194 218L106 218C96 206 94 186 96 150Z" />;
  return null;
}

function FrontHair({ look }) {
  const fill = look.hair;
  const shine = { stroke: look.hairLight, strokeWidth: 4.5, strokeLinecap: "round", fill: "none" };
  switch (look.style) {
    case "quiff":
      return <><path fill={fill} d="M103 156C92 104 106 72 146 70C158 58 190 66 196 86C208 100 204 132 197 156C194 138 190 126 180 116C160 124 134 122 118 112C110 124 106 138 103 156Z" /><path {...shine} d="M124 90C136 80 156 78 172 84" /></>;
    case "curls":
      return <><g fill={fill}>{[[108, 122, 16], [106, 102, 18], [122, 84, 20], [146, 76, 21], [170, 82, 20], [190, 98, 18], [194, 120, 15], [130, 102, 17], [152, 100, 17], [174, 104, 15]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g><path {...shine} d="M114 84C118 76 126 73 132 74M142 66C150 62 158 64 162 68M100 104C99 98 102 93 106 91" /></>;
    case "bun":
      return <><path fill={fill} d="M104 152C96 102 118 84 150 84C182 84 204 102 196 152C192 128 178 110 150 106C122 110 108 128 104 152Z" /><path {...shine} d="M118 104C126 96 138 92 148 92" /></>;
    case "crop":
      return <><path fill={fill} d="M104 150C98 102 112 80 150 80C188 80 202 102 196 150C193 134 190 122 184 114C162 108 138 108 116 114C110 122 107 134 104 150Z" /><path {...shine} d="M122 96C134 89 150 88 162 90" /></>;
    case "bob":
      return <><path fill={fill} d="M100 160C94 106 112 82 150 82C188 82 206 106 200 160C198 144 194 134 190 128C160 134 128 132 110 126C105 136 102 148 100 160Z" /><path {...shine} d="M116 102C128 93 146 90 160 92" /></>;
    case "waves":
      return <><path fill={fill} d="M101 162C88 124 98 82 132 76C150 62 184 68 194 88C212 104 206 138 199 162C197 144 194 132 186 122C174 128 164 118 158 108C146 124 126 122 114 126C108 136 103 148 101 162Z" /><path {...shine} d="M118 94C126 86 138 86 144 92M164 82C174 82 182 88 184 96" /></>;
    case "braid":
      return (
        <>
          <path fill={fill} d="M102 162C92 108 114 82 150 82C186 82 208 108 198 162C194 130 176 108 140 102C120 114 106 134 102 162Z" />
          <path {...shine} d="M160 94C174 98 184 106 189 118" />
          {[214, 236, 258, 280].map((y, i) => <ellipse key={y} cx={200 + (i % 2 ? 4 : -2)} cy={y} rx={17 - i} ry="15" fill={i % 2 ? look.hairLight : fill} />)}
          <rect x="191" y="292" width="17" height="8" rx="3" fill="#e31e24" />
          <path fill={fill} d="M192 298H208L204 322C201 328 197 328 195 322Z" />
        </>
      );
    default: // long
      return <><path fill={fill} d="M101 170C90 108 112 82 150 82C188 82 210 108 199 170C196 138 180 114 152 104C122 114 104 138 101 170Z" /><path {...shine} d="M114 108C120 98 130 92 140 90M88 216C86 230 86 244 90 254M210 220C213 232 213 242 210 252" /></>;
  }
}

function Clothes({ look, clip }) {
  const [base, shade] = look.cloth;
  return (
    <>
      <path d={TORSO} fill={base} />
      <g clipPath={`url(#${clip})`}>
        <path d="M172 240C196 280 200 330 190 372V470H280V250Z" fill={shade} />
      </g>
      {look.top === "hoodie" && (
        <>
          <path d="M104 262C98 238 120 236 130 246C138 266 162 266 170 246C180 236 202 238 196 262C184 290 116 290 104 262Z" fill={shade} />
          <path d="M126 252C134 272 166 272 174 252C172 280 128 280 126 252Z" fill={look.skin[1]} />
          <path d="M132 278V318M168 278V310" stroke={look.trim} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {look.top === "shirt" && (
        <>
          <path d="M124 252L150 292L176 252C166 268 134 268 124 252Z" fill={look.skin[1]} />
          <path d="M124 246L112 266L134 298L150 288ZM176 246L188 266L166 298L150 288Z" fill={shade} stroke={base} strokeWidth="2" />
          <path d="M150 290V470" stroke={shade} strokeWidth="3" />
          <circle cx="150" cy="322" r="3.5" fill={look.trim} /><circle cx="150" cy="350" r="3.5" fill={look.trim} />
        </>
      )}
      {look.top === "tee" && <path d="M118 254C126 288 174 288 182 254L172 250C166 274 134 274 128 250Z" fill={look.trim} />}
      {look.top === "kurta" && (
        <>
          <path d="M124 252C132 272 144 280 150 312C156 280 168 272 176 252C164 266 136 266 124 252Z" fill={look.skin[1]} />
          <path d="M122 252C130 274 142 282 150 314C158 282 170 274 178 252" fill="none" stroke={look.trim} strokeWidth="5" strokeLinejoin="round" />
          <path d="M150 314V350" stroke={look.trim} strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" />
        </>
      )}
    </>
  );
}

function Bust({ id, disc = true, cloth }) {
  const look = { ...(LOOKS[id] ?? LOOKS.sneha), ...(cloth && { cloth }) };
  const uid = useId().replace(/[^\w-]/g, "");
  const [skin, shade] = look.skin;
  const line = { stroke: look.hair, strokeLinecap: "round", fill: "none" };
  return (
    <>
      <clipPath id={`${uid}f`}><path d={FACE} /></clipPath>
      <clipPath id={`${uid}t`}><path d={TORSO} /></clipPath>
      {disc && <circle cx="150" cy="172" r="122" fill={FIELD.disc} />}
      <g transform="translate(0 17)"><BackHair look={look} /></g>
      <path d="M129 190H171V254C164 272 136 272 129 254Z" fill={shade} />
      <Clothes look={look} clip={`${uid}t`} />
      <g transform="translate(0 17)">
      <ellipse cx="106" cy="154" rx="9" ry="13" fill={skin} />
      <ellipse cx="194" cy="154" rx="9" ry="13" fill={shade} />
      {/* Forehead under the hairline, so the background never shows between hair and face. */}
      <ellipse cx="150" cy="131" rx="42" ry="27" fill={skin} />
      <path d={FACE} fill={skin} />
      <g clipPath={`url(#${uid}f)`}>
        <path d="M172 96C184 140 178 186 146 216H204V96Z" fill={shade} opacity=".55" />
        {look.beard && <path d="M104 158C112 170 116 182 128 180C140 174 160 174 172 180C184 182 188 170 196 158V220H104Z" fill={look.hair} opacity=".88" />}
      </g>
      <path {...line} strokeWidth="4" d="M121 137C126 132 134 132 139 135M161 135C166 132 174 132 179 137" />
      <ellipse cx="131" cy="150" rx="4" ry="5" fill="#1a0d0f" /><ellipse cx="169" cy="150" rx="4" ry="5" fill="#1a0d0f" />
      <circle cx="129.7" cy="148.2" r="1.3" fill="#fff" /><circle cx="167.7" cy="148.2" r="1.3" fill="#fff" />
      <path d="M151 152C153 160 156 166 150 169" stroke={shade} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M135 182C142 194 158 194 165 182Z" fill="#fff" stroke="#7a2a24" strokeWidth="2.6" strokeLinejoin="round" />
      {look.glasses && (
        <g fill="rgba(255,255,255,.22)" stroke="#1a0d0f" strokeWidth="3.6">
          <rect x="113" y="137" width="33" height="27" rx="11" /><rect x="154" y="137" width="33" height="27" rx="11" />
          <path d="M146 148C149 145 151 145 154 148" fill="none" />
        </g>
      )}
      <FrontHair look={look} />
      {["long", "bun", "braid"].includes(look.style) && <><circle cx="105" cy="171" r="4.5" fill="#ffcf6b" /><circle cx="195" cy="171" r="4.5" fill="#e0a52c" /></>}
      </g>
    </>
  );
}

/** Fills its parent; the parent sets the size. Decorative - the name is always beside it. */
export function Portrait({ id, photo = false, className = "" }) {
  const src = photo && PHOTOS[id];
  return (
    <span className={`pf-portrait ${src ? "has-photo" : ""} ${className}`} style={{ background: FIELD.bg }} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" /> : <svg viewBox="0 36 300 324" preserveAspectRatio="xMidYMax slice"><Bust id={id} /></svg>}
    </span>
  );
}

/** A raised arm with an open hand, waving, drawn over the shoulder. `side` is 1 for right, -1 for left. */
function Arm({ look, side }) {
  const [skin, shade] = look.skin;
  return (
    <g className="pf-arm" transform={side < 0 ? "translate(300 0) scale(-1 1)" : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Four fingers, slightly spread, and the thumb. */}
      <path d="M247 164L239 126M257 162L255 117M267 163L271 121" stroke={skin} strokeWidth="11.5" />
      <path d="M275.5 168L285 135" stroke={skin} strokeWidth="10.5" />
      <path d="M250 190C240 184 233 175 227 164" stroke={skin} strokeWidth="12" />
      {/* Forearm and palm in one shape, then the sleeve. */}
      <path d="M245 272L249 216C249 204 241 196 241 180V162C241 156 281 156 281 166C281 188 271 200 270 216L275 272Z" fill={skin} />
      <path d="M250 197C257 194 261 187 261 179" stroke={shade} strokeWidth="2.6" />
      <path d="M232 352L266 300L263 264" stroke={look.cloth[1]} strokeWidth="46" />
    </g>
  );
}

/** The illustration cut out, with no backdrop, for standing on a coloured field.
    With `photo`, a real picture is used instead once there is one. `cloth` changes the outfit colour. */
export function Figure({ id, box = "28 50 244 322", photo = false, cloth, arm }) {
  if (photo && PHOTOS[id]) return <img src={PHOTOS[id]} alt="" />;
  return (
    <svg viewBox={box} aria-hidden="true">
      <Bust id={id} disc={false} cloth={cloth} />
      {arm && <Arm look={{ ...LOOKS[id], ...(cloth && { cloth }) }} side={arm} />}
    </svg>
  );
}

/** Small head-and-shoulders crop, with an optional online dot. */
export function Avatar({ id, size = 48, online = false, photo = false }) {
  const src = photo && PHOTOS[id];
  return (
    <span className="pf-avatar" style={{ width: size, height: size }} aria-hidden="true">
      <span style={{ background: FIELD.bg }}>
        {src ? <img src={src} alt="" loading="lazy" /> : <svg viewBox="66 62 168 168"><Bust id={id} /></svg>}
      </span>
      {online && <i />}
    </span>
  );
}
