# Иконка ОПТОВИК: стрелка вверх (красная), знак $ (золотой), стрелка вниз (зелёная), надпись ОПТОВИК.
# Рисуется GitHub Action «Иконка программы» (.github/workflows/icon.yml). Нужен шрифт Montserrat.
import cairocffi as cairo, sys, os
def render(W, out, k=1.0):
    S=W/512; surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,W); c=cairo.Context(surf); c.scale(S,S)
    g=cairo.LinearGradient(0,0,512,512); g.add_color_stop_rgb(0,.16,.36,.92); g.add_color_stop_rgb(.5,.07,.22,.72); g.add_color_stop_rgb(1,.03,.13,.52)
    c.rectangle(0,0,512,512); c.set_source(g); c.fill()
    r=cairo.RadialGradient(170,120,10,170,120,340); r.add_color_stop_rgba(0,.45,.65,1,.35); r.add_color_stop_rgba(1,.45,.65,1,0)
    c.rectangle(0,0,512,512); c.set_source(r); c.fill()
    c.translate(256*(1-k),256*(1-k)); c.scale(k,k)
    def solid(path, depth, face, e1, e2, bbox):
        dx,dy=.45,.9
        for i in range(14):
            c.save(); c.translate(depth*dx+5+i*.6, depth*dy+8+i*.9); c.new_path(); path(); c.restore()
            c.set_source_rgba(0,.02,.12,.4/14); c.fill()
        n=int(depth*2)
        for i in range(n,0,-1):
            t=i/n; c.save(); c.translate(dx*depth*t, dy*depth*t); c.new_path(); path(); c.restore()
            c.set_source_rgb(*[e1[j]*(1-t)+e2[j]*t for j in range(3)]); c.fill()
        y0,y1=bbox; c.new_path(); path(); lg=cairo.LinearGradient(0,y0,0,y1)
        for o,col in face: lg.add_color_stop_rgb(o,*col)
        c.set_source(lg); c.fill()
        c.save(); c.new_path(); path(); c.clip()
        hl=cairo.LinearGradient(0,y0,0,y0+(y1-y0)*.45); hl.add_color_stop_rgba(0,1,1,1,.45); hl.add_color_stop_rgba(1,1,1,1,0)
        c.rectangle(0,y0-5,512,(y1-y0)*.45); c.set_source(hl); c.fill(); c.restore()
    def text(t,size,cx,cy):
        c.select_font_face("Montserrat",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(size)
        xb,yb,w,h,_,_=c.text_extents(t); x=cx-w/2-xb; y=cy-h/2-yb
        return (lambda: (c.move_to(x,y), c.text_path(t))), (y+yb, y+yb+h)
    def arrow(cx,top,bot,hw,sw,hh,up):
        def p():
            if up: pts=[(cx,top),(cx+hw,top+hh),(cx+sw,top+hh),(cx+sw,bot),(cx-sw,bot),(cx-sw,top+hh),(cx-hw,top+hh)]
            else:  pts=[(cx,bot),(cx+hw,bot-hh),(cx+sw,bot-hh),(cx+sw,top),(cx-sw,top),(cx-sw,bot-hh),(cx-hw,bot-hh)]
            c.move_to(*pts[0]); [c.line_to(*q) for q in pts[1:]]; c.close_path()
        return p,(top,bot)
    red=[(0,(1,.55,.50)),(.35,(1,.18,.14)),(1,(.85,.05,.05))]; rde=((.62,.03,.03),(.38,.0,.0))
    green=[(0,(.62,1,.55)),(.4,(.25,.92,.25)),(1,(.10,.70,.10))]; gre=((.05,.50,.05),(.02,.28,.02))
    gold=[(0,(1,.95,.55)),(.45,(1,.82,.15)),(1,(.95,.62,.02))]; ge=((.82,.50,.02),(.50,.26,.0))
    white=[(0,(1,1,1)),(1,(.92,.94,.98))]; we=((.70,.74,.84),(.40,.44,.58))
    p,b=arrow(90,58,330,64,29,78,True); solid(p,12,red,*rde,b)
    p,b=text("$",255,254,196); solid(p,14,gold,*ge,b)
    p,b=arrow(416,68,340,64,29,78,False); solid(p,12,green,*gre,b)
    p,b=text("ОПТОВИК",80,252,432); solid(p,6,white,*we,b)
    surf.write_to_png(out)

if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else '.'
    for name,size,k in [('icon-512.png',512,1.0),('icon-maskable-512.png',512,.8),('icon-192.png',192,1.0),('apple-touch-icon.png',180,1.0)]:
        render(size,os.path.join(out,name),k)
