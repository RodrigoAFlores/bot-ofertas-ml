"""La nariz por dentro: 'cornetes' = corte frontal acostado de lado (arriba/abajo literal); 'tunel' = vista de endoscopio."""
from humano import *
from mathutils import noise
def suav(P, n=4):   # redondea la línea (Chaikin)
    P = np.array(P, float)
    for _ in range(n): A, B = P[:-1], P[1:]; P = np.vstack([P[:1], np.stack([.75 * A + .25 * B, .25 * A + .75 * B], 1).reshape(-1, 2), P[-1:]])
    return P
def cap(X, Y, P, r):   # distancia a una línea gruesa
    d = np.full(X.shape, 9.0)
    for (ax, ay), (bx, by) in zip(P[:-1], P[1:]):
        vx, vy = bx - ax, by - ay; t = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy), 0, 1); d = np.minimum(d, np.hypot(X - ax - t * vx, Y - ay - t * vy))
    return d - r
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def caja_r(X, Y, cx, cy, w, h, r): qx, qy = abs(X - cx) - w + r, abs(Y - cy) - h + r; return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
def ruido(shape, esc, sem):
    from PIL import Image
    r = np.random.default_rng(sem); s = np.zeros(shape); 
    for o in range(4): n = (max(2, int(shape[0] * esc * 2 ** o / 1000)), max(2, int(shape[1] * esc * 2 ** o / 1000))); s += np.asarray(Image.fromarray(r.random(n).astype("f")).resize(shape[::-1], Image.BICUBIC)) / 2 ** o
    return (s - s.mean()) / s.std()
def mojado(nom, rug=.28, sss=.25):
    m, t, p = nuevo(nom); a = t.nodes.new("ShaderNodeAttribute"); a.attribute_name = "color"; t.links.new(a.outputs["Color"], p.inputs["Base Color"]); b = t.nodes.new("ShaderNodeAttribute"); b.attribute_name = "rug"; t.links.new(b.outputs["Fac"], p.inputs["Roughness"])
    p.inputs["Subsurface Weight"].default_value = sss; p.inputs["Subsurface Radius"].default_value = (1, .3, .2); p.inputs["Subsurface Scale"].default_value = .03; p.inputs["Coat Weight"].default_value = .35; p.inputs["Coat Roughness"].default_value = .12; return m
def corte(NX, NY, ARR, ABA, px=.82):
    """ARR/ABA: hinchazón 0..1 de los cornetes del lado de arriba y de abajo"""
    gx, gy = np.meshgrid(np.linspace(-px, px, NX), np.linspace(-px * 16 / 9, px * 16 / 9, NY)); X0, Y0 = gy, -gx * 1.0 + .02   # acostado: lo lateral queda vertical
    n1, n2, n3 = ruido(gx.shape, 6, 1), ruido(gx.shape, 30, 2), ruido(gx.shape, 110, 3); n0 = ruido(gx.shape, 3, 8); X = X0 + .012 * n1 * (abs(X0) > .03) + .018 * n0 * (abs(X0) > .5); Y = Y0 + .016 * ruido(gx.shape, 6, 4); L = abs(X); h = np.where(X > 0, ARR, ABA)
    wall = .09 + .33 * np.clip((.80 - Y) / 1.1, 0, 1) ** .8; cav = np.maximum(np.maximum(.040 - L, (L - wall) * .9), np.maximum(Y - .80, -.70 - Y)); cav = np.where(cav > -.03, cav, cav)
    r = lambda a, b: a + (b - a) * h
    infe = cap(L, Y, suav([(.47, -.20), (.30, -.17), (.215, -.28), (.215, -.44), (.27, -.50)], 3), r(.040, .118)); med = cap(L, Y, suav([(.34, .22), (.235, .22), (.165, .12), (.155, .0), (.195, -.03)], 3), r(.030, .066)); sup = cap(L, Y, suav([(.20, .56), (.125, .52), (.105, .45)], 3), r(.020, .036))
    hue = np.minimum(np.minimum(cap(L, Y, suav([(.47, -.20), (.30, -.17), (.215, -.28), (.215, -.44), (.27, -.50)], 3), .010), cap(L, Y, suav([(.34, .22), (.235, .22), (.165, .12), (.155, .0), (.195, -.03)], 3), .008)), cap(L, Y, suav([(.20, .56), (.125, .52), (.105, .45)], 3), .006))
    cor = np.minimum(np.minimum(infe, med), sup); aire = np.maximum(cav, -cor)            # <0 = aire
    ang = np.arctan2(Y + .10, L - .80); sen = (np.hypot((L - .80) / .25, (Y + .10) / .37) - 1 - .10 * np.cos(3 * ang + .6) - .05 * np.sin(5 * ang)) * .26; et = np.minimum(np.minimum(caja_r(L, Y, .37, .46, .075, .085, .05), caja_r(L, Y, .40, .64, .07, .07, .045)), caja_r(L, Y, .30, .76, .05, .05, .03)); orb = np.hypot((L - .84) / 1.05, Y - .74) - .33
    boca = np.maximum(caja_r(L, Y, 0, -1.25, .62, .25, .2), -9); hoy = np.minimum(np.minimum(sen, et), boca); todo = np.minimum(aire, hoy)
    # color
    def mez(c, k): return lambda C: C * (1 - k[..., None]) + np.array(c) * k[..., None]
    lis = lambda d, a: np.clip(.5 - d / a, 0, 1); C = np.ones(gx.shape + (3,)) * [.62, .20, .15]; rug = np.full(gx.shape, .42)
    grasa = lis(.20 - abs(L - 1.25) * 1.0 - .03 * n1, .05) * 0 + lis(-(L - 1.12) - .02 * n1, .04); C = mez((.80, .47, .27), grasa * .8)(C); C = mez((.78, .46, .34), lis(-(L - 1.66), .02))(C); C = C * (1 + .10 * n2[..., None] * .5 + .05 * n3[..., None])
    marco = np.minimum(np.minimum(abs(cav) - 0, 9), 9); hb = np.minimum(np.minimum(np.maximum(cav - .075, -(cav - .022)), np.maximum(sen - .05, -(sen - .012))), np.maximum(et - .030, -(et - .008))); hb = np.minimum(hb, np.maximum(orb - .03, -orb)); hb = np.minimum(hb, caja_r(L, Y, 0, -.80, .70, .055, .03)); hb = np.minimum(hb, caja_r(L, Y, .80, -.66, .17, .18, .06)); hb = np.minimum(hb, np.maximum(caja_r(L, Y, 0, .90, .5, .05, .02), -9)); hb = np.maximum(hb, -cor + .004)
    C = mez((.86, .76, .56), lis(hb, .012))(C); C = C * (1 - .22 * (lis(hb, .01) * (n3 > .9))[..., None]); g = lis(orb, .015) * (hb > 0); C = mez((.80, .60, .30), g)(C); glo = np.hypot((L - .84), Y - .74) - .21; C = mez((.62, .16, .12), lis(cap(L, Y, [(.62, .55), (.60, .95)], .030), .02))(C)
    rojo = np.stack([.74 - .16 * h, .20 - .12 * h, .18 - .10 * h], -1); k = (lis(cor, .012) * (cav < .02))[..., None]; C = C * (1 - k) + rojo * k * (1 + .10 * n2[..., None]); C = mez((.33, .02, .03), lis(cor + .018, .02) * (cav < .02) * np.clip((n2 - .45) * 2, 0, 1) * (.35 + .6 * h))(C); C = mez((.88, .78, .58), lis(hue, .006) * (cav < .03))(C)
    muc = lis(abs(aire - .010) - .010, .010) * (aire > -.004) ; C = mez((.86, .30, .28), muc * .8)(C); sep = lis(np.maximum(L - .022, np.maximum(Y - .82, -.74 - Y)), .008); C = mez((.84, .78, .66), sep * (1 - muc))(C)
    fondo = np.clip(-todo / .05, 0, 1); C = C * (1 - fondo[..., None]) + np.array([.50, .13, .12]) * fondo[..., None]; C = np.clip(C, .004, 1)
    Z = -.22 * np.clip(-todo / .035, 0, 1) ** .7; Z += np.where(todo > 0, .020 * np.exp(-todo / .012) * 0 - .016 * np.exp(-np.maximum(todo, 0) / .012), 0); Z += np.where(todo > 0, .0016 * n2 + .0006 * n3, .006 * n1); Z += .035 * lis(cor + .02, .07) * (cav < .02) * (.3 + h); Z -= .02 * lis(glo + .0, .1) * 0
    rug = np.where(lis(hb, .01) > .5, .55, np.where(todo < .03, .20, .40)); return gx, gy, Z, C, rug
def hacer(V, T, AN, AL, MU):
    sc = escena(AN, AL, MU, (.25, .3, .4), .25); col = bpy.context.collection; q = max(1, 1080 // AN)
    if V == "cornetes":
        NX = min(1080, max(540, AN)); NY = NX * 16 // 9; A = .55 - .47 * T; Bq = .55 + .45 * T; gx, gy, Z, C, rug = corte(NX, NY, A, Bq); P = np.stack([gx, gy, Z], -1).reshape(-1, 3); i = np.arange(NX * NY).reshape(NY, NX); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        me = bpy.data.meshes.new("corte"); me.vertices.add(len(P)); me.vertices.foreach_set("co", P.astype("f").ravel()); me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.astype("i").ravel()); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 4, "i")); me.polygons.foreach_set("use_smooth", np.ones(len(F), bool)); me.update()
        a = me.attributes.new("color", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.concatenate([C.reshape(-1, 3), np.ones((len(P), 1))], 1).astype("f").ravel()); a = me.attributes.new("rug", "FLOAT", "POINT"); a.data.foreach_set("value", rug.astype("f").ravel()); o = bpy.data.objects.new("corte", me); col.objects.link(o); me.materials.append(mojado("corte"))
        luz((-1.6, 2.2, 2.2), (0, 0, 0), 95, .8, (1, .95, .9)); luz((2.4, -1.5, 1.8), (0, 0, 0), 40, 1.5, (.75, .85, 1)); camara((0, 0, 5.83), (0, 0, 0), 72, 0, None, 4, (0, 1, 0))
    else:
        h = T; NT, NS = 420, 620; th = np.linspace(0, 2 * np.pi, NT, False); s = np.linspace(0, 1, NS); TH, S = np.meshgrid(th, s); c, sn = np.cos(TH), np.sin(TH); rx, ry = .40 + 0 * S, .78 + 0 * S; R = 1 / np.sqrt((c / rx) ** 2 + (sn / ry) ** 2); ent = np.clip((S - .10) / .16, 0, 1); ent = ent * ent * (3 - 2 * ent); g = lambda a, b, w: np.exp(-(((TH - a + np.pi) % (2 * np.pi) - np.pi) / w) ** 2)
        R = R * (1 - .12 * S); x = R * c; y = R * sn; x = x + .10 * ent * 0; inf_ = ent * (.14 + .40 * h) * np.exp(-((y + .22) / (.17 + .09 * h)) ** 2) * (c > 0) * np.clip(c * 3, 0, 1); med_ = np.clip((S - .30) / .15, 0, 1) * (.14 + .26 * h) * np.exp(-((y - .26) / (.11 + .05 * h)) ** 2) * np.clip(c * 3, 0, 1); sep_ = ent * .09 * np.exp(-((y - .0) / .4) ** 2) * np.clip(-c * 3, 0, 1); x = x - inf_ - med_ + sep_; x = np.where(c > 0, np.maximum(x, -.30 + .03 * np.sin(S * 20)), x)
        q1, q2 = ruido(TH.shape, 14, 5), ruido(TH.shape, 60, 6); bl = np.minimum(1, np.minimum(TH, 2 * np.pi - TH) / .12); k = 1 + (.018 * q1 + .005 * q2) * bl; x, y = x * k, y * k; z = -S * 3.0; x = x + .10 * S ** 2
        P = np.stack([x, y, z], -1).reshape(-1, 3); i = np.arange(NT * NS).reshape(NS, NT); j = np.roll(i, -1, 1); F = np.stack([i[:-1], i[1:], j[1:], j[:-1]], -1).reshape(-1, 4); o = malla("tunel", P, F, None, None, None, 1); me = o.data
        ven = np.clip(1 - abs(ruido(TH.shape, 16, 9) + .3 * q2) * 7, 0, 1) * bl; C = np.ones(TH.shape + (3,)) * [.80, .30, .26]; kk = np.clip((inf_ + med_) * 3, 0, 1)[..., None] * (.35 + .65 * h); C = C * (1 - kk) + np.array([.70, .10, .10]) * kk; C = C * (1 + .07 * q1[..., None]); C = C * (1 - .55 * ven[..., None]) + np.array([.42, .02, .04]) * .55 * ven[..., None]; e = np.clip(1 - S / .10, 0, 1)[..., None]; C = C * (1 - e) + np.array([.72, .40, .30]) * e
        a = me.attributes.new("color", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.concatenate([np.clip(C, 0, 1).reshape(-1, 3), np.ones((len(P), 1))], 1).astype("f").ravel()); a = me.attributes.new("rug", "FLOAT", "POINT"); a.data.foreach_set("value", np.full(len(P), .2, "f")); me.materials.append(mojado("mucosa", .2, .3))
        r = np.random.default_rng(4); K = 6; m = 46; pts = np.zeros((m, K, 3)); t0 = r.uniform(0, 2 * np.pi, m); z0 = -r.uniform(.05, .42, m); R0 = 1 / np.sqrt((np.cos(t0) / .40) ** 2 + (np.sin(t0) / .78) ** 2); b = np.stack([R0 * np.cos(t0), R0 * np.sin(t0), z0], 1); d = np.stack([-np.cos(t0), -np.sin(t0), r.uniform(.2, .9, m)], 1); L = r.uniform(.10, .22, m)
        for u in range(K): w = u / (K - 1); pts[:, u] = b + d * (L * w)[:, None] + np.stack([r.normal(0, .02, m) * 0, -.05 * w ** 2 * np.ones(m), .06 * w ** 2 * np.ones(m)], 1)
        cv = bpy.data.hair_curves.new("vello"); cv.add_curves([K] * m); cv.attributes["position"].data.foreach_set("vector", pts.astype("f").ravel()); ra = cv.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", np.tile(np.linspace(.0035, .0008, K), m).astype("f")); cv.materials.append(pelo_mat((.05, .03, .02))); oo = bpy.data.objects.new("vello", cv); col.objects.link(oo)
        escena(AN, AL, MU, (.02, .005, .005), .3); luz((-.05, .2, .26), (0, 0, -2), 9, .12, (1, .95, .9)); luz((.05, .1, -2.2), (0, 0, -3), 3, .2, (1, .8, .7)); camara((-.05, .0, .30), (.0, .0, -1.2), 21, 0, None, 4, (0, 1, 0))
