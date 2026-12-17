// "Zieh die Naht": Stahlplatte in WebGL. Höhe und Schweißzeit der Raupe liegen in einer Textur, das Licht kommt vom Lichtbogen.
(() => {
  const bereich = document.getElementById("naht"); if (!bereich) return;
  const c = bereich.querySelector("canvas.platte"), gl = c.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return;
  bereich.hidden = false;
  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = `precision highp float;
uniform vec2 R;uniform float D,T,I,HL;uniform vec2 P;uniform sampler2D B,Z;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(float x){float u=x/R.x;return R.y*(.5+.11*sin(u*7.2+.5)+.035*sin(u*15.));}
vec3 glut(float t){return vec3(smoothstep(.02,.5,t)*1.25,pow(smoothstep(.16,1.,t),1.7)*1.1,pow(smoothstep(.5,1.,t),2.)*.8);}
vec3 anlass(float z){vec3 a=vec3(.80,.62,.24),b=vec3(.50,.22,.30),d=vec3(.13,.17,.62),e=vec3(.36,.55,.72);
 return z<.35?mix(vec3(1.),a*1.5,z/.35):z<.55?mix(a*1.5,b*1.7,(z-.35)/.2):z<.75?mix(b*1.7,d*1.9,(z-.55)/.2):mix(d*1.9,e*1.5,(z-.75)/.25);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D,uv=p/R;float sy=s(p.x),dy=p.y-sy,seite=step(0.,dy);
 vec2 q=p+seite*vec2(317.,91.);
 float b1=n(vec2(q.x*.006,q.y*.9)),b2=n(vec2(q.x*.02,q.y*2.1)),b3=n(q*.013)*.4+n(q*.041+vec2(q.y*.02,0.))*.35+n(vec2(q.x*.05,q.y*.16))*.25,kr=smoothstep(.965,1.,n(vec2(q.x*.004+q.y*.02,q.y*1.7))),k=n(vec2(q.x*.5,q.y*.5));
 float br=b1*.5+b2*.5;
 vec3 alb=vec3(.50,.53,.57)*(.60+.55*br)*(.80+.40*b3)+kr*.12;
 vec3 N=normalize(vec3((k-.5)*.06,(br-.5)*.55,1.));
 float kante=smoothstep(11.,2.,abs(dy));N=normalize(N+vec3(0.,-sign(dy)*kante*.9,0.));
 float fuge=smoothstep(3.2,1.4,abs(dy));
 vec2 e=1./R;vec4 m=texture2D(B,uv);float mk=smoothstep(.35,.65,m.b);
 float z=texture2D(Z,uv).r;alb*=mix(vec3(1.),anlass(clamp(z,0.,1.)),smoothstep(.03,.2,z));
 alb*=1.-fuge*.9*(1.-mk);
 vec2 g=vec2(texture2D(B,uv+vec2(e.x,0.)).r-texture2D(B,uv-vec2(e.x,0.)).r,texture2D(B,uv+vec2(0.,e.y)).r-texture2D(B,uv-vec2(0.,e.y)).r);
 vec3 NB=normalize(vec3(-g*3.4,.55));N=normalize(mix(N,NB,mk));alb=mix(alb,vec3(.50,.53,.58)*(.85+.3*k),mk);
 float sp=mix(26.,44.,mk);
 vec3 V=vec3(0.,0.,1.),L1=normalize(vec3(-.35,-.75,.62)),L2=normalize(vec3(.7,.35,.5));
 float fall=.42+1.05*smoothstep(.85,0.,abs(uv.x*.9+uv.y*.35-.42));
 vec3 col=alb*(.16+.62*max(dot(N,L1),0.)*fall+.12*max(dot(N,L2),0.)*vec3(.5,.65,1.));
 col+=vec3(.85,.92,1.)*pow(max(dot(N,normalize(L1+V)),0.),sp)*(.16+.75*mk)*fall;
 vec3 l=vec3(P-p,46.);float d=length(l);l/=d;float at=I*15000./(d*d+900.);
 col+=at*vec3(.50,.70,1.)*(alb*max(dot(N,l),0.)*.95+pow(max(dot(N,normalize(l+V)),0.),30.)*(.35+mk));
 float alter=max(0.,T-m.g/max(m.b,.01)*63.75),temp=HL*exp(-alter/2.4);
 float ri=.35+.75*pow(max(NB.z,0.),2.);col=mix(col,col*.25,mk*smoothstep(.05,.4,temp));col+=glut(temp)*mk*ri*(.85+.3*k);col+=vec3(1.,.36,.08)*pow(z,1.6)*.75*temp*(1.-mk);
 float pd=length(P-p);col+=I*(vec3(1.)*exp(-pd*pd/130.)*2.4+vec3(.35,.6,1.)*exp(-pd/34.)*.75);
 col=1.-exp(-col*1.55);gl_FragColor=vec4(pow(col,vec3(.92)),1.);}`;
  const sh = (t, q) => { const s = gl.createShader(t); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["R", "D", "T", "I", "HL", "P", "B", "Z"].forEach((n) => U[n] = gl.getUniformLocation(pr, n));
  const tex = (i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  tex(0); tex(1);
  const roh = document.createElement("canvas"), rx = roh.getContext("2d"), zone = document.createElement("canvas"), zx = zone.getContext("2d");
  const fc = bereich.querySelector("canvas.flug"), funken = new AKI.Funken(fc);
  let W = 0, H = 0, D = 1, neu = true, zeit = 0, letzte = -99, an = false, licht = 0, x = 0, y = 0, zx0 = 0, zy0 = 0, auto = 0, fertig = false, fach = [], rest = 0, malen = true;
  const N = 60, linie = (px) => { const u = px / W; return H * (.5 + .11 * Math.sin(u * 7.2 + .5) + .035 * Math.sin(u * 15)); };
  const stand = bereich.querySelector(".stand"), zahl = bereich.querySelector(".zahl"), knoepfe = bereich.querySelector(".nochmal"), vor = bereich.querySelector(".vormachen"), hin = bereich.querySelector(".hin");

  const leer = () => {
    const r = c.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); D = Math.min(1.5, devicePixelRatio || 1);
    c.width = W * D; c.height = H * D; gl.viewport(0, 0, c.width, c.height); roh.width = zone.width = W; roh.height = zone.height = H;
    rx.fillStyle = zx.fillStyle = "#000"; rx.fillRect(0, 0, W, H); zx.fillRect(0, 0, W, H); funken.mass(); fach = Array.from({ length: N }, () => null); zeit = 0; letzte = -99; fertig = false; auto = 0; an = false; neu = malen = true;
    // zwei Heftpunkte, damit man sofort sieht, worum es geht
    for (let i = 0; i < W * .07; i += 4) punkt(i, linie(i), 1, 0, 11, true);
    x = W * .07; y = linie(x);
  };
  const punkt = (px, py, dx, dy, r, kalt) => {
    const t = kalt ? 0 : Math.min(255, Math.round((zeit + 4) * 4)), g = rx.createRadialGradient(px - dx * r * .25, py - dy * r * .25, 0, px, py, r);
    g.addColorStop(0, `rgb(255,${t},255)`); g.addColorStop(.6, `rgb(205,${t},255)`); g.addColorStop(1, `rgb(70,${t},255)`);
    rx.fillStyle = g; rx.beginPath(); rx.ellipse(px, py, r * .8, r, Math.atan2(dy, dx), 0, 7); rx.fill();
    const q = zx.createRadialGradient(px, py, r * .6, px, py, r * 2.9); q.addColorStop(0, "#f2f2f2"); q.addColorStop(.5, "#7a7a7a"); q.addColorStop(1, "#000");
    zx.globalCompositeOperation = "lighten"; zx.fillStyle = q; zx.beginPath(); zx.arc(px, py, r * 2.9, 0, 7); zx.fill(); neu = true;
  };
  const merk = (px, py, dt) => { const i = Math.floor(px / W * N); if (i < 0 || i >= N) return; const f = fach[i] || (fach[i] = { a: 0, n: 0, t: 0 }); f.a += Math.abs(py - linie(px)); f.n++; f.t += dt; };
  const deckung = () => fach.slice(5, N - 1).filter(Boolean).length / (N - 6);

  const ende = () => {
    fertig = true; an = false; auto = 0; const v = fach.filter(Boolean), ab = v.reduce((s, f) => s + f.a / f.n, 0) / v.length, m = v.reduce((s, f) => s + f.t, 0) / v.length;
    const cv = Math.sqrt(v.reduce((s, f) => s + (f.t - m) ** 2, 0) / v.length) / m, p = Math.max(5, Math.round(100 - 60 * Math.min(1, Math.max(0, ab - 1.5) / 24) - 25 * Math.min(1, Math.max(0, cv - .25)) - 100 * (1 - Math.min(1, deckung()))));
    bereich.classList.add("fertig"); zahl.hidden = vorgemacht; zahl.textContent = `${p} von 100`;
    stand.textContent = vorgemacht ? "So sieht eine gleichmäßige Naht aus. Jetzt Du." : p >= 85 ? "Saubere Naht. Bewirb Dich, wir haben Platz an der Werkbank." : p >= 60 ? "Ordentlich. Den Rest zeigen Dir unsere Kollegen in der Werkstatt." : "Das geht noch gerader. Bei uns arbeiten Dich erfahrene Kollegen ein.";
    knoepfe.hidden = false; vor.hidden = true;
  };
  let vorgemacht = false;
  const anfang = () => { bereich.classList.remove("fertig"); zahl.hidden = true; knoepfe.hidden = true; vor.hidden = false; stand.textContent = stand.dataset.text; };

  c.addEventListener("pointerdown", (e) => {
    if (fertig) { leer(); anfang(); } const r = c.getBoundingClientRect(); zx0 = e.clientX - r.left; zy0 = e.clientY - r.top;
    x = zx0; y = zy0; auto = 0; vorgemacht = false; an = true; hin.classList.add("weg"); try { c.setPointerCapture(e.pointerId); } catch {}
  });
  c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); zx0 = e.clientX - r.left; zy0 = e.clientY - r.top; });
  const los = () => { if (!an || auto) return; an = false; if (deckung() > .9) ende(); else stand.textContent = "Setz einfach wieder an und zieh die Naht bis ganz nach rechts."; };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => c.addEventListener(n, los));
  vor.addEventListener("click", () => { leer(); anfang(); hin.classList.add("weg"); vorgemacht = true; auto = .001; an = true; stand.textContent = "Schau zu, wie gleichmäßig die Naht wächst."; });
  knoepfe.querySelector("button").addEventListener("click", () => { leer(); anfang(); hin.classList.remove("weg"); vor.focus({ preventScroll: true }); });

  const bild = (dt) => {
    zeit += dt;
    if (an) {
      if (auto) { auto += dt / 6; zx0 = W * (.06 + auto * .95); zy0 = linie(zx0); if (auto >= 1) { ende(); } }
      const ax = x, ay = y, f = auto ? 1 : 1 - Math.exp(-dt * 16); x += (zx0 - x) * f; y += (zy0 - y) * f;
      const l = Math.hypot(x - ax, y - ay), tempo = l / dt, r = Math.max(7, Math.min(15, 15.5 - tempo * .011)) * (W < 700 ? .82 : 1); rest += l;
      if (rest >= 4 || l === 0 && Math.random() < .2) { const k = Math.max(1, Math.floor(l / 4)); for (let i = 1; i <= k; i++) { const q = i / k, px = ax + (x - ax) * q, py = ay + (y - ay) * q; punkt(px, py, (x - ax) / (l || 1) || 1, (y - ay) / (l || 1), r); } rest = 0; }
      for (let i = 0, k = Math.max(1, Math.ceil(l / (W / N / 2))); i < k; i++) merk(ax + (x - ax) * (i + 1) / k, ay + (y - ay) * (i + 1) / k, dt / k);
      letzte = zeit; if (!AKI.aus) funken.wurf(x, y, 3 + Math.random() * 7, .8, -1.57, 3.4);
      if (!auto && x > W * .985 && deckung() > .9) ende();
    }
    const ziel = an ? (AKI.aus ? .8 : .86 + .1 * Math.sin(zeit * 6.3) * Math.sin(zeit * 2.9)) : 0; licht += (ziel - licht) * Math.min(1, dt * 14);
    funken.schritt(dt);
    if (!malen && !neu && licht < .004 && zeit - letzte > 16) return;
    if (neu) { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, roh); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, zone); neu = false; }
    gl.uniform2f(U.R, W, H); gl.uniform1f(U.D, D); gl.uniform1f(U.T, Math.min(zeit, 59.75 + Math.max(0, zeit - letzte)) + 4); gl.uniform1f(U.I, licht); gl.uniform1f(U.HL, zeit - letzte < 16 ? 1 : 0); gl.uniform2f(U.P, x, y); gl.uniform1i(U.B, 0); gl.uniform1i(U.Z, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3); malen = false;
  };
  leer(); let bw = W; new ResizeObserver(() => { const w = Math.round(c.getBoundingClientRect().width); if (w !== bw) { bw = w; leer(); anfang(); } }).observe(c);
  AKI.sichtbar(c, bild);
})();
